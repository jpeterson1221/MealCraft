import { mealTotals, aggregateMeals } from '../utils/nutrition.js'; 

let caloriesChart = null;
let macrosChart = null;

export async function init(state, db, navigate) {
  const root = document.getElementById('page-root');
  const totalsEl = document.getElementById('totals');
  const mealsList = document.getElementById('mealsList');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importFile = document.getElementById('importFile');

  function todayKey(dt = new Date()) {
    const d = new Date(dt);

    return d.toISOString().slice(0, 10);
  }

  function scaleNutrition(n, qty) {
    return {
      calories: n.calories * qty,
      protein: n.protein * qty,
      carbs: n.carbs * qty,
      fats: n.fats * qty,
      sodium: n.sodium * qty,
      sugars: n.sugars * qty,
      vitamins: {
        A: n.vitamins.A * qty,
        C: n.vitamins.C * qty,
        D: n.vitamins.D * qty
      }
    };
  }

  function mealTotals(meal) {
    const totals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      sodium: 0,
      sugars: 0,
      vitamins: { A: 0, C: 0, D: 0 }
    };

    (meal.items || []).forEach(fi => {
      const scaled = scaleNutrition(fi.nutrition, fi.quantity || 1);

      totals.calories += scaled.calories;
      totals.protein += scaled.protein;
      totals.carbs += scaled.carbs;
      totals.fats += scaled.fats;
      totals.sodium += scaled.sodium;
      totals.sugars += scaled.sugars;
      totals.vitamins.A += scaled.vitamins.A;
      totals.vitamins.C += scaled.vitamins.C;
      totals.vitamins.D += scaled.vitamins.D;
    });
    
    return totals;
  }

  const today = todayKey();
  const todaysMeals = (state.meals || []).filter(m => m.date && (m.date || '').slice(0, 10) === today);

  const dayTotals = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    sodium: 0,
    sugars: 0,
    vitamins: { A: 0, C: 0, D: 0 }
  };

  todaysMeals.forEach(m => {
    const t = mealTotals(m);

    Object.keys(dayTotals).forEach(k => {
      if (k === 'vitamins') {
        Object.keys(dayTotals.vitamins).forEach(vk => (dayTotals.vitamins[vk] += t.vitamins[vk] || 0));
      } 
      else {
        dayTotals[k] += t[k] || 0;
      }
    });
  });

 
  totalsEl.innerHTML = '';
  const fields = [
    { key: 'calories', label: 'Calories', target: state.goals?.calories || 2000 },
    { key: 'protein', label: 'Protein (g)', target: state.goals?.macros?.protein || 100 },
    { key: 'carbs', label: 'Carbs (g)', target: state.goals?.macros?.carbs || 250 },
    { key: 'fats', label: 'Fats (g)', target: state.goals?.macros?.fats || 70 },
    { key: 'sodium', label: 'Sodium (mg)', target: state.goals?.sodium || 2300 },
    { key: 'sugars', label: 'Sugars (g)', target: state.goals?.sugars || 36 },
    { key: 'vitA', label: 'Vitamin A (µg)', target: 900 },
    { key: 'vitC', label: 'Vitamin C (mg)', target: 90 },
    { key: 'vitD', label: 'Vitamin D (µg)', target: 20 }
  ];

  fields.forEach(f => {
    let val = 0;

    if (f.key.startsWith('vit')) {
      const vk = f.key === 'vitA' ? 'A' : f.key === 'vitC' ? 'C' : 'D';

      val = dayTotals.vitamins[vk];
    } 
    else {
      val = Math.round((dayTotals[f.key] || 0) * 10) / 10;
    }

    const pc = document.createElement('progress-card');
    pc.setAttribute('title', f.label);
    pc.setAttribute('value', String(val));
    pc.setAttribute('target', String(f.target));
    
    totalsEl.appendChild(pc);
  });


  mealsList.innerHTML = '';
  todaysMeals.forEach(m => {
    const totals = mealTotals(m);
    const li = document.createElement('li');

    li.className = 'card';
    li.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><strong>${m.name}</strong>
        <div class="small">${m.mealType} • ${m.items.length} items</div></div>
        <div style="text-align:right">
          <div>${Math.round(totals.calories)} kcal</div>
          <button data-id="${m.id}" class="btn del">Delete</button>
        </div>
      </div>`;

    li.querySelector('.del').addEventListener('click', () => {
      state.meals = state.meals.filter(x => x.id !== m.id);
      db.saveAll(state);
      window.dispatchEvent(new Event('data-updated'));
    });

    mealsList.appendChild(li);
  });


  const calCtx = document.getElementById('caloriesChart').getContext('2d');
  const macroCtx = document.getElementById('macrosChart').getContext('2d');
  
  const dates = [];
  const calData = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);

    const key = d.toISOString().slice(0, 10);
    dates.push(key);

    //const dayMeals = (state.meals || []).filter(m => (m.date || '').slice(0, 10) === key);
    const dayMeals = (state.meals || []).filter(m => m.date && (m.date || '').slice(0, 10) === key);
    const dayTotal = dayMeals.reduce((acc, m) => {
      const t = mealTotals(m);
      return acc + (t.calories || 0);
    }, 0);

    calData.push(Math.round(dayTotal));
  }


  if (caloriesChart) 
    caloriesChart.destroy();

  if (macrosChart) 
    macrosChart.destroy();

  caloriesChart = new Chart(calCtx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [
        {
          label: 'Calories',
          data: calData,
          backgroundColor: 'rgba(43,154,243,0.2)',
          borderColor: 'rgba(43,154,243,1)',
          fill: true
        }
      ]
    },

    options: {
      animation: false,
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: Math.max(...calData, 2000)
        }
      }
    }
  });

  const p = dayTotals.protein || 0;
  const c = dayTotals.carbs || 0;
  const f = dayTotals.fats || 0;

  const kcalP = p * 4;
  const kcalC = c * 4;
  const kcalF = f * 9;

  macrosChart = new Chart(macroCtx, {
    type: 'doughnut',
    data: {
      labels: ['Protein', 'Carbs', 'Fats'],
      datasets: [
        {
          data: [kcalP, kcalC, kcalF],
          backgroundColor: ['#2b9af3', '#ffd54f', '#1b6fb0']
        }
      ]
    },

    options: {
      animation: false,
      responsive: true,
      maintainAspectRatio: false
    }
  });


  exportBtn.addEventListener('click', () => {
    const data = db.exportJSON();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = 'meals-data.json';
    a.click();

    URL.revokeObjectURL(url);
  });

  importBtn.addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', async ev => {
    const file = ev.target.files[0];

    if (!file) 
      return;

    const text = await file.text();
    const ok = db.importJSON(text);

    if (ok) 
      window.dispatchEvent(new Event('data-updated'));
    
    importFile.value = '';
  });


  window.addEventListener('data-updated', () => {
    init(state, db, navigate);
  });

  document.getElementById('resetBtn')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all data?')) {
      localStorage.clear();
      location.reload();
    }
  });
  
}