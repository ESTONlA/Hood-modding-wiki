extends Node


func _mod_init(hood, mod: Dictionary) -> void:
    hood.log_info("Patch example started. Check the loader's applied patch summary.", mod["id"])
