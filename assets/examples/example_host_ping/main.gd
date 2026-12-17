extends Node

const MOD_ID := "example_host_ping"
var _hood


func _mod_init(hood, mod: Dictionary) -> void:
    _hood = hood
    hood.net.on(MOD_ID, "ping", func(peer: int, data: Variant) -> void:
        if not hood.net.is_host() or not data is String or data != "hello":
            return
        hood.log_info("Ping from peer %s" % peer, mod["id"]))


func _unhandled_input(event: InputEvent) -> void:
    var key := event as InputEventKey
    if key != null and key.pressed and not key.echo and key.keycode == KEY_F7:
        if UIManager.gameplay_has_focus() and _hood.net.is_online():
            _hood.net.send_to_host(MOD_ID, "ping", "hello")
