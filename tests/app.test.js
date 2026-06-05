import { COMMON_FOODS } from '../src/data/common-foods.js';
setTimeout(()=>{
  const results = document.getElementById('results');
  
  try{
    const appObj = window.app;
    if(!appObj) 
      throw new Error('app not initialized');
    
    const db = appObj.db;
    const state = db.getAll();
    const initialFoods = state.foods && state.foods.length>0;

    const meal = {
       id: db.nextId('meal'), 
       name:'Test Meal', 
       mealType:'Snack', 
       items:[{
          name:'Apple',
          servingLabel:'1',
          quantity:1,
          nutrition:COMMON_FOODS[0].nutrition
        }], 

        date:new Date().toISOString() 
      };

    state.meals.push(meal);
    db.saveAll(state);

    const saved = (db.get('meals')||[]).some(m=>m.id===meal.id);

    if(!initialFoods) 
      throw new Error('No initial foods');

    if(!saved) 
      throw new Error('Failed to save meal');
    
    results.innerHTML = '<div style="color:green">All tests passed</div>';
  }catch(e){
    results.innerHTML = '<div style="color:red">Test failed: '+e.message+'</div>';
  }
},800);
