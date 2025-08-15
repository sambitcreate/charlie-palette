// Palette data (inspired by images + ingredients)
const palettes = [
  { name: 'Chili Bowl', colors: ['#B93A2B','#8B1E15','#FFE9D2','#C4C7CA','#3A2B20'], desc:'Deep chili, toasted sesame, bowl steel' },
  { name: 'Aromatic Spice', colors: ['#8B5A2B','#8EA96F','#6B4F3E','#D9C29A','#2B1F1A'], desc:'Cinnamon, bay leaf, fennel' },
  { name: 'Fermented Umami', colors: ['#2F1E1B','#7B1F2A','#D2B48C','#A86A45','#C0C6C9'], desc:'Fermented beans, sumac, sesame' },
  { name: 'Zesty Peppercorn', colors: ['#D36E6E','#7A8B3B','#2F2F2F','#F6EDD9','#E9CDA6'], desc:'Timut, green pepper, oil & ginger' },
  { name: 'Smoky Aleppo', colors: ['#C83A2A','#E05A2B','#B66F3C','#5A4036','#F8F2ED'], desc:'Aleppo heat, toasted notes' }
];

// Modal details derived from readme.md ingredients
const paletteDetails = {
  'Chili Bowl': {
    description: 'Built from Sichuan & Aleppo chili flakes with garlic–ginger aromatics, toasted sesame, and the cool tone of a steel bowl.',
    map: [
      'Sichuan/Aleppo chili flakes',        // #B93A2B
      'Rich chili oil / paste',            // #8B1E15
      'Garlic + ginger',                   // #FFE9D2
      'Stainless bowl steel',              // #C4C7CA
      'Toasted sesame / fermented black bean' // #3A2B20
    ]
  },
  'Aromatic Spice': {
    description: 'Warm spice drawer: cassia cinnamon and clove/black cardamom, balanced with bay leaf greens and toasted seeds.',
    map: [
      'Cassia cinnamon',                   // #8B5A2B
      'Bay leaf / green herb',             // #8EA96F
      'Clove / black cardamom',            // #6B4F3E
      'Toasted sesame / nutmeg',           // #D9C29A
      'Black peppercorn'                   // #2B1F1A
    ]
  },
  'Fermented Umami': {
    description: 'Salty-savory fermented black beans with nutty sesame and tangy sumac; earthy toasted seeds as support.',
    map: [
      'Fermented black bean',              // #2F1E1B
      'Sumac',                             // #7B1F2A
      'Sesame tahini tones',               // #D2B48C
      'Toasted cumin/fennel',              // #A86A45
      'Mortar/steel accent'                // #C0C6C9
    ]
  },
  'Zesty Peppercorn': {
    description: 'Citrusy timut pepper and tingly green Sichuan pepper, with black pepper heat over pale gingery oil.',
    map: [
      'Timut pepper (grapefruit)',         // #D36E6E
      'Green Sichuan peppercorn',          // #7A8B3B
      'Black peppercorn',                  // #2F2F2F
      'Aromatic oil (shallot/garlic/ginger)', // #F6EDD9
      'Bay leaf / spice paper'             // #E9CDA6
    ]
  },
  'Smoky Aleppo': {
    description: 'Warm, smoky Aleppo chili anchored by toasted cumin and dark spice notes, lifted by pale allium.',
    map: [
      'Aleppo chili',                      // #C83A2A
      'Chili oil',                         // #E05A2B
      'Toasted cumin',                     // #B66F3C
      'Clove / smoky cardamom',            // #5A4036
      'Garlic & shallot'                   // #F8F2ED
    ]
  }
};

let modalOverlay = null;

const grid = document.getElementById('paletteGrid');
const toast = document.getElementById('toast');

