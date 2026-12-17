extends Node


func _mod_init(hood, mod: Dictionary) -> void:
    var recipe := RecipeData.new()
    recipe.id = &"example_cola_recipe"
    recipe.display_name = "Brookhatten Cola"
    recipe.input_a_id = &"water_bottle"
    recipe.input_a_count = 1
    recipe.input_b_id = &"snack_candy_bar"
    recipe.input_b_count = 1
    recipe.output_id = &"my_first_mod_cola"
    recipe.output_count = 2
    hood.items.add_recipe(recipe, mod["id"])
