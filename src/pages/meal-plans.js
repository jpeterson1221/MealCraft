import { mealTotals, aggregateMeals, roundTotals } from '../utils/nutrition.js'; // updated: reuse shared nutrition helpers

export async function init(state, db, navigate){
  const plansList = document.getElementById('plansList');
  const newPlanBtn = document.getElementById('newPlanBtn');
  const planModal = document.getElementById('planModal');
  const planName = document.getElementById('planName');
  const availableMeals = document.getElementById('availableMeals');
  const savePlan = document.getElementById('savePlan');
  const cancelPlan = document.getElementById('cancelPlan');
  const planEditor = document.getElementById('planEditor');

  function renderPlans(){
    plansList.innerHTML = '';

    (state.plans||[]).forEach(p=>{
      const li = document.createElement('li');
      li.className='card';
      li.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <div><strong>${p.name}</strong><div class="small">${p.meals.length} meals</div></div>
        <div><button data-id="${p.id}" class="btn edit">Edit</button><button data-id="${p.id}" class="btn del">Delete</button></div>
      </div>`;
      li.querySelector('.edit').addEventListener('click',()=> loadPlan(p.id));
      li.querySelector('.del').addEventListener('click',()=>{
        state.plans = (state.plans||[]).filter(x=>x.id!==p.id);
        db.saveAll(state);
        window.dispatchEvent(new Event('data-updated'));
      });

      plansList.appendChild(li);
    });
  }

  function loadPlan(id){
    const p = (state.plans||[]).find(x=>x.id===id);

    if(!p) 
      return;

    planEditor.innerHTML = '';

    const title = document.createElement('h4'); title.textContent = p.name;
    const list = document.createElement('ul'); list.className='list';

    p.meals.forEach(mid=>{
      const meal = (state.meals||[]).find(m=>m.id===mid);

      if(!meal) 
        return;

      const li = document.createElement('li'); 
      li.className='card';
      const totals = mealTotals(meal);

      li.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem">
        <div><strong>${meal.name}</strong><div class="small">${meal.mealType}</div></div>
        <div style="text-align:right">
          <div>${Math.round(totals.calories)} kcal</div>
          <div class="small">P:${Math.round(totals.protein)}g • C:${Math.round(totals.carbs)}g • F:${Math.round(totals.fats)}g</div>
          <button data-id="${mid}" class="btn rem" style="margin-top:0.5rem">Remove</button>
        </div>
      </div>`;

      li.querySelector('.rem').addEventListener('click',()=>{
        p.meals = p.meals.filter(x=>x!==mid);
        db.saveAll(state);
        renderPlans(); 
        loadPlan(id);
      });

      list.appendChild(li);
    });

    const planMeals = p.meals.map(mid=>(state.meals||[]).find(m=>m.id===mid)).filter(Boolean); 
    const planTotals = roundTotals(aggregateMeals(planMeals)); 
    const totalsEl = document.createElement('div'); totalsEl.className='card';
    const metrics = [
      {label:'Calories',value:planTotals.calories,unit:'kcal'},
      {label:'Protein',value:planTotals.protein,unit:'g'},
      {label:'Carbs',value:planTotals.carbs,unit:'g'},
      {label:'Fats',value:planTotals.fats,unit:'g'},
      {label:'Sodium',value:planTotals.sodium,unit:'mg'},
      {label:'Sugars',value:planTotals.sugars,unit:'g'},
      {label:'Vitamin A',value:planTotals.vitamins.A,unit:'µg'},
      {label:'Vitamin C',value:planTotals.vitamins.C,unit:'mg'},
      {label:'Vitamin D',value:planTotals.vitamins.D,unit:'µg'}
    ];

    totalsEl.innerHTML = `<div>
      <strong>Totals</strong>
      <ul class="small" style="margin-top:0.5rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0.35rem;padding-left:1rem;">
        ${metrics.map(m=>`<li>${m.label}: <strong>${Math.round(m.value)}</strong> ${m.unit}</li>`).join('')}
      </ul>
    </div>`;
    
    const applyBtn = document.createElement('button');
    applyBtn.className = 'btn';
    applyBtn.style.marginTop = '1rem';
    applyBtn.textContent = 'Apply to Today';
    applyBtn.addEventListener('click', () => {
      const today = new Date().toISOString().slice(0, 10);
      const planMeals = p.meals.map(mid => (state.meals || []).find(m => m.id === mid)).filter(Boolean);
      
      if(planMeals.length === 0){
        alert('No meals in this plan to apply.');
        return;
      }
      
      const newMeals = planMeals.map(meal => ({
        id: db.nextId('meal'),
        name: meal.name,
        mealType: meal.mealType,
        items: meal.items ? JSON.parse(JSON.stringify(meal.items)) : [],
        date: new Date().toISOString()
      }));
      
      state.meals = state.meals || [];
      state.meals.push(...newMeals);
      db.saveAll(state);
      window.dispatchEvent(new Event('data-updated'));
      alert(`Applied ${newMeals.length} meal(s) to today. Check your dashboard!`);
      navigate('/');
    });
    
    planEditor.appendChild(title); planEditor.appendChild(list); planEditor.appendChild(totalsEl);
    planEditor.appendChild(applyBtn);
  }

  newPlanBtn.addEventListener('click',()=>{
    planName.value=''; availableMeals.innerHTML='';
    (state.meals||[]).forEach(m=>{
      const cb = document.createElement('label');
      cb.innerHTML = `<input type="checkbox" value="${m.id}" /> ${m.name} (${m.mealType})`;
      availableMeals.appendChild(cb);
    });
    planModal.style.display='flex';
  });

  cancelPlan.addEventListener('click',()=> planModal.style.display='none');

  savePlan.addEventListener('click',()=>{
    const name = planName.value.trim();

    if(!name){ 
      alert('Name required'); 
      return; 
    }
    
    const selected = Array.from(availableMeals.querySelectorAll('input[type=checkbox]:checked')).map(i=>i.value);
    const plan = { id: db.nextId('plan'), name, meals: selected };
    state.plans = state.plans || [];
    state.plans.push(plan);
    db.saveAll(state);
    planModal.style.display='none';
    window.dispatchEvent(new Event('data-updated'));
  });

  renderPlans();
  planEditor.innerHTML = `<div class="small">Select a plan from the left to view or edit.</div>`;

  planModal.style.display = 'none';
}
