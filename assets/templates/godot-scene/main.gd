extends Node

const CRATE: PackedScene = preload("training_crate.tscn")
const CRATE_POSITION := Vector3(12.0, 0.0, 58.0)


func _mod_init(hood, mod: Dictionary) -> void:
	var placement := Transform3D(Basis.IDENTITY, CRATE_POSITION)
	hood.world.add_scene(CRATE, placement, mod["id"])
	hood.log_info("Training crate registered at %s" % CRATE_POSITION, mod["id"])
