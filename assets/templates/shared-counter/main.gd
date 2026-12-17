extends Node

const COUNTER_KEY := "demo_count"

var _hood
var _mod_id := ""


func _mod_init(hood, mod: Dictionary) -> void:
	_hood = hood
	_mod_id = String(mod["id"])
	hood.log_info("Shared counter loaded.", _mod_id)
	hood.net.on_shared(_mod_id, func(key: String, value: Variant) -> void:
		if key == COUNTER_KEY and value is int:
			hood.log_info("Shared counter: %d" % value, _mod_id))


func _unhandled_input(event: InputEvent) -> void:
	var key := event as InputEventKey
	if key == null or not key.pressed or key.echo or key.keycode != KEY_F8:
		return
	if UIManager.gameplay_has_focus():
		publish_next()


func publish_next() -> bool:
	if not _hood.net.is_host():
		return false
	var current: int = _hood.net.shared(_mod_id, COUNTER_KEY, 0)
	return _hood.net.share(_mod_id, COUNTER_KEY, current + 1)
