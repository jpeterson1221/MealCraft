import { COMMON_FOODS } from '../data/foods.js';

export async function init(state, db, navigate){
  // Declares container elements as variables
  const itemsContainer = document.getElementById('foodItems');
  const foodSearchContainer = document.getElementById('foodSearchContainer');
  const quickAdd = document.getElementById('quickAdd');
  const foodEditModal = document.getElementById('foodEditModal');
  const saveContainerBtn = document.querySelector('.saveContainerBtn');

  // Declares input elements as variables
  const mealName = document.getElementById('mealName');
  const mealType = document.getElementById('mealType');
  const foodSearch = document.getElementById('foodSearch');
  const cfName = document.getElementById('cf-name');
  const cfServing = document.getElementById('cf-serving');
  const cfQty = document.getElementById('cf-qty');
  const cfCal = document.getElementById('cf-cal');
  const cfProt = document.getElementById('cf-prot');
  const cfCarbs = document.getElementById('cf-carbs');
  const cfFats = document.getElementById('cf-fats');
  const cfAdd = document.getElementById('cf-save');
  const cfCancel = document.getElementById('cf-cancel');

  // Declares button elements as variables
  const addFoodBtn = document.getElementById('addFoodBtn');
  const addNewFoodBtn = document.getElementById('addNewFoodBtn');
  const closeSearchBtn = document.getElementById('closeSearchBtn');
  const saveMeal = document.getElementById('saveMeal');
  const cancel = document.getElementById('cancel');

  // Declares other elements as variables
  const foodEditTitle = document.getElementById('foodEditTitle');

  // index to track food items
  let idx = 0;
  const items = [];
  
  const presetFoodIds = new Set(COMMON_FOODS.map(f => f.id));
  
  function isPresetFood(food) {
    return presetFoodIds.has(food.id);
  }

  // function to display quick add food options based on saved foods
  function renderQuickAdd(searchTerm = ''){
    quickAdd.innerHTML = '';
    
    // filter foods based on search term
    const allFoods = (state.foods || []).filter(f => f && f.name);
    const searchLower = searchTerm.toLowerCase().trim();
    const isSearching = searchLower.length > 0;
    
    // searches for the food item that matches the name if not it displays the preset foods
    const filtered = isSearching
      ? allFoods.filter(f => 
          (f.name && f.name.toLowerCase().includes(searchLower)) ||
          (f.servingLabel && f.servingLabel.toLowerCase().includes(searchLower))
        )
      : allFoods;
    
    // stores foods to display 5 items
    const displayFoods = filtered.slice(0, 5);
    
    // creates buttons and functionality for each food item displayed 
    displayFoods.forEach(f=>{
      const b = document.createElement('button');
      b.className='btn';
      b.textContent = f.name;

      // adds food information when clicked
      b.addEventListener('click',()=> {
        addFood({
          name: f.name,
          servingLabel: f.servingLabel,
          quantity: f.defaultServing || 1,
          nutrition: f.nutrition
        });
      });
      quickAdd.appendChild(b);
    });
  }

  // function to display the model to edit or add new ingredients
  function openFoodEditModal(food = null){
    // displays existing food data or empty fields for new food
    if(food){
      foodEditTitle.textContent = 'Edit Food';
      cfName.value = food.name || '';
      cfServing.value = food.servingLabel || '';
      cfQty.value = food.defaultServing || 1;
      cfCal.value = food.nutrition?.calories || 0;
      cfProt.value = food.nutrition?.protein || 0;
      cfCarbs.value = food.nutrition?.carbs || 0;
      cfFats.value = food.nutrition?.fats || 0;
    } 
    else {
      foodEditTitle.textContent = 'Add New Food';
      cfName.value = '';
      cfServing.value = '';
      cfQty.value = '1';
      cfCal.value = '';
      cfProt.value = '';
      cfCarbs.value = '';
      cfFats.value = '';
    }
    foodEditModal.style.display = 'flex';
  }

  // adds the ingredient data and saves it to the array
  function addFood(data){
    const el = document.createElement('food-item');
    
    el.data = {
      name: data.name||'',
      servingLabel: data.servingLabel||'',
      quantity: data.quantity||1,
      nutrition: data.nutrition || {
        calories: 0,
        protein: 0,
        carbs: 0, 
        fats: 0,
        sodium: 0,
        sugars: 0,
        vitamins:{A: 0, C: 0, D: 0}
      }
    };

    // updates the ingredient data in the array when changed
    el.addEventListener('food-change', (e) => { 
        items[Number(e.detail.index)] = e.detail.data; 
      });
    // removes the ingredient from the array and re-renders the display
    el.addEventListener('food-remove', (e) => { 
      const index = Array.from(itemsContainer.children).indexOf(el);
      if(index >= 0) {
        items.splice(index, 1);
        renderItems();
      }
    });

    // assigns the ingredient data to the arrray list
    items[idx] = el.data;
    itemsContainer.appendChild(el);
    // increments the index
    idx++;
  }

  // render the ingredient into an array list and display it to the user
  function renderItems(){
    itemsContainer.innerHTML = '';

    // new array to hold selected ingredients
    const newItems = [];
    let newIdx=0;

    // creates ingredients elements and adds to the container
    items.forEach(it => {
      if(it){
        const el = document.createElement('food-item');
        el.setAttribute('index',String(newIdx));
        el.data = it;

        el.addEventListener('food-change',(e) => { 
          newItems[Number(e.detail.index)] = e.detail.data; 
        });

        el.addEventListener('food-remove',(e) => { 
          const index = Array.from(itemsContainer.children).indexOf(el);
          if(index >= 0) {
            items.splice(index, 1);
            renderItems();
          }
        });

        itemsContainer.appendChild(el);
        newItems.push(it);
        newIdx++;
      }
    });

    items.length = 0;
    newItems.forEach(x => items.push(x));
    idx = items.length;
  }

  // controls the display and functionality when clicked
  addFoodBtn.addEventListener('click',() => {
    foodSearchContainer.style.display = 'block';
    addFoodBtn.style.display = 'none';
    saveContainerBtn.style.display = 'block';
    foodSearch.focus();
    renderQuickAdd('');
  });

  closeSearchBtn.addEventListener('click',() => {
    foodSearchContainer.style.display = 'none';
    addFoodBtn.style.display = 'inline-block'; 
    saveContainerBtn.style.display = 'none';
    foodSearch.value = '';
    renderQuickAdd('');
  });

  addNewFoodBtn.addEventListener('click',() => {
    openFoodEditModal();
  });

  foodSearch.addEventListener('input', (e) => {
    renderQuickAdd(e.target.value);
  });

  // saves ingredients to the meal
  cfAdd.addEventListener('click',() => {
    const name = cfName.value.trim();
    // validates if there is a name in the meal name input
    if(!name) { 
      alert('Name required'); 
      return; 
    }
    
    // creates food data object
    const foodData = {
      name,
      servingLabel: cfServing.value.trim(),
      quantity: parseFloat(cfQty.value) || 1,
      nutrition: {
        calories: parseFloat(cfCal.value) || 0,
        protein: parseFloat(cfProt.value) || 0,
        carbs: parseFloat(cfCarbs.value) || 0,
        fats: parseFloat(cfFats.value) || 0,
        sodium: 0,
        sugars: 0,
        vitamins: {A: 0, C: 0, D: 0}
      }
    };
    
    addFood(foodData);
    
    const existing = (state.foods || []).find(f => f.name.toLowerCase() === name.toLowerCase());

    // checks if the food already exists if not it adds it to the saved foods
    if(!existing){
      const newFood = {
        id: db.nextId('food'),
        name: foodData.name,
        servingLabel: foodData.servingLabel,
        defaultServing: foodData.quantity,
        nutrition: foodData.nutrition
      };

      state.foods = state.foods || [];
      state.foods.push(newFood);
      db.saveAll(state);
      const freshState = db.getAll();
      state.foods = freshState.foods;
    }
    
    foodEditModal.style.display = 'none';
  });

  // cancels adding or editing an ingredient
  cfCancel.addEventListener('click',() => {
    foodEditModal.style.display='none';
  });

  // saves the entire meal with ingredients
  saveMeal.addEventListener('click',() =>{
    const name = mealName.value.trim();
    // validates if there is a name
    if(!name){ 
      alert('Meal name required'); 
      return; 
    }

    const validItems = [];
    const foodEls = itemsContainer.querySelectorAll('food-item');
    // validates each ingredient
    for(const [i,el] of Array.from(foodEls).entries()){
      const v = el.validate();

      if(!v.ok){ 
        alert('Please fix food item '+(i+1)); 
        return; 
      }

      validItems.push(el.data);
    }

    // creates meal object to save
    const meal = {
      id: db.nextId('meal'),
      name,
      mealType: mealType.value,
      items: validItems,
    };

    // takes user to plans page to add meal to their plan
    state.meals = state.meals || [];
    state.meals.push(meal);
    db.saveAll(state);
    window.dispatchEvent(new Event('data-updated'));
    navigate('/');
    alert('Meal saved as template! Add it to a plan to use it.');
    navigate('/plans');
  });

  // cancels meal logging and returns to dashboard
  cancel.addEventListener('click',() => navigate('/'));
  renderItems();

  foodEditModal.style.display = 'none';
}
