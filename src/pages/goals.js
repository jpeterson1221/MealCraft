import { mealTotals, aggregateMeals } from '../utils/nutrition.js';

export async function init(state, db, navigate){
  const goalCalories = document.getElementById('goalCalories');
  const macroMode = document.getElementById('macroMode');
  const goalProtein = document.getElementById('goalProtein');
  const goalCarbs = document.getElementById('goalCarbs');
  const goalFats = document.getElementById('goalFats');
  const goalSodium = document.getElementById('goalSodium');
  const goalSugars = document.getElementById('goalSugars');
  const saveGoals = document.getElementById('saveGoals');
  const progressCards = document.getElementById('progressCards');

  const goals = state.goals || {
    calories:2000,
    macros:{protein:100,carbs:250,fats:70,mode:'g'},
    sodium: 2300,
    sugars: 36
  };
  goalCalories.value = goals.calories || 2000;
  macroMode.value = goals.macros?.mode || 'g';
  goalProtein.value = goals.macros?.protein || 100;
  goalCarbs.value = goals.macros?.carbs || 250;
  goalFats.value = goals.macros?.fats || 70;
  goalSodium.value = goals.sodium || 2300;
  goalSugars.value = goals.sugars || 36;

  function renderProgress(){
    const today = new Date().toISOString().slice(0,10);
    const todaysMeals = (state.meals||[]).filter(m=> m.date && (m.date||'').slice(0,10) === today);
    const totals = aggregateMeals(todaysMeals);
    
    progressCards.innerHTML='';
    const entries = [
      {
        k:'calories',
        label:'Calories',
        val:totals.calories,
        target:goals.calories,
        color:'linear-gradient(90deg,var(--mc-primary),var(--mc-accent))'
      },
      {
        k:'protein',
        label:'Protein (g)',
        val:totals.protein,target:goals.macros.protein,
        color:'#2b9af3'
      },
      {
        k:'carbs',
        label:'Carbs (g)',
        val:totals.carbs,
        target:goals.macros.carbs,
        color:'#ffd54f'
      },
      {
        k:'fats',
        label:'Fats (g)',
        val:totals.fats,
        target:goals.macros.fats,
        color:'#1b6fb0'
      },
      {
        k:'sodium',
        label:'Sodium (mg)',
        val:totals.sodium,
        target:goals.sodium || 2300,
        color:'#e57373'
      },
      {
        k:'sugars',
        label:'Sugars (g)',
        val:totals.sugars,
        target:goals.sugars || 36,
        color:'#ba68c8'
      }
    ];

    entries.forEach(e=>{
      const pc = document.createElement('progress-card');

      pc.setAttribute('title',e.label);
      pc.setAttribute('value',String(Math.round(e.val)));
      pc.setAttribute('target',String(Math.max(1,Math.round(e.target))));
      pc.setAttribute('color',e.color);

      progressCards.appendChild(pc);
    });
  }

  saveGoals.addEventListener('click',()=>{
    const c = parseInt(goalCalories.value)||2000;
    const p = parseFloat(goalProtein.value)||0;
    const ca = parseFloat(goalCarbs.value)||0;
    const f = parseFloat(goalFats.value)||0;
    const mode = macroMode.value || 'g';
    const sodium = parseFloat(goalSodium.value)||2300;
    const sugars = parseFloat(goalSugars.value)||36;

    state.goals = { 
      calories: c, 
      macros:{
        protein:p,
        carbs:ca,
        fats:f,
        mode
      },
      sodium: sodium,
      sugars: sugars
    };

    db.saveAll(state);
    
    window.dispatchEvent(new Event('data-updated'));
    alert('Goals saved');
  });

  renderProgress();
}
