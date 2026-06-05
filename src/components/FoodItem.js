const template = document.createElement('template');
template.innerHTML = `
  <style>
    .input-container {
      display: flex;
      flex-direction: column;
      margin-right: 10px;
    }

    .input-container label {
      margin-bottom: 2px;
      font-size: 0.9em;
    }

    .form-row {
      display: flex;
      gap: 10px;
      margin-bottom: 5px;
    }
    
    .food-name {
    display:flex;
    justify-content:space-between;
    align-items:center
    }
  </style>

  <div class="card" role="group" aria-label="Food item">
    <div class="food-name">
      <input class="fi-name" placeholder="Food name" aria-label="Food name" />
      <ion-button fill="clear" class="fi-remove" aria-label="Remove food">Remove</ion-button>
    </div>
    <div class="form-row">
      <div class="input-container">
        <label for="fi-serving"> Serving:</label>
        <input class="fi-serving" type="text" placeholder="Serving label" aria-label="Serving label" />
      </div>
      <div class="input-container">
        <label for="fi-qty"> Quantity:</label>
        <input class="fi-qty" type="number" min="0.01" step="0.01" placeholder="Quantity" aria-label="Quantity" />
      </div>
    </div>
    <div class="form-row small">
      <div class="input-container">
        <label for="fi-cal"> Calories:</label>
        <input class="fi-cal" type="number" step="0.1" placeholder="Calories" aria-label="Calories" />
      </div>
      <div class="input-container">
        <label for="fi-prot"> Protein (g):</label>
        <input class="fi-prot" type="number" step="0.1" placeholder="Protein (g)" aria-label="Protein" />
      </div>
      <div class="input-container">
        <label for="fi-carbs"> Carbs (g):</label>
        <input class="fi-carbs" type="number" step="0.1" placeholder="Carbs (g)" aria-label="Carbs" />
      </div>
      <div class="input-container">
        <label for="fi-fats"> Fats (g):</label>
        <input class="fi-fats" type="number" step="0.1" placeholder="Fats (g)" aria-label="Fats" />
      </div>
    </div>
    <div class="form-row small">
      <div class="input-container">
        <label for="fi-sod"> Sodium (mg):</label>
        <input class="fi-sod" type="number" step="0.1" placeholder="Sodium (mg)" aria-label="Sodium" />
      </div>
      <div class="input-container">
        <label for="fi-sug"> Sugar (g):</label>
        <input class="fi-sug" type="number" step="0.1" placeholder="Sugars (g)" aria-label="Sugars" />
      </div>
      <div class="input-container">
        <label for="fi-vitA"> Vit A (µg):</label>
        <input class="fi-vitA" type="number" step="0.1" placeholder="Vit A (µg)" aria-label="Vitamin A" />
      </div>
      <div class="input-container">
        <label for="fi-vitC"> Vit C (mg):</label>
        <input class="fi-vitC" type="number" step="0.1" placeholder="Vit C (mg)" aria-label="Vitamin C" />
      </div>
      <div class="input-container">
        <label for="fi-vitD"> Vit D (µg):</label>
        <input class="fi-vitD" type="number" step="0.1" placeholder="Vit D (µg)" aria-label="Vitamin D" />
      </div>
    </div>
  </div>
`;


class FoodItem extends HTMLElement{
  constructor(){
    super();

    this.attachShadow({mode:'open'}).appendChild(template.content.cloneNode(true));
    this._data = null;
    this.index = Number(this.getAttribute('index')||0);
    this._bind();
  }

  _bind(){
    const s = this.shadowRoot;

    ['fi-name','fi-serving','fi-qty','fi-cal','fi-prot','fi-carbs','fi-fats','fi-sod','fi-sug','fi-vitA','fi-vitC','fi-vitD'].forEach(cls=>{
      s.querySelector(`.${cls}`).addEventListener('input',()=>this._onChange());
    });

    s.querySelector('.fi-remove').addEventListener('click',()=>this.dispatchEvent(new CustomEvent('food-remove',{detail:{index:this.index},bubbles:true})));
  }

  set data(obj){
    this._data = obj || {
      name:'', 
      servingLabel:'', 
      quantity:1,
      nutrition:{
        calories:0,
        protein:0,
        carbs:0,
        fats:0,
        sodium:0,
        sugars:0,
        vitamins:{A:0,C:0,D:0}
      }
    };

    const s = this.shadowRoot;
    s.querySelector('.fi-name').value = this._data.name;
    s.querySelector('.fi-serving').value = this._data.servingLabel;
    s.querySelector('.fi-qty').value = this._data.quantity ?? 1;
    s.querySelector('.fi-cal').value = this._data.nutrition.calories ?? 0;
    s.querySelector('.fi-prot').value = this._data.nutrition.protein ?? 0;
    s.querySelector('.fi-carbs').value = this._data.nutrition.carbs ?? 0;
    s.querySelector('.fi-fats').value = this._data.nutrition.fats ?? 0;
    s.querySelector('.fi-sod').value = this._data.nutrition.sodium ?? 0;
    s.querySelector('.fi-sug').value = this._data.nutrition.sugars ?? 0;
    s.querySelector('.fi-vitA').value = this._data.nutrition.vitamins.A ?? 0;
    s.querySelector('.fi-vitC').value = this._data.nutrition.vitamins.C ?? 0;
    s.querySelector('.fi-vitD').value = this._data.nutrition.vitamins.D ?? 0;
  }

  get data(){
    return this._serialize();
  }

  _serialize(){
    const s = this.shadowRoot;

    return {
      name: s.querySelector('.fi-name').value.trim(),
      servingLabel: s.querySelector('.fi-serving').value.trim(),
      quantity: parseFloat(s.querySelector('.fi-qty').value) || 0,
      nutrition:{
        calories: parseFloat(s.querySelector('.fi-cal').value) || 0,
        protein: parseFloat(s.querySelector('.fi-prot').value) || 0,
        carbs: parseFloat(s.querySelector('.fi-carbs').value) || 0,
        fats: parseFloat(s.querySelector('.fi-fats').value) || 0,
        sodium: parseFloat(s.querySelector('.fi-sod').value) || 0,
        sugars: parseFloat(s.querySelector('.fi-sug').value) || 0,
        vitamins:{
          A: parseFloat(s.querySelector('.fi-vitA').value) || 0,
          C: parseFloat(s.querySelector('.fi-vitC').value) || 0,
          D: parseFloat(s.querySelector('.fi-vitD').value) || 0
        }
      }
    };
  }

  _onChange(){
    const d = this._serialize();
    this.dispatchEvent(new CustomEvent('food-change',{detail:{index:this.index,data:d},bubbles:true}));
  }
  value(){
    const d = this._serialize();
    const qty = d.quantity || 0;

    return {
      name:d.name, servingLabel:d.servingLabel, quantity:qty,
      nutrition:{
        calories: d.nutrition.calories * qty,
        protein: d.nutrition.protein * qty,
        carbs: d.nutrition.carbs * qty,
        fats: d.nutrition.fats * qty,
        sodium: d.nutrition.sodium * qty,
        sugars: d.nutrition.sugars * qty,
        vitamins:{
          A: d.nutrition.vitamins.A * qty,
          C: d.nutrition.vitamins.C * qty,
          D: d.nutrition.vitamins.D * qty
        }
      }
    };
  }

  validate(){
    const d = this._serialize();
    const errors = [];

    if(!d.name) 
      errors.push('name');

    if(!(d.quantity>0)) 
      errors.push('quantity');
    
    return {ok:errors.length===0,errors};
  }
}
customElements.define('food-item',FoodItem);