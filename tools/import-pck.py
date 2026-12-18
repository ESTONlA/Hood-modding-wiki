"""Index a HOOD PCK without copying its game files into the wiki."""

import argparse
import hashlib
import json
import mmap
import re
import struct
from collections import Counter
from pathlib import Path, PurePosixPath


DECLARATION = re.compile(
    r"^(?:@\w+(?:\([^\n]*?\))?\s+)*(?:(?:static|abstract)\s+)?"
    r"(class_name|extends|class|func|signal|var|const|enum)\s+([^\s(:=,{]+)",
    re.MULTILINE,
)
API_SIGNATURE = re.compile(
    r"^(?:static )?func (\w+)\([\s\S]*?\)\s*(?:->\s*[\w.\[\]]+)?\s*:",
    re.MULTILINE,
)
FIELD_GROUP = re.compile(r'^@export_(?:group|subgroup)\("([^"]+)"\)')
EXPORTED_FIELD = re.compile(
    r"^@export(?:_\w+)?(?:\(([^\n]*?)\))?\s+var\s+(\w+)"
    r"(?:\s*:\s*([\w.\[\], ]+?)(?=\s*(?:=|$)))?\s*(?:=\s*(.*))?$"
)
SCHEMA_SCRIPTS = {
    "scripts/characters/character_visual.gd",
    "scripts/core/item_data.gd",
    "scripts/core/recipe_data.gd",
    "scripts/gameplay/interactable.gd",
    "scripts/npc/hostile_npc.gd",
    "scripts/npc/police_npc.gd",
    "scripts/player/hand_holder.gd",
    "scripts/player/player.gd",
    "scripts/props/swing_door.gd",
    "scripts/vehicles/mavs_traffic_path.gd",
    "scripts/vehicles/vehicle.gd",
    "scripts/world/world_runtime.gd",
}
RESOURCE_LITERAL = re.compile(r"""(["'])res://([^"'\r\n]+)\1""")
REFERENCE_TYPES = {".gd", ".gdshader", ".tscn", ".tres", ".json", ".import", ".remap", ".cfg"}


def exported_fields(source):
    group = "General"
    fields = []
    for line, text in enumerate(source.splitlines(), start=1):
        heading = FIELD_GROUP.match(text)
        if heading:
            group = heading[1]
            continue
        match = EXPORTED_FIELD.match(text)
        if match:
            value = (match[4] or "").split("#", 1)[0].strip()
            fields.append({
                "group": group,
                "name": match[2],
                "type": (match[3] or "inferred").strip(),
                "line": line,
                "range": match[1] or "",
                "default": value if re.fullmatch(r"-?\d+(?:\.\d+)?|true|false|null", value) else "",
            })
    return fields


def inspect_pack(filename):
    with filename.open("rb") as stream, mmap.mmap(stream.fileno(), 0, access=mmap.ACCESS_READ) as pack:
        magic, version, major, minor, patch, flags, base, directory = struct.unpack_from(
            "<4s5I2Q", pack
        )
        if magic != b"GDPC" or version != 4 or flags & 1:
            raise ValueError("Expected an unencrypted Godot v4 PCK directory")
        count = struct.unpack_from("<I", pack, directory)[0]
        cursor = directory + 4
        entries = []
        seen = set()
        references = {}
        for _ in range(count):
            length = struct.unpack_from("<I", pack, cursor)[0]
            cursor += 4
            name = pack[cursor:cursor + length].rstrip(b"\0").decode()
            name = name.removeprefix("res://")
            cursor += length
            offset, size, entry_flags = struct.unpack_from("<QQ16xI", pack, cursor)
            cursor += 36
            if not name or name in seen or offset + base + size > len(pack):
                raise ValueError(f"Invalid pack entry: {name}")
            seen.add(name)
            extension = PurePosixPath(name).suffix.lower()
            group = name.split("/", 1)[0] if "/" in name else "(root)"
            row = {"path": name, "bytes": size, "group": group, "type": extension or "(none)"}
            if entry_flags:
                row["flags"] = entry_flags
            if extension in REFERENCE_TYPES and not entry_flags:
                source = pack[base + offset:base + offset + size].decode("utf-8-sig")
                references[name] = {match[2] for match in RESOURCE_LITERAL.finditer(source)}
            if extension in {".gd", ".json", ".import", ".remap"} and not entry_flags:
                payload = pack[base + offset:base + offset + size]
                if extension == ".gd":
                    source = payload.decode()
                    row["lines"] = len(source.splitlines())
                    if name in SCHEMA_SCRIPTS:
                        row["exports"] = exported_fields(source)
                    signatures = (
                        {match[1]: " ".join(match[0].removesuffix(":").split())
                         for match in API_SIGNATURE.finditer(source)}
                        if name.startswith("scripts/modding/api/") or name == "scripts/modding/hood_api.gd"
                        else {}
                    )
                    row["symbols"] = [
                        [match[1], match[2], source.count("\n", 0, match.start()) + 1,
                         *([signatures[match[2]]] if match[1] == "func" and match[2] in signatures else [])]
                        for match in DECLARATION.finditer(source)
                    ]
                elif extension == ".json":
                    document = json.loads(payload)
                    row["schema"] = type(document).__name__
                    if isinstance(document, dict):
                        row["keys"] = sorted(document)
                    if isinstance(document, (list, dict)):
                        row["records"] = len(document)
                else:
                    remap = re.search(rb'^path(?:\.[\w.-]+)?\s*=\s*"(res://[^"]+)"', payload, re.MULTILINE)
                    if remap:
                        row["target"] = remap[1].decode()
            entries.append(row)
        if len(entries) != count:
            raise ValueError("Directory count does not match the catalog")
        aliases = {
            name.rsplit(".", 1)[0]: name
            for name in sorted(seen)
            if name.endswith((".import", ".remap"))
        }
        for row in entries:
            path = row["path"]
            targets = set()
            for literal in references.get(path, ()):
                target = literal if literal in seen else aliases.get(literal)
                if target and target != path:
                    targets.add(target)
            if targets:
                row["references"] = sorted(targets)
        return {
            "engine": f"{major}.{minor}.{patch}",
            "sha256": hashlib.sha256(pack).hexdigest(),
            "counts": dict(sorted(Counter(row["group"] for row in entries).items())),
            "files": sorted(entries, key=lambda row: row["path"].casefold()),
        }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pack", type=Path)
    parser.add_argument("--game-version", required=True, help="HOOD version shown by the loader")
    args = parser.parse_args()
    catalog = inspect_pack(args.pack)
    catalog["gameVersion"] = args.game_version
    target = Path(__file__).resolve().parents[1] / "assets" / "data" / "pck-index.js"
    target.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(catalog, ensure_ascii=True, separators=(",", ":"))
    target.write_text("// Generated by tools/import-pck.py.\nwindow.HOOD_PACK = " + text + ";\n", encoding="utf-8")
    print(f"Indexed {len(catalog['files']):,} entries from HOOD {args.game_version}.")


if __name__ == "__main__":
    main()
