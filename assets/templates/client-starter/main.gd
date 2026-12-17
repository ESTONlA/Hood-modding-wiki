extends Node


func _mod_init(hood, mod: Dictionary) -> void:
	hood.log_info("Client starter loaded.", mod["id"])
	hood.player_ready.connect(func(_player: Node) -> void:
		hood.ui.toast("Client starter is running.", 0))
