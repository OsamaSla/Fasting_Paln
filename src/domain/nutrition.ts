export interface RecipeCard {
  id: string;
  nameKey: 'recipeOats' | 'recipeBowl' | 'recipeSalad';
  calories: number;
  minutes: number;
}

export const RECIPES: RecipeCard[] = [
  { id: 'overnight-oats', nameKey: 'recipeOats', calories: 380, minutes: 10 },
  { id: 'green-bowl', nameKey: 'recipeBowl', calories: 460, minutes: 20 },
  { id: 'chickpea-salad', nameKey: 'recipeSalad', calories: 330, minutes: 15 },
];