function createCard(p){
  const card = document.createElement('section');
  card.className = 'card';
  card.setAttribute('tabindex','-1');
  card.innerHTML = `
    <div class="meta">
      <div>
        <h2><button class="palette-title" type="button" data-name="${p.name}" aria-haspopup="dialog" aria-controls="palette-modal">${p.name}</button></h2>
        <div class="desc">${p.desc}</div>
      </div>
      <div class="chip">Palette</div>
    </div>
    <div class="swatches" role="list" aria-label="${p.name} colors"></div>
    <div class="codes" aria-hidden="true"></div>
  `;
  const swatches = card.querySelector('.swatches');
  const codes = card.querySelector('.codes');
  const titleBtn = card.querySelector('.palette-title');
  titleBtn.addEventListener('click', ()=> openModal(p));

  p.colors.forEach((hex) => {
    const sw = document.createElement('button');
    sw.className = 'swatch';
    sw.type = 'button';
    sw.setAttribute('role','listitem');
    sw.style.background = hex;
    sw.setAttribute('data-hex', hex);
    sw.setAttribute('aria-label', `${hex} — click to copy`);
    sw.setAttribute('title', `Click to copy ${hex}`);
    sw.tabIndex = 0;

    // label overlay
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = hex;
    // Always use dark text for legibility on the white pill background
    label.style.color = '#111';
    sw.appendChild(label);

    // click/copy handler
    sw.addEventListener('click', function(e){
      // ripple
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 0.6;
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
      this.appendChild(ripple);
      setTimeout(()=> ripple.remove(), 520);

      // copy
      navigator.clipboard && navigator.clipboard.writeText(hex).then(()=>{
        showToast(`${hex} copied`);
      }, ()=> {
        fallbackCopyText(hex);
        showToast(`${hex} copied`);
      });
    });

    // keyboard support
    sw.addEventListener('keydown', (ev)=>{
      if(ev.key === 'Enter' || ev.key === ' '){
        ev.preventDefault();
        sw.click();
      }
    });

    swatches.appendChild(sw);

    // small code chips (compact)
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.innerHTML = `<div style="width:10px;height:10px;border-radius:2px;background:${hex};box-shadow:0 1px 0 rgba(0,0,0,0.12)"></div><div style="font-family:monospace">${hex}</div>`;
    codes.appendChild(chip);
  });

  return card;
}

function openModal(p){
  // Build overlay if needed
  if(modalOverlay){ modalOverlay.remove(); }
  modalOverlay = document.createElement('div');
  modalOverlay.className = 'modal-overlay';
  modalOverlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" id="palette-modal">
      <button class="modal-close" aria-label="Close">×</button>
      <h3 id="modal-title">${p.name}</h3>
      <p class="modal-desc">${(paletteDetails[p.name] && paletteDetails[p.name].description) || ''}</p>
      <div class="modal-grid" role="list" aria-label="${p.name} colors large view"></div>
      <ul class="legend" aria-label="Color to spice mapping"></ul>
    </div>`;

  const gridEl = modalOverlay.querySelector('.modal-grid');
  const legendEl = modalOverlay.querySelector('.legend');
  p.colors.forEach((hex, i)=>{
    const item = document.createElement('div');
    item.className = 'modal-swatch';
    item.style.background = hex;
    item.innerHTML = `<span class="modal-label">${hex}</span>`;
    item.setAttribute('role','listitem');
    item.setAttribute('title', `Click to copy ${hex}`);
    item.tabIndex = 0;
    item.dataset.hex = hex;
    gridEl.appendChild(item);

    // legend
    const li = document.createElement('li');
    li.innerHTML = `<span class="dot" style="background:${hex}"></span>${(paletteDetails[p.name] && paletteDetails[p.name].map && paletteDetails[p.name].map[i]) || ''}`;
    legendEl.appendChild(li);
  });

  // interactions for modal swatches (copy + ripple + keyboard)
  modalOverlay.querySelectorAll('.modal-swatch').forEach((el)=>{
    el.addEventListener('click', function(e){
      const hex = this.dataset.hex;
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const size = Math.max(rect.width, rect.height) * 0.6;
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
      this.appendChild(ripple);
      setTimeout(()=> ripple.remove(), 520);

      if(navigator.clipboard){
        navigator.clipboard.writeText(hex).then(()=> showToast(`${hex} copied`), ()=>{ fallbackCopyText(hex); showToast(`${hex} copied`); });
      } else {
        fallbackCopyText(hex); showToast(`${hex} copied`);
      }
    });
    el.addEventListener('keydown', function(ev){
      if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); this.click(); }
    });
  });

  // Close handlers
  modalOverlay.addEventListener('click', (e)=>{
    if(e.target === modalOverlay) closeModal();
  });
  modalOverlay.querySelector('.modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', escToClose);

  document.body.appendChild(modalOverlay);
  // focus the close btn for accessibility
  modalOverlay.querySelector('.modal-close').focus();
}

function closeModal(){
  if(modalOverlay){
    document.removeEventListener('keydown', escToClose);
    modalOverlay.remove();
    modalOverlay = null;
  }
}

function escToClose(e){ if(e.key === 'Escape') closeModal(); }

function showToast(text){
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(()=> toast.classList.remove('show'), 1300);
}

function fallbackCopyText(text){
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try{ document.execCommand('copy'); } catch(e){}
  ta.remove();
}

// render
palettes.forEach(p=>{
  grid.appendChild(createCard(p));
});

// Accessibility: allow Esc to clear toast
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape') toast.classList.remove('show');
});

// small focus management: focus first card for keyboard users
setTimeout(()=> {
  const first = grid.querySelector('.card');
  if(first) first.querySelector('.swatch').focus();
}, 400);
