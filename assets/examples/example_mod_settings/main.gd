extends Node

const SETTINGS_PATH := "user://example_mod_settings.cfg"
var show_message := true


func _mod_init(hood, _mod: Dictionary) -> void:
    var saved := ConfigFile.new()
    if saved.load(SETTINGS_PATH) == OK:
        show_message = bool(saved.get_value("display", "show_message", true))
    hood.player_ready.connect(func(_player: Node) -> void:
        if show_message:
            hood.ui.toast("Settings example is enabled.", 0))


func _mod_settings(box, _hood) -> void:
    var toggle := CheckButton.new()
    toggle.text = "Show a message when the player loads"
    toggle.button_pressed = show_message
    toggle.toggled.connect(func(enabled: bool) -> void:
        show_message = enabled
        var saved := ConfigFile.new()
        saved.set_value("display", "show_message", enabled)
        var error := saved.save(SETTINGS_PATH)
        if error != OK:
            push_warning("Could not save mod settings: %s" % error))
    box.add_child(toggle)
