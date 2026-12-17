extends Node

var _hood


func _mod_init(hood, mod: Dictionary) -> void:
    _hood = hood
    hood.world.add_block(Vector3(6, 0.4, 6), Transform3D(Basis(), Vector3(12, 0.2, 58)),
        Color.ORANGE, mod["id"])


func _unhandled_input(event: InputEvent) -> void:
    var key := event as InputEventKey
    if key == null or not key.pressed or key.echo or key.keycode != KEY_F6:
        return
    if UIManager.gameplay_has_focus():
        print("World position: ", _hood.world.player_position())
