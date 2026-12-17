extends Node


func _mod_init(hood, mod: Dictionary) -> void:
    hood.phone.add_app({
        "id": "example_cola_phone",
        "label": "Cola",
        "glyph": &"cash",
        "build": func(page: VBoxContainer, ui) -> void:
            page.add_child(ui.title("COLA CO"))
            page.add_child(ui.button("What is this?", func() -> void:
                hood.ui.toast("Look for Brookhatten Cola in food shops.", 0)))
            page.add_child(ui.back_hint()),
    }, mod["id"])
    hood.quests.add({
        "id": "example_cola_quest",
        "title": "Stay Hydrated",
        "respect": 10,
        "objectives": [
            {"id": "example_cola_carry", "text": "Carry 3 Brookhatten Colas",
                "when": {"kind": "has_item", "item": "my_first_mod_cola", "count": 3}},
            {"id": "example_cola_bank", "text": "Have $500 in the bank",
                "show_if": ["example_cola_carry"],
                "when": {"kind": "bank_at_least", "amount": 500}},
        ],
    }, mod["id"])
