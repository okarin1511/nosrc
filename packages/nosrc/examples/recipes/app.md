# Recipe Planner

A simple recipe manager for home cooks who want to keep their favourite recipes in one place and decide what to cook each day of the week. It feels like a clean, friendly kitchen notebook: a recipe collection on one side and a weekly planner on the other.

## Pages

- Recipes: a heading "Recipes", a "Search recipes" field, a "Category" filter, an "Add recipe" button, and a list of recipe cards showing each recipe's name, category and cooking time.
- Recipe form: fields "Name", "Category", "Cooking time (minutes)", "Ingredients" and "Instructions", with "Save recipe" and "Cancel" buttons.
- Recipe detail: the recipe's name, category, cooking time, servings, ingredient list, instructions, and buttons "Edit", "Delete", "Favourite" and "Back to recipes".
- Meal Plan: a heading "Meal Plan" with seven day sections (Monday to Sunday), each with slots "Breakfast", "Lunch" and "Dinner", an "Add" button per slot, and a "Clear week" button.
- Shopping List: a heading "Shopping List" with the combined ingredients of all planned meals.
- A navigation bar with links "Recipes", "Meal Plan" and "Shopping List".

## Data

- Recipe: name, category (Breakfast, Lunch, Dinner, Dessert, Snack), cooking time in minutes, servings, ingredients (one per line), instructions, favourite (yes or no).
- Meal plan entry: a day of the week, a meal slot (Breakfast, Lunch or Dinner) and the recipe planned there.

## Behaviors

### Stage 1: Recipe basics
- On a fresh visit the "Recipes" page shows three sample recipes named "Pancakes" (Breakfast), "Greek Salad" (Lunch) and "Spaghetti Bolognese" (Dinner), and the "Meal Plan" page shows every slot as "Nothing planned".
- Clicking "Add recipe" opens a form with empty "Name", "Cooking time (minutes)", "Ingredients" and "Instructions" fields and a "Category" choice.
- After filling "Name" with "Omelette", choosing the category "Breakfast", entering 10 as the cooking time and clicking "Save recipe", the "Recipes" list shows a card "Omelette" with "Breakfast" and "10 min".
- Clicking "Save recipe" with the "Name" field empty keeps the form open and shows the message "Name is required".
- Clicking a recipe card "Pancakes" opens its detail view showing the heading "Pancakes", its ingredients and its instructions.
- Clicking "Back to recipes" on a detail view returns to the "Recipes" list.
- Clicking "Cancel" in the recipe form returns to the list without adding a recipe.
- After adding a recipe "Omelette" and reloading the page, the "Recipes" list still shows "Omelette".

### Stage 2: Editing and deleting
- Clicking "Edit" on the "Pancakes" detail view opens the form with "Name" prefilled as "Pancakes".
- After editing "Pancakes", changing "Name" to "Fluffy Pancakes" and clicking "Save recipe", the list shows "Fluffy Pancakes" and no longer shows "Pancakes".
- Clicking "Edit" and clearing "Name" before clicking "Save recipe" shows "Name is required" and keeps the old name unchanged.
- Clicking "Delete" on the "Greek Salad" detail view asks "Delete this recipe?" and, after confirming, removes "Greek Salad" from the list.
- Clicking "Delete" and then declining the confirmation keeps "Greek Salad" in the list.
- After deleting all three sample recipes, the "Recipes" page shows the message "No recipes yet. Add your first recipe!".
- After deleting "Greek Salad" and reloading the page, "Greek Salad" is still gone.

### Stage 3: Search, filter and favourites
- Typing "spag" in the "Search recipes" field leaves only "Spaghetti Bolognese" in the list.
- Typing "zzz" in the "Search recipes" field shows the message "No recipes match your search".
- Clearing the "Search recipes" field after a search shows all recipes again.
- Choosing "Dinner" in the "Category" filter shows only "Spaghetti Bolognese" among the sample recipes.
- Choosing "All" in the "Category" filter shows every recipe.
- Clicking "Favourite" on the "Pancakes" detail view changes the button to "Unfavourite" and shows a "★" next to "Pancakes" in the list.
- Clicking "Unfavourite" on a favourited recipe changes the button back to "Favourite" and removes the "★" from the list.
- After favouriting "Pancakes" and reloading the page, the "★" still shows next to "Pancakes".

### Stage 4: Weekly meal plan
- Clicking "Add" on Monday's "Dinner" slot shows a list of all recipes to choose from.
- Choosing "Spaghetti Bolognese" for Monday's "Dinner" slot shows "Spaghetti Bolognese" in that slot instead of "Nothing planned".
- Planning "Pancakes" for Monday's "Breakfast" does not change Monday's "Lunch" or "Dinner" slots, which still show "Nothing planned".
- Planning "Pancakes" for both Monday's "Breakfast" and Tuesday's "Breakfast" shows "Pancakes" in both slots.
- Clicking "Remove" next to a planned meal returns that slot to "Nothing planned".
- Choosing a different recipe for a slot that already has a meal replaces the earlier recipe.
- Clicking "Clear week" asks "Clear the whole week?" and, after confirming, returns every slot to "Nothing planned".
- Clicking "Clear week" and declining the confirmation keeps all planned meals.
- After planning "Pancakes" for Monday's "Breakfast" and reloading the page, the slot still shows "Pancakes".
- Deleting a recipe that is planned in a slot returns that slot to "Nothing planned".

### Stage 5: Servings and shopping list
- The recipe form has a "Servings" field, and after saving a recipe "Omelette" with 2 servings its detail view shows "Servings: 2".
- Saving a recipe with "Servings" left empty or set to 0 shows the message "Servings must be at least 1".
- On a fresh visit the "Shopping List" page shows the message "Nothing planned yet. Plan some meals to build your list.".
- After saving a recipe "Toast" with ingredients "Bread" and "Butter" on separate lines and planning it for Monday's "Breakfast", the "Shopping List" shows "Bread" and "Butter".
- After planning the same recipe "Toast" on Monday and Tuesday, "Bread" appears once in the "Shopping List" with the note "×2".
- After planning "Toast" and a recipe "Sandwich" whose ingredients also include "Bread", "Bread" appears once in the "Shopping List" with the note "×2".
- Ticking the checkbox next to "Bread" in the "Shopping List" shows it as crossed out, and unticking it removes the crossing out.
- After ticking "Bread" in the "Shopping List" and reloading the page, "Bread" is still ticked.
- After removing the only planned meal containing "Butter", "Butter" no longer appears in the "Shopping List".

## Names the checks rely on

Accessible names the frozen checks use that the text above does not state. Kept by `nosrc names --write`.

- a list named "Recipe list"
- a region named "Monday"
- a group named "Dinner"
- a group named "Breakfast"
- a group named "Lunch"
- a region named "Wednesday"
