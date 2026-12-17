extends SceneTree

# Read the game's loaded catalogs in an isolated, mod-free process.
func _initialize() -> void:
	export_catalogs.call_deferred()

func export_catalogs() -> void:
	var destination := ""
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--catalog-out="):
			destination = arg.trim_prefix("--catalog-out=")
	if destination.is_empty() or not "--no-mods" in OS.get_cmdline_user_args():
		push_error("Pass --no-mods and --catalog-out=<absolute JS output path>.")
		quit(1)
		return

	var database := root.get_node_or_null("ItemDB")
	if database == null:
		push_error("HOOD ItemDB did not load.")
		quit(1)
		return
	var items: Array[Dictionary] = []
	var recipes: Array[Dictionary] = []
	var vehicles: Array[Dictionary] = []
	var jobs: Array[Dictionary] = []
	var quests: Array[Dictionary] = []
	var categories := ["Material", "Component", "Food", "Tool", "Placeable", "Valuable", "Weapon", "Armor"]
	for item in database.items.values():
		items.append({
			"id": String(item.id), "name": item.display_name, "category": categories[item.category],
			"path": item.resource_path, "buy": item.buy_price, "sell": item.sell_value,
			"stack": item.max_stack, "tier": item.unlock_tier,
		})
	for recipe in database.recipes.values():
		var inputs := {}
		var requirements: Dictionary = recipe.get_all_inputs()
		for id in requirements:
			inputs[String(id)] = requirements[id]
		recipes.append({
			"id": String(recipe.id), "name": recipe.display_name, "station": String(recipe.station),
			"inputs": inputs, "output": String(recipe.output_id), "count": recipe.output_count,
			"tier": recipe.unlock_tier, "path": recipe.resource_path,
		})
	var dealer := load("res://scripts/vehicles/car_dealer_catalog.gd")
	for id in dealer.ids():
		var car: Dictionary = dealer.row(id)
		vehicles.append({"id": String(id), "name": car.get("name", ""), "scene": car.get("scene", ""), "price": car.get("price", 0)})
	var job_catalog := load("res://scripts/jobs/jobs_catalog.gd")
	for id in job_catalog.template_ids():
		var job: Dictionary = job_catalog.template(id)
		jobs.append({"id": String(id), "title": job.get("title", ""), "base": job.get("base", null)})
	var quest_catalog := load("res://scripts/quests/quest_catalog.gd")
	for quest: Dictionary in quest_catalog.all_quests():
		quests.append({"id": String(quest.get("id", "")), "title": quest.get("title", ""), "objectives": quest.get("objectives", []).size()})
	for table in [items, recipes, vehicles, jobs, quests]:
		table.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.id < b.id)
	var snapshot := {
		"version": ProjectSettings.get_setting("application/config/version", ""),
		"items": items, "recipes": recipes, "vehicles": vehicles, "jobs": jobs, "quests": quests,
	}
	var file := FileAccess.open(destination, FileAccess.WRITE)
	if file == null:
		push_error("Could not write " + destination)
		quit(1)
		return
	file.store_string("// Generated from HOOD's mod-free catalogs.\nwindow.HOOD_CATALOGS = " + JSON.stringify(snapshot) + ";\n")
	file.flush()
	print("HOOD_WIKI_CATALOG_COUNTS ", [items.size(), recipes.size(), vehicles.size(), jobs.size(), quests.size()])
	quit(0)
