// shared nutritional aggregation helpers

function createTotals(){
  return {
    calories:0,
    protein:0,
    carbs:0,
    fats:0,
    sodium:0,
    sugars:0,
    vitamins:{A:0,C:0,D:0}
  };
}

function addInto(base, addition){
  base.calories += addition.calories || 0;
  base.protein += addition.protein || 0;
  base.carbs += addition.carbs || 0;
  base.fats += addition.fats || 0;
  base.sodium += addition.sodium || 0;
  base.sugars += addition.sugars || 0;
  base.vitamins.A += addition.vitamins?.A || 0;
  base.vitamins.C += addition.vitamins?.C || 0;
  base.vitamins.D += addition.vitamins?.D || 0;
}

export function mealTotals(meal){
  const totals = createTotals();

  if(!meal) return totals;
  (meal.items || []).forEach(item=>{
    const qty = Number(item?.quantity) || 0;
    const nutrition = item?.nutrition || {};
    
    addInto(totals, {
      calories: (nutrition.calories || 0) * qty,
      protein: (nutrition.protein || 0) * qty,
      carbs: (nutrition.carbs || 0) * qty,
      fats: (nutrition.fats || 0) * qty,
      sodium: (nutrition.sodium || 0) * qty,
      sugars: (nutrition.sugars || 0) * qty,
      vitamins:{
        A: (nutrition.vitamins?.A || 0) * qty,
        C: (nutrition.vitamins?.C || 0) * qty,
        D: (nutrition.vitamins?.D || 0) * qty
      }
    });
  });
  return totals;
}

export function aggregateMeals(meals){
  const totals = createTotals();
  (meals || []).forEach(meal=>{
    addInto(totals, mealTotals(meal));
  });
  return totals;
}

export function roundTotals(totals){
  return {
    calories: Math.round(totals.calories),
    protein: Math.round(totals.protein),
    carbs: Math.round(totals.carbs),
    fats: Math.round(totals.fats),
    sodium: Math.round(totals.sodium),
    sugars: Math.round(totals.sugars),
    vitamins:{
      A: Math.round(totals.vitamins.A),
      C: Math.round(totals.vitamins.C),
      D: Math.round(totals.vitamins.D)
    }
  };
}

