const pcTpl = document.createElement('template');

pcTpl.innerHTML = `
  <div class="card" role="group" aria-label="Progress card">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div><strong class="pc-title"></strong><div class="small pc-sub"></div></div>
      <div><strong class="pc-value"></strong></div>
    </div>
    <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100">
      <i></i>
    </div>
  </div>
`;

class ProgressCard extends HTMLElement{
  constructor(){
    super();

    this.attachShadow({mode:'open'}).appendChild(pcTpl.content.cloneNode(true));
  }

  connectedCallback(){ 
    this._render(); 
  }

  static get observedAttributes(){ 
    return ['title','value','target','color']; 
  }

  attributeChangedCallback(){ 
    this._render(); 
  }

  _render(){
    const title = this.getAttribute('title')||'';
    const value = parseFloat(this.getAttribute('value')||0);
    const target = parseFloat(this.getAttribute('target')||100);
    const pct = target>0?Math.min(100,Math.round((value/target)*100)):0;

    this.shadowRoot.querySelector('.pc-title').textContent = title;
    this.shadowRoot.querySelector('.pc-sub').textContent = `${value} / ${target}`;
    this.shadowRoot.querySelector('.pc-value').textContent = `${pct}%`;

    const bar = this.shadowRoot.querySelector('i');
    bar.style.width = pct+'%';

    if(this.getAttribute('color')) 
      bar.style.background = this.getAttribute('color');
  }
}

customElements.define('progress-card',ProgressCard);
