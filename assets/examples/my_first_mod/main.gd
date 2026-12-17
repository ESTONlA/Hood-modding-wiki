extends Node


func _mod_init(hood, mod: Dictionary) -> void:
    hood.player_ready.connect(func(_player: Node) -> void:
        hood.ui.toast("My First Mod is running!", 1))
    hood.items.derive(&"soda_can", &"my_first_mod_cola", {
        "display_name": "Brookhatten Cola",
        "description": "Tastes like the river.",
        "buy_price": 15,
        "hunger_restore": "*3",
        "health_restore": 40.0,
    }, mod["id"])
