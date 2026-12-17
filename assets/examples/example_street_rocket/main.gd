extends Node


func _mod_init(hood, mod: Dictionary) -> void:
    var scene: String = hood.vehicles.derive("example_street_rocket", "res://scenes/vehicles/sedan.tscn", {
        "display_name": "Street Rocket",
        "max_speed": "*1.6",
        "engine_power": "*2",
    }, mod["id"])
    if scene.is_empty():
        hood.log_error("Could not derive the Street Rocket.", mod["id"])
        return
    hood.vehicles.add_to_dealer({
        "id": &"example_street_rocket",
        "scene": scene,
        "name": "Street Rocket",
        "price": 15000,
        "glyph": &"car",
        "blurb": "A sedan with a bad attitude.",
    }, mod["id"])
