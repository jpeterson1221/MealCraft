import './components/FoodItem.js';
import './components/ProgressCard.js';
import { COMMON_FOODS } from './data/foods.js';

class LocalDB{
  constructor(){
    this.prefix='mc-';
    this.fallbackStore = new Map();
    this.storageAvailable = this._checkStorage();
  }
  _checkStorage(){
    try{
      const testKey = '__mc-test__';
      window.localStorage.setItem(testKey,'1');
      window.localStorage.removeItem(testKey);
      return true;
    }catch(e){
      console.warn('Local storage unavailable, falling back to memory store.', e);
      return false;
    }
  }

  _key(k){ 
    return this.prefix + k; 
  }

  _getStorageValue(key){
    if(!this.storageAvailable) return null;
    try{
      return window.localStorage.getItem(key);
    }catch(e){
      console.warn('Failed to read from local storage, falling back to memory store.', e);
      this.storageAvailable = false;
      return null;
    }
  }
  get(key){
    const storageKey = this._key(key);
    const raw = this._getStorageValue(storageKey);
    if(raw !== null){
      try{
        return JSON.parse(raw);
      }catch(e){
        console.warn(`Failed to parse stored value for ${storageKey}. Resetting to null.`, e);
        this.remove(key);
        return null;
      }
    }
    return this.fallbackStore.has(storageKey) ? this.fallbackStore.get(storageKey) : null;
  }
  set(key,val){
    const storageKey = this._key(key);
    const serialized = JSON.stringify(val);
    if(this.storageAvailable){
      try{
        window.localStorage.setItem(storageKey, serialized);
        this.fallbackStore.delete(storageKey);
        return val;
      }catch(e){
        console.warn('Failed to write to local storage, using memory store instead.', e); // updated: handle write failure
        this.storageAvailable = false;
      }
    }
    this.fallbackStore.set(storageKey, val);
    return val;
  }
  remove(key){
    const storageKey = this._key(key);
    this.fallbackStore.delete(storageKey);
    if(this.storageAvailable){
      try{
        window.localStorage.removeItem(storageKey);
      }catch(e){
        console.warn('Failed to remove item from local storage.', e); // updated: removal fallback
        this.storageAvailable = false;
      }
    }
  }
  clear(){
    this.fallbackStore.clear();
    if(this.storageAvailable){
      try{
        Object.keys(window.localStorage)
          .filter(k=>k.startsWith(this.prefix))
          .forEach(k=> window.localStorage.removeItem(k));
      }catch(e){
        console.warn('Failed to clear local storage namespace.', e); // updated: namespace clear guard
        this.storageAvailable = false;
      }
    }
  }

  getAll(){ return {
    foods: this.get('foods') || [],
    meals: this.get('meals') || [],
    plans: this.get('plans') || [],
    goals: this.get('goals') || {calories:2000, macros:{protein:100,carbs:250,fats:70,mode:'g'}}
    }; 
  }

  saveAll(state){ 
    this.set('foods',state.foods); this.set('meals',state.meals); this.set('plans',state.plans); this.set('goals',state.goals); 
  }

  exportJSON(){ 
    return JSON.stringify({foods:this.get('foods'),meals:this.get('meals'),plans:this.get('plans'),goals:this.get('goals')}); 
  }

  importJSON(json){
    try{
      const obj=JSON.parse(json);
      if(obj.foods && Array.isArray(obj.foods)) 
        this.set('foods',obj.foods);
      if(obj.meals && Array.isArray(obj.meals)) 
        this.set('meals',obj.meals);
      if(obj.plans && Array.isArray(obj.plans)) 
        this.set('plans',obj.plans); 
      if(obj.goals && typeof obj.goals === 'object') 
        this.set('goals',obj.goals); 
      return true;
    }catch(e){
      console.warn('Failed to import JSON.', e);
    }
  }
  nextId(prefix){ 
    return `${prefix}-${Date.now()}-${Math.floor(Math.random()*1000)}`; 
  }
}

const db = new LocalDB();
let state = db.getAll();
if(!state.foods || state.foods.length===0) {
  state.foods = COMMON_FOODS.slice();
  db.set('foods',state.foods);
}

const routes = {
  '/':'src/pages/dashboard.html',
  '/log':'src/pages/log-meal.html',
  '/plans':'src/pages/meal-plans.html',
  '/goals':'src/pages/goals.html'
};

async function loadPage(path){
  const root = document.getElementById('page-root');
  const htmlPath = routes[path] || routes['/'];
  const res = await fetch(htmlPath);
  const html = await res.text();
  root.innerHTML = html;
  const jsPath = htmlPath.replace('.html','.js');
  const mod = await import(`./pages/${jsPath.split('/').pop()}`);

  if(mod && typeof mod.init === 'function'){
    await mod.init(state, db, navigate);
  }
}

function navigate(hash){
  const path = (hash||location.hash.replace('#','')) || '/';
  history.replaceState(null,'',`#${path}`);
  loadPage(path);
}

window.addEventListener('hashchange', ()=> navigate(location.hash.replace('#','')));
window.addEventListener('data-updated', (e)=>{ state = db.getAll(); loadPage(location.hash.replace('#','')||'/'); });

window.app = { state, db, navigate };
navigate(location.hash.replace('#','')||'/');
