/* Stock — appli perso de suivi de produits (cosmétique, hygiène, Horace…)
   Tout est enregistré sur le téléphone (localStorage). */
(() => {
  'use strict';

  const KEY = 'stock-app-v1';
  const LEVELS = ['Vide', 'Bas', 'Moitié', 'Plein'];
  const LEVEL_PCT = ['0%', '25%', '50%', '100%'];
  const INKS = ['#3F6E5A', '#9A6B3A', '#4A5F86', '#8A4545', '#3E7A86', '#6A5A8C', '#5C5C66'];

  // ---------- Icônes ----------
  const I = {
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M8 9v6M12 9v6M16 9v6"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4h2l2.5 11h11L21 7H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    bottle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M10 2.5h4v3h-4zM8 5.5h8l-.7 16H8.7zM9.5 12h5"/></svg>',
    razor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="6" y="3" width="12" height="5" rx="1.5"/><path d="M12 8v13M8 5.5h8"/></svg>',
    brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 9v12.5"/><rect x="9.5" y="2.5" width="5" height="6.5" rx="1.5"/><path d="M9.5 5h5"/></svg>',
    tube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h12l-2 14H8zM10 17h4v4h-4z"/></svg>',
    jar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="5" y="9" width="14" height="11" rx="3"/><rect x="6.5" y="4.5" width="11" height="4.5" rx="1.5"/></svg>'
  };

  // ---------- Données ----------
  const APP_VERSION = 9;
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // Catalogue Horace : photos officielles (fond blanc) et lien vers la page du produit.
  // Photos rangées dans le dossier images/horace de l'appli (fond blanc, marchent hors ligne).
  const HIMG = (f) => `images/horace/${f}.png?v=2`;
  const HPAGE = (slug) => `https://horace.com/fr/product/${slug}`;
  const HORACE = [
    ['Shampoing cheveux normaux à gras', 'Cheveux', 'shampoing-normaux-gras', 'shampoing-cheveux-normaux-a-gras'],
    ['Après-shampoing cheveux normaux à gras', 'Cheveux', 'apres-shampoing-normaux-gras', 'apres-shampoing-cheveux-normaux-a-gras'],
    ['Nettoyant visage purifiant', 'Visage', 'nettoyant-visage', 'nettoyant-purifiant-visage'],
    ['Lotion tonique', 'Visage', 'lotion-tonique', 'lotion-tonique'],
    ['Sérum acide salicylique', 'Visage', 'serum-acide-salicylique', 'serum-acide-salicylique-niacinamide'],
    ['Sérum bonne mine (vitamine C)', 'Visage', 'serum-vitamine-c', 'serum-vitamine-acide-glycolique'],
    ['Crème contour des yeux', 'Visage', 'contour-yeux', 'hydratant-contour-des-yeux'],
    ['Crème hydratante SPF 30', 'Visage', 'hydratant-spf30', 'hydratant-visage-matifiant-spf'],
    ['Crème hydratante matifiante', 'Visage', 'hydratant-matifiant', 'hydratant-visage-matifiant'],
    ['Masque purifiant visage', 'Visage', 'masque-purifiant', 'masque-visage-purifiant'],
    ['Gommage visage doux', 'Visage', 'gommage-doux', 'exfoliant-visage']
  ];

  // Les produits Horace déjà ajoutés pointaient vers le site Horace : on les passe sur les photos de l'appli.
  function fixHoracePhotos(d) {
    let changed = false;
    for (const p of d.products) {
      if (typeof p.photo !== 'string') continue;
      if (!p.photo.startsWith('https://horace.com') && !p.photo.startsWith('images/horace/')) continue;
      const h = HORACE.find(([name]) => name === p.name);
      if (h && p.photo !== HIMG(h[2])) { p.photo = HIMG(h[2]); changed = true; }
    }
    return changed;
  }

  // Autres produits avec leur photo (dossier images/produits). [nom, stock, catégorie, image, mots qui le reconnaissent]
  const PIMG = (f) => `images/produits/${f}.png?v=1`;
  const EXTRAS = [
    ['Dentifrice Colgate Total Blancheur', 'Salle de bain', 'Dents', 'colgate-total-blancheur', /^dentifrice$|colgate/],
    ['Gel douche Ushuaïa lait de coco', 'Salle de bain', 'Douche', 'ushuaia-lait-de-coco', /^gel douche$|ushua/]
  ];

  // Ajoute (une seule fois) les produits ci-dessus : remplace le « Dentifrice » ou « Gel douche » générique
  // s'il existe, sinon l'ajoute au stock « Salle de bain ».
  function addExtras(d) {
    d.extras = d.extras || [];
    let changed = false;
    for (const [name, stockName, cat, img, re] of EXTRAS) {
      const p0 = d.products.find((p) => p.name === name);
      if (p0 && p0.photo !== PIMG(img) && (!p0.photo || p0.photo.startsWith('images/produits/'))) { p0.photo = PIMG(img); changed = true; }
      if (d.extras.includes(img) || !d.stocks.length) continue;
      d.extras.push(img); changed = true;
      if (p0) continue;
      const old = d.products.find((p) => re.test(p.name.trim().toLowerCase()) && (!p.photo || p.photo.startsWith('images/produits/')));
      let st = d.stocks.find((s) => s.name.trim().toLowerCase() === stockName.toLowerCase());
      if (!st) { st = { id: uid(), name: stockName }; d.stocks.push(st); }
      if (old) { old.name = name; old.photo = PIMG(img); old.stockId = st.id; if (!old.cat) old.cat = cat; continue; }
      d.products.push({ id: uid(), name, cat, stockId: st.id, level: 3, inList: false, where: '', link: '', price: '',
        barcode: '', photo: PIMG(img), createdAt: Date.now(), boughtAt: 0 });
    }
    return changed;
  }

  // Une seule fois : si un stock « Horace » existe, y met les vrais produits Horace avec leur photo.
  // Le « Shampoing » générique devient le shampoing Horace (en gardant son niveau).
  function autoHorace(d) {
    d.extras = d.extras || [];
    if (d.extras.includes('horace')) return false;
    const st = d.stocks.find((s) => s.name.trim().toLowerCase() === 'horace');
    if (!st) return false;
    d.extras.push('horace');
    const generic = d.products.find((p) => p.stockId === st.id && !p.photo && p.name.trim().toLowerCase() === 'shampoing');
    const have = new Set(d.products.filter((p) => p.stockId === st.id).map((p) => p.name.toLowerCase()));
    for (const np of horaceProducts(st.id)) {
      if (have.has(np.name.toLowerCase())) continue;
      if (generic && np.cat === 'Cheveux' && np.name.startsWith('Shampoing')) {
        Object.assign(generic, { name: np.name, cat: np.cat, photo: np.photo, link: np.link, where: 'Horace' });
        continue;
      }
      d.products.push(np);
    }
    return true;
  }

  function horaceProducts(stockId) {
    return HORACE.map(([name, cat, img, slug]) => ({
      id: uid(), name, cat, stockId, level: 3, inList: false, where: 'Horace', link: HPAGE(slug), price: '',
      barcode: '', photo: HIMG(img), createdAt: Date.now(), boughtAt: 0
    }));
  }

  // Ajoute les produits Horace qui ne sont pas encore dans l'appli.
  function addHorace() {
    let st = db.stocks.find((s) => s.name.trim().toLowerCase() === 'horace');
    if (!st) { st = { id: uid(), name: 'Horace' }; db.stocks.unshift(st); }
    const have = new Set(db.products.filter((p) => p.stockId === st.id).map((p) => p.name.toLowerCase()));
    const add = horaceProducts(st.id).filter((p) => !have.has(p.name.toLowerCase()));
    db.products = db.products.concat(add);
    save();
    setOpen(st.id, true);
    ui.view = 'stock';
    ui.sheets = [];
    render();
    toast(add.length ? `${add.length} produits Horace ajoutés` : 'Tes produits Horace sont déjà là');
  }

  function seed() {
    const s = { horace: uid(), rasage: uid(), sdb: uid() };
    const p = (name, stockId, level, where) => ({
      id: uid(), name, stockId, level, inList: level <= 1, where: where || '', link: '', price: '',
      barcode: '', photo: '', createdAt: Date.now(), boughtAt: 0
    });
    return {
      v: 1,
      stocks: [
        { id: s.horace, name: 'Horace' },
        { id: s.rasage, name: 'Rasage' },
        { id: s.sdb, name: 'Salle de bain' }
      ],
      products: [
        ...horaceProducts(s.horace),
        p('Lames de rasoir', s.rasage, 0, ''),
        p('Dentifrice', s.sdb, 1, ''),
        p('Gel douche', s.sdb, 2, ''),
        p('Têtes de brosse à dents', s.sdb, 3, '')
      ],
      history: []
    };
  }

  const empty = () => ({ v: 1, stocks: [], products: [], history: [] });
  let db = loadLocal();
  if (fixHoracePhotos(db) | addExtras(db) | autoHorace(db)) save();

  // ---------- Stockage ----------
  // Tout est enregistré sur le téléphone (localStorage).
  function loadLocal() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.products) && Array.isArray(d.stocks)) {
          d.history = d.history || [];
          return d;
        }
      }
    } catch (e) { /* données illisibles : on repart de zéro */ }
    return empty();
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      toast('Mémoire pleine : retire quelques photos');
    }
  }

  function loadExamples() {
    const d = seed();
    db.stocks = db.stocks.concat(d.stocks);
    db.products = db.products.concat(d.products);
    addExtras(db);
    autoHorace(db);
    save();
    render();
  }

  // ---------- État de l'interface ----------
  const ui = {
    q: '',             // recherche
    view: 'stock',      // 'stock' | 'commande'
    filter: 'all',      // id de stock ou 'all'
    sheets: []          // pile de panneaux : {type, id}
  };

  // ---------- Utilitaires ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const stockName = (id) => (db.stocks.find((s) => s.id === id) || {}).name || 'Sans stock';
  const product = (id) => db.products.find((p) => p.id === id);
  const toOrder = () => db.products.filter((p) => p.inList);
  const isLow = (p) => p.level <= 1;

  function inkFor(p) {
    const i = Math.max(0, db.stocks.findIndex((s) => s.id === p.stockId));
    return INKS[(i * 3 + p.name.length) % INKS.length];
  }
  function iconFor(name) {
    const n = name.toLowerCase();
    if (/(lame|rasoir|razor|tondeuse)/.test(n)) return I.razor;
    if (/(brosse|fil dentaire)/.test(n)) return I.brush;
    if (/(dentifrice|crème|creme|gel coiffant|baume|tube)/.test(n)) return I.tube;
    if (/(cire|pot|masque|coton)/.test(n)) return I.jar;
    return I.bottle;
  }
  function avatar(p, big) {
    if (p.photo) {
      const remote = !p.photo.startsWith('data:');
      return `<div class="avatar${remote ? ' pack' : ''}" style="color:${inkFor(p)}">${remote ? iconFor(p.name) : ''}<img src="${esc(p.photo)}" alt="" onerror="this.remove()"></div>`;
    }
    return `<div class="avatar" style="color:${inkFor(p)}">${iconFor(p.name)}</div>`;
  }
  function fmtDate(t) {
    return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Boîtes de dialogue (remplacent prompt/confirm) ----------
  function dialog({ title, message = '', input = null, buttons }) {
    return new Promise((resolve) => {
      const root = $('#dialog-root');
      root.innerHTML = `<div class="dlg-back"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
        <h2 id="dlg-t">${esc(title)}</h2>
        ${message ? `<p>${esc(message)}</p>` : ''}
        ${input ? `<input class="input" id="dlg-in" value="${esc(input.value || '')}" placeholder="${esc(input.placeholder || '')}" autocomplete="off">` : ''}
        <div class="dlg-btns">${buttons.map((b, i) => `<button class="dlg-btn ${b.style || ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>
      </div></div>`;
      const inp = $('#dlg-in');
      if (inp) { inp.focus(); inp.select(); }
      const done = (i) => {
        const text = inp ? inp.value.trim() : '';
        root.innerHTML = '';
        resolve({ value: i == null ? null : buttons[i].value, text });
      };
      root.querySelectorAll('.dlg-btn').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); done(+b.dataset.i); }));
      root.querySelector('.dlg-back').addEventListener('click', (e) => { if (e.target.classList.contains('dlg-back')) done(null); });
      if (inp) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const k = buttons.findIndex((b) => b.value === 'ok'); done(k >= 0 ? k : null); } });
    });
  }
  async function askConfirm(title, message, okLabel) {
    const r = await dialog({ title, message, buttons: [{ label: 'Annuler', value: null, style: 'light' }, { label: okLabel, value: 'ok', style: 'danger' }] });
    return r.value === 'ok';
  }

  // ---------- Actions métier ----------
  function setLevel(p, level) {
    p.level = level;
    p.inList = level <= 1;
    save();
  }
  function markBought(p) {
    p.level = 3;
    p.inList = false;
    p.boughtAt = Date.now();
    db.history.unshift({ id: uid(), productId: p.id, name: p.name, at: p.boughtAt, price: p.price || '' });
    db.history = db.history.slice(0, 200);
    save();
  }
  function undoBought(p) {
    p.inList = true;
    p.level = 0;
    p.boughtAt = 0;
    const i = db.history.findIndex((h) => h.productId === p.id);
    if (i >= 0) db.history.splice(i, 1);
    save();
  }

  async function shareList() {
    const items = toOrder();
    if (!items.length) { toast('Rien à commander pour le moment'); return; }
    const lines = items.map((p) => `• ${p.name}${p.where ? ' — ' + p.where : ''}${p.link ? ' (' + p.link + ')' : ''}`);
    const text = `À commander :\n${lines.join('\n')}`;
    if (navigator.share) {
      try { await navigator.share({ text }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('Liste copiée : colle-la dans WhatsApp ou SMS');
    } catch (e) {
      await dialog({ title: 'Ta liste', message: text, buttons: [{ label: 'OK', value: 'ok' }] });
    }
  }

  // ---------- Photos ----------
  let photoTarget = null; // {draft} ou {productId}
  function pickPhoto(target) {
    photoTarget = target;
    const inp = $('#photo-input');
    inp.value = '';
    inp.click();
  }
  function resizeImage(file, max = 420) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * r);
        c.height = Math.round(img.height * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = url;
    });
  }
  $('#photo-input').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f || !photoTarget) return;
    try {
      const data = await resizeImage(f);
      if (photoTarget.productId) {
        const p = product(photoTarget.productId);
        if (p) { p.photo = data; save(); }
      } else if (photoTarget.draft) {
        photoTarget.draft.photo = data;
      }
      render();
    } catch (err) { toast('Photo illisible'); }
  });

  // ---------- Sauvegarde / restauration ----------
  function exportData() {
    const blob = new Blob([JSON.stringify(db)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `stock-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  // Recherche : met à jour la liste sans fermer le clavier.
  document.addEventListener('input', (e) => {
    if (e.target.id !== 'search') return;
    ui.q = e.target.value;
    const tmp = document.createElement('div');
    tmp.innerHTML = viewStock();
    const oldAlert = $('#app .alert'), newAlert = $('.alert', tmp);
    if (oldAlert) oldAlert.remove();
    if (newAlert) $('#app .search').after(newAlert);
    $('#app .boxes').replaceWith($('.boxes', tmp));
  });

  $('#import-input').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!d || !Array.isArray(d.products) || !Array.isArray(d.stocks)) throw new Error('format');
      d.history = d.history || [];
      db.stocks = d.stocks;
      db.products = d.products;
      db.history = d.history;
      save();
      ui.sheets = [];
      ui.filter = 'all';
      render();
      toast('Sauvegarde restaurée');
    } catch (err) { toast('Fichier non reconnu'); }
  });

  // ---------- Écrans ----------
  function rowProduct(p) {
    const low = isLow(p);
    return `<button class="row" data-action="open" data-id="${p.id}">
      ${avatar(p)}
      <span class="text"><span class="name">${esc(p.name)}</span><span class="meta">${esc([stockName(p.stockId), p.cat].filter(Boolean).join(' · '))}</span></span>
      ${low ? '<span class="bang" aria-label="Stock bas">!</span>' : ''}
      <span class="pill-val${low ? ' low' : ''}">${LEVEL_PCT[p.level]}</span>
    </button>`;
  }

  function viewWelcome() {
    return `<section class="screen">
      <div class="title-block" style="padding-top:40px"><h1>Bienvenue 👋</h1>
        <span class="subtitle">Ton appli pour suivre tes produits : Horace, rasage, salle de bain… et savoir quoi racheter.</span></div>
      <div class="menu" style="padding-top:28px">
        <button class="info-row" data-action="horace"><span class="k" style="color:var(--ink);font-weight:600">Ajouter mes produits Horace</span><span class="v">11 produits</span></button>
        <button class="info-row" data-action="examples"><span class="k" style="color:var(--ink);font-weight:600">Commencer avec des exemples</span><span class="v">Horace, rasage…</span></button>
        <button class="info-row" data-action="new-stock"><span class="k" style="color:var(--ink);font-weight:600">Partir de zéro</span><span class="v">Créer un stock</span></button>
      </div>
    </section>`;
  }

  // Blocs par stock qui s'ouvrent / se ferment (mémorisé sur le téléphone).
  const OPEN_KEY = 'stock-ui-open';
  let openStocks = new Set((() => { try { return JSON.parse(localStorage.getItem(OPEN_KEY)) || []; } catch (e) { return []; } })());
  function setOpen(id, on) {
    if (on) openStocks.add(id); else openStocks.delete(id);
    try { localStorage.setItem(OPEN_KEY, JSON.stringify([...openStocks])); } catch (e) {}
  }

  function ring(p) {
    const c = 2 * Math.PI * 13, v = [0.04, 0.25, 0.5, 1][p.level];
    return `<svg class="ring${isLow(p) ? ' low' : p.level === 3 ? ' full' : ''}" viewBox="0 0 32 32" aria-label="${LEVEL_PCT[p.level]}"><circle cx="16" cy="16" r="13" class="bg"/><circle cx="16" cy="16" r="13" class="fg" stroke-dasharray="${(c * v).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 16 16)"/></svg>`;
  }

  function itemRow(p, showStock) {
    const low = isLow(p);
    const sub = low ? `<span class="warn">${p.level === 0 ? 'Vide' : 'Bientôt vide'} · à racheter</span>` : esc([showStock ? stockName(p.stockId) : '', p.cat, LEVEL_PCT[p.level]].filter(Boolean).join(' · '));
    return `<button class="it" data-action="open" data-id="${p.id}">
      ${avatar(p)}
      <span class="text"><span class="name">${esc(p.name)}</span><span class="meta">${sub}</span></span>
      ${ring(p)}
    </button>`;
  }

  function viewStock() {
    const n = toOrder().length;
    const q = (ui.q || '').trim().toLowerCase();
    const sortP = (a, b) => a.level - b.level || a.name.localeCompare(b.name, 'fr');
    let body;
    if (q) {
      const found = db.products.filter((p) => (p.name + ' ' + (p.cat || '')).toLowerCase().includes(q)).sort(sortP);
      body = found.length
        ? `<div class="group">${found.map((p) => itemRow(p, true)).join('')}</div>`
        : `<div class="empty"><strong>Aucun résultat</strong><span>Aucun produit ne contient « ${esc(ui.q)} ».</span></div>`;
    } else {
      const groups = db.stocks.map((s) => ({ s, items: db.products.filter((p) => p.stockId === s.id) }));
      const orphans = db.products.filter((p) => !db.stocks.some((s) => s.id === p.stockId));
      if (orphans.length) groups.push({ s: { id: '_none', name: 'Sans stock' }, items: orphans });
      body = groups.map(({ s, items }) => {
        const open = openStocks.has(s.id);
        const lowN = items.filter(isLow).length;
        const thumbs = items.filter((p) => p.photo).slice(0, 4);
        const summary = `${items.length} produit${items.length > 1 ? 's' : ''}${lowN ? ` · <span class="warn">${lowN} à racheter</span>` : ''}`;
        return `<div class="box${open ? ' open' : ''}">
          <button class="box-head" data-action="toggle-stock" data-id="${s.id}" aria-expanded="${open}">
            <span class="text"><span class="box-name">${esc(s.name)}</span><span class="meta">${summary}</span></span>
            ${!open && thumbs.length ? `<span class="thumbs">${thumbs.map((p) => `<img src="${esc(p.photo)}" alt="" onerror="this.remove()">`).join('')}</span>` : ''}
            <span class="chev">${I.chev}</span>
          </button>
          ${open ? `<div class="box-body">${items.sort(sortP).map((p) => itemRow(p, false)).join('')}
            ${s.id !== '_none' ? `<button class="it add-here" data-action="add-in" data-id="${s.id}"><span class="plus">${I.plus}</span><span class="text"><span class="name">Ajouter un produit</span></span></button>` : ''}</div>` : ''}
        </div>`;
      }).join('') + `<button class="new-stock" data-action="new-stock">${I.plus}Nouveau stock</button>`;
    }

    return `<section class="screen grouped">
      <div class="topbar">
        <span></span>
        <div class="group-btns">
          <button class="icon-btn" data-action="history" aria-label="Historique">${I.clock}</button>
          <button class="icon-btn" data-action="scan" aria-label="Scanner un code-barres">${I.scan}</button>
          <button class="icon-btn badge-dot" data-action="go-commande" aria-label="À commander"${n ? ` data-count="${n}"` : ''}>${I.cart}</button>
          <button class="icon-btn" data-action="menu" aria-label="Plus d'options">${I.more}</button>
        </div>
      </div>
      <div class="title-block"><h1 class="big">Mon stock</h1></div>
      <div class="search"><input id="search" type="search" placeholder="Rechercher un produit" value="${esc(ui.q || '')}" autocomplete="off" enterkeyhint="search"></div>
      ${n && !q ? `<button class="alert" data-action="go-commande"><span><b>${n} produit${n > 1 ? 's' : ''} à racheter</b><small>${esc(toOrder().slice(0, 3).map((p) => p.name).join(', '))}</small></span><span class="go">Voir</span></button>` : ''}
      <div class="boxes">${body}</div>
    </section>
    <div class="bottom grouped"><button class="fab" data-action="add" aria-label="Ajouter un produit">${I.plus}</button></div>`;
  }

  function viewCommande() {
    const items = toOrder().sort((a, b) => a.level - b.level);
    const recent = db.products
      .filter((p) => !p.inList && p.boughtAt && Date.now() - p.boughtAt < 14 * 864e5)
      .sort((a, b) => b.boughtAt - a.boughtAt)
      .slice(0, 6);
    const sub = items.length
      ? `${items.length} produit${items.length > 1 ? 's' : ''} · coche quand c'est acheté`
      : 'Rien à racheter pour le moment';

    const rows = items.map((p) => `<div class="it">
      <button class="check" data-action="bought" data-id="${p.id}" aria-label="Marquer ${esc(p.name)} comme acheté"></button>
      <button class="it-open" data-action="open" data-id="${p.id}">
        ${avatar(p)}
        <span class="text"><span class="name">${esc(p.name)}</span><span class="meta">${esc([...new Set([stockName(p.stockId), p.where, p.price ? p.price + ' €' : ''])].filter(Boolean).join(' · '))}</span></span>
      </button>
    </div>`).join('');

    const recentRows = recent.map((p) => `<div class="it done">
      <button class="check done" data-action="unbought" data-id="${p.id}" aria-label="Annuler l'achat de ${esc(p.name)}">${I.check}</button>
      <button class="it-open" data-action="open" data-id="${p.id}">
        ${avatar(p)}
        <span class="text"><span class="name">${esc(p.name)}</span><span class="meta">Acheté le ${fmtDate(p.boughtAt)}</span></span>
      </button>
    </div>`).join('');

    return `<section class="screen grouped">
      <div class="topbar">
        <button class="icon-btn" data-action="go-stock" aria-label="Retour au stock">${I.back}</button>
        <button class="icon-btn" data-action="share" aria-label="Partager la liste">${I.share}</button>
      </div>
      <div class="title-block"><h1 class="big">À racheter</h1><span class="subtitle">${sub}</span></div>
      <div class="boxes">
      ${items.length ? `<div class="group">${rows}</div>` : `
        <div class="empty"><strong>Tout est en stock 👌</strong><span>Quand un produit passe à « Bas » ou « Vide », il arrive ici tout seul.</span></div>`}
      ${recent.length ? `<div class="sec-label">Acheté récemment</div><div class="group">${recentRows}</div>` : ''}
      </div>
    </section>
    <div class="bottom grouped"><button class="cta" data-action="share"${items.length ? '' : ' disabled'}>${I.share}Envoyer la liste</button></div>`;
  }

  // ---------- Panneaux ----------
  function sheetProduct(p) {
    const low = isLow(p);
    const hint = low
      ? (p.inList ? 'Ajouté automatiquement à la liste « À commander »' : 'Stock bas, mais retiré de la liste')
      : (p.inList ? 'Ajouté à la liste « À commander »' : 'Tout va bien, pas besoin de racheter');
    const link = p.link ? (/^https?:\/\//i.test(p.link) ? p.link : 'https://' + p.link) : '';
    return `<section class="screen">
      <div class="topbar">
        <button class="icon-btn" data-action="edit" data-id="${p.id}" aria-label="Modifier">${I.edit}</button>
        <button class="icon-btn" data-action="close" aria-label="Fermer">${I.close}</button>
      </div>
      <div class="title-block"><h1>${esc(p.name)}</h1><span class="subtitle">${esc([stockName(p.stockId), p.cat].filter(Boolean).join(' · '))}</span></div>
      <button class="hero" data-action="photo-product" data-id="${p.id}" aria-label="Prendre une photo du produit">
        ${avatar(p, true)}
        <span class="hint-cam">${I.camera}${p.photo ? 'Changer' : 'Photo'}</span>
      </button>
      <div class="block">
        <span class="block-title">Il m'en reste…</span>
        <div class="levels">${LEVELS.map((l, i) => `<button class="level${p.level === i ? ' on' : ''}" data-action="level" data-id="${p.id}" data-level="${i}" aria-pressed="${p.level === i}">${l}</button>`).join('')}</div>
        <span class="level-hint ${p.inList ? 'low' : 'good'}">${hint}</span>
      </div>
      <div class="info">
        ${link ? `<a class="info-row" href="${esc(link)}" target="_blank" rel="noopener"><span class="k">Où acheter</span><span class="v">${esc(p.where || 'Ouvrir le lien')} ↗</span></a>`
               : `<div class="info-row"><span class="k">Où acheter</span><span class="v">${esc(p.where || '—')}</span></div>`}
        <div class="info-row"><span class="k">Dernier prix</span><span class="v">${p.price ? esc(p.price) + ' €' : '—'}</span></div>
        <div class="info-row"><span class="k">Dernier achat</span><span class="v">${p.boughtAt ? fmtDate(p.boughtAt) : '—'}</span></div>
        <div class="info-row"><span class="k">Code-barres</span><span class="v">${p.barcode ? esc(p.barcode) : 'Bientôt (scan)'}</span></div>
      </div>
    </section>
    <div class="bottom">
      <button class="cta${p.inList ? ' light' : ''}" data-action="toggle-list" data-id="${p.id}">${p.inList ? 'Retirer de la liste' : 'Ajouter à la liste'}</button>
    </div>`;
  }

  let draft = null;
  function sheetForm(id) {
    const editing = id ? product(id) : null;
    if (!draft || draft._for !== (id || 'new')) {
      const firstStock = ui.filter !== 'all' ? ui.filter : (db.stocks[0] || {}).id || '';
      draft = editing
        ? { ...editing, _for: id }
        : { _for: 'new', name: '', stockId: firstStock, where: '', link: '', price: '', level: 3, photo: '' };
    }
    const d = draft;
    const fake = { name: d.name || 'x', stockId: d.stockId, photo: d.photo };
    return `<section class="screen">
      <div class="topbar">
        <span></span>
        <button class="icon-btn" data-action="close" aria-label="Annuler">${I.close}</button>
      </div>
      <div class="title-block"><h1>${editing ? 'Modifier' : 'Nouveau produit'}</h1></div>
      <button class="hero" data-action="photo-draft" aria-label="Prendre une photo">
        ${avatar(fake, true)}
        <span class="hint-cam">${I.camera}${d.photo ? 'Changer' : 'Photo'}</span>
      </button>
      <form class="form" id="product-form" autocomplete="off" style="padding-top:22px">
        <div class="field"><label for="f-name">Nom</label>
          <input class="input" id="f-name" name="name" value="${esc(d.name)}" placeholder="Ex. Gel douche" required></div>
        <div class="field"><label>Stock</label>
          <div class="chips in-form">${db.stocks.map((s) => `<button type="button" class="chip${d.stockId === s.id ? ' on' : ''}" data-action="draft-stock" data-id="${s.id}">${esc(s.name)}</button>`).join('')}
            <button type="button" class="chip add" data-action="new-stock" aria-label="Nouveau stock">+</button></div></div>
        <div class="field"><label>Il m'en reste…</label>
          <div class="levels">${LEVELS.map((l, i) => `<button type="button" class="level${d.level === i ? ' on' : ''}" data-action="draft-level" data-level="${i}">${l}</button>`).join('')}</div></div>
        <div class="field"><label for="f-cat">Catégorie (facultatif)</label>
          <input class="input" id="f-cat" name="cat" value="${esc(d.cat || '')}" placeholder="Ex. Visage, Cheveux…"></div>
        <div class="field"><label for="f-where">Où acheter</label>
          <input class="input" id="f-where" name="where" value="${esc(d.where)}" placeholder="Ex. Site Horace, Carrefour…"></div>
        <div class="field"><label for="f-link">Lien (facultatif)</label>
          <input class="input" id="f-link" name="link" value="${esc(d.link)}" placeholder="horace.co/…" inputmode="url" autocapitalize="off"></div>
        <div class="field"><label for="f-price">Prix en € (facultatif)</label>
          <input class="input" id="f-price" name="price" value="${esc(d.price)}" placeholder="Ex. 12,90" inputmode="decimal"></div>
        ${editing ? `<button type="button" class="info-row danger" data-action="delete" data-id="${editing.id}" style="margin-top:6px"><span class="k">Supprimer ce produit</span></button>` : ''}
      </form>
    </section>
    <div class="bottom"><button class="cta" data-action="save-product">${editing ? 'Enregistrer' : 'Ajouter'}</button></div>`;
  }

  function sheetMenu() {
    return `<section class="screen">
      <div class="topbar"><span></span><button class="icon-btn" data-action="close" aria-label="Fermer">${I.close}</button></div>
      <div class="title-block"><h1>Options</h1></div>
      <div class="menu">
        <button class="info-row" data-action="horace"><span class="k" style="color:var(--ink);font-weight:500">Ajouter mes produits Horace</span><span class="v">Cheveux, visage</span></button>
        <button class="info-row" data-action="stocks"><span class="k" style="color:var(--ink);font-weight:500">Gérer mes stocks</span><span class="v">${db.stocks.length}</span></button>
        <button class="info-row" data-action="export"><span class="k" style="color:var(--ink);font-weight:500">Sauvegarder mes données</span><span class="v">Fichier</span></button>
        <button class="info-row" data-action="import"><span class="k" style="color:var(--ink);font-weight:500">Restaurer une sauvegarde</span><span class="v">Fichier</span></button>
        <button class="info-row" data-action="update"><span class="k" style="color:var(--ink);font-weight:500">Mettre à jour l'appli</span><span class="v">Version ${APP_VERSION}</span></button>
        <button class="info-row danger" data-action="reset"><span class="k">Tout effacer</span></button>
      </div>
      <p class="subtitle" style="padding:18px 22px;line-height:1.45">Tes données restent sur ce téléphone. Pense à faire une sauvegarde de temps en temps.</p>
    </section>`;
  }

  function sheetStocks() {
    return `<section class="screen">
      <div class="topbar"><button class="icon-btn" data-action="close" aria-label="Retour">${I.back}</button><span></span></div>
      <div class="title-block"><h1>Mes stocks</h1><span class="subtitle">Touche un stock pour le renommer ou le supprimer</span></div>
      <div class="menu">
        ${db.stocks.map((s) => {
          const n = db.products.filter((p) => p.stockId === s.id).length;
          return `<button class="info-row" data-action="stock-edit" data-id="${s.id}"><span class="k" style="color:var(--ink);font-weight:500">${esc(s.name)}</span><span class="v">${n} produit${n > 1 ? 's' : ''}</span></button>`;
        }).join('')}
      </div>
    </section>
    <div class="bottom"><button class="cta" data-action="new-stock">${I.plus}Nouveau stock</button></div>`;
  }

  function sheetHistory() {
    const h = db.history;
    return `<section class="screen">
      <div class="topbar"><span></span><button class="icon-btn" data-action="close" aria-label="Fermer">${I.close}</button></div>
      <div class="title-block"><h1>Historique</h1><span class="subtitle">${h.length ? 'Tes derniers achats' : 'Aucun achat enregistré pour l\'instant'}</span></div>
      <div class="menu">
        ${h.slice(0, 60).map((e) => `<div class="info-row"><span class="k" style="color:var(--ink);font-weight:500">${esc(e.name)}</span><span class="v" style="color:var(--muted);font-weight:400">${fmtDate(e.at)}${e.price ? ' · ' + esc(e.price) + ' €' : ''}</span></div>`).join('')}
      </div>
    </section>`;
  }

  // ---------- Rendu ----------
  function render() {
    const app = $('#app');
    const welcome = !db.products.length && !db.stocks.length && !ui.sheets.length;
    document.body.classList.toggle('gray', !welcome);
    const tc = document.querySelector('meta[name=theme-color]');
    if (tc) tc.content = welcome ? '#FFFFFF' : '#F2F2F7';
    if (welcome) { app.innerHTML = viewWelcome(); return; }
    const focused = document.activeElement && document.activeElement.id === 'search';
    app.innerHTML = ui.view === 'stock' ? viewStock() : viewCommande();
    if (focused && $('#search')) $('#search').focus();
    const root = $('#sheet-root');
    const top = ui.sheets[ui.sheets.length - 1];
    const prevScroll = root.firstElementChild ? root.firstElementChild.scrollTop : 0;
    const prevKey = root.dataset.key || '';
    if (!top) { root.innerHTML = ''; root.dataset.key = ''; document.body.style.overflow = ''; return; }
    let html = '';
    if (top.type === 'product') {
      const p = product(top.id);
      if (!p) { ui.sheets.pop(); return render(); }
      html = sheetProduct(p);
    } else if (top.type === 'form') html = sheetForm(top.id);
    else if (top.type === 'menu') html = sheetMenu();
    else if (top.type === 'stocks') html = sheetStocks();
    else if (top.type === 'history') html = sheetHistory();
    const key = top.type + ':' + (top.id || '');
    root.innerHTML = `<div class="sheet"${key === prevKey ? ' style="animation:none"' : ''}>${html}</div>`;
    root.dataset.key = key;
    if (key === prevKey) root.firstElementChild.scrollTop = prevScroll;
    document.body.style.overflow = 'hidden';
  }

  function openSheet(type, id) { ui.sheets.push({ type, id }); render(); }
  function closeSheet() {
    const top = ui.sheets.pop();
    if (top && top.type === 'form') draft = null;
    render();
  }

  function readDraftInputs() {
    const f = $('#product-form');
    if (!f || !draft) return;
    draft.name = f.name.value.trim();
    draft.where = f.where.value.trim();
    draft.cat = f.cat.value.trim();
    draft.link = f.link.value.trim();
    draft.price = f.price.value.trim().replace('.', ',');
  }

  async function createStock(afterCreate) {
    const r = await dialog({
      title: 'Nouveau stock', input: { placeholder: 'Ex. Courses, Voyage…' },
      buttons: [{ label: 'Annuler', value: null, style: 'light' }, { label: 'Créer', value: 'ok' }]
    });
    const name = r.value === 'ok' ? r.text : '';
    if (!name) return;
    const s = { id: uid(), name };
    db.stocks.push(s);
    save();
    if (afterCreate) afterCreate(s);
    render();
  }

  // ---------- Clics ----------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    const id = el.dataset.id;
    const p = id ? product(id) : null;

    switch (a) {
      case 'filter': ui.filter = id; render(); break;
      case 'toggle-stock': setOpen(id, !openStocks.has(id)); render(); break;
      case 'add-in': draft = null; ui.filter = id; openSheet('form', null); ui.filter = 'all'; break;
      case 'go-commande': ui.view = 'commande'; render(); window.scrollTo(0, 0); break;
      case 'go-stock': ui.view = 'stock'; render(); window.scrollTo(0, 0); break;
      case 'open': openSheet('product', id); break;
      case 'close': closeSheet(); break;
      case 'add': draft = null; openSheet('form', null); break;
      case 'edit': draft = null; openSheet('form', id); break;
      case 'level': if (p) { setLevel(p, +el.dataset.level); render(); } break;
      case 'toggle-list': if (p) { p.inList = !p.inList; save(); render(); toast(p.inList ? 'Ajouté à la liste' : 'Retiré de la liste'); } break;
      case 'bought': if (p) { markBought(p); render(); toast(`${p.name} : acheté ✓`); } break;
      case 'unbought': if (p) { undoBought(p); render(); } break;
      case 'share': shareList(); break;
      case 'scan': toast('Le scan de code-barres arrive dans la prochaine version'); break;
      case 'history': openSheet('history'); break;
      case 'menu': openSheet('menu'); break;
      case 'stocks': openSheet('stocks'); break;
      case 'photo-product': pickPhoto({ productId: id }); break;
      case 'photo-draft': readDraftInputs(); pickPhoto({ draft }); break;
      case 'draft-stock': readDraftInputs(); draft.stockId = id; render(); break;
      case 'draft-level': readDraftInputs(); draft.level = +el.dataset.level; render(); break;
      case 'new-stock':
        if (draft) readDraftInputs();
        createStock((s) => { if (draft && ui.sheets.some((x) => x.type === 'form')) draft.stockId = s.id; });
        break;
      case 'stock-edit': (async () => {
        const s = db.stocks.find((x) => x.id === id);
        if (!s) return;
        const n = db.products.filter((x) => x.stockId === id).length;
        const r = await dialog({
          title: 'Modifier le stock', input: { value: s.name },
          buttons: [{ label: 'Supprimer', value: 'del', style: 'danger-text' }, { label: 'Annuler', value: null, style: 'light' }, { label: 'OK', value: 'ok' }]
        });
        if (r.value === 'ok' && r.text) { s.name = r.text; save(); render(); return; }
        if (r.value !== 'del') return;
        const msg = n ? `Ses ${n} produit${n > 1 ? 's' : ''} seront aussi supprimés.` : '';
        if (await askConfirm(`Supprimer « ${s.name} » ?`, msg, 'Supprimer')) {
          db.stocks = db.stocks.filter((x) => x.id !== id);
          db.products = db.products.filter((x) => x.stockId !== id);
          if (ui.filter === id) ui.filter = 'all';
          save(); render();
        }
      })(); break;
      case 'save-product': {
        readDraftInputs();
        if (!draft.name) { toast('Donne un nom au produit'); $('#f-name') && $('#f-name').focus(); break; }
        if (!draft.stockId) {
          if (!db.stocks.length) { toast('Crée d\'abord un stock'); break; }
          draft.stockId = db.stocks[0].id;
        }
        const { _for, ...data } = draft;
        if (_for === 'new') {
          db.products.push({ id: uid(), barcode: '', createdAt: Date.now(), boughtAt: 0, ...data, inList: data.level <= 1 });
          toast('Produit ajouté');
        } else {
          const cur = product(_for);
          if (cur) {
            const levelChanged = cur.level !== data.level;
            Object.assign(cur, data);
            if (levelChanged) cur.inList = cur.level <= 1;
          }
          toast('Enregistré');
        }
        save();
        draft = null;
        ui.sheets.pop();
        render();
        break;
      }
      case 'delete': (async () => {
        if (p && await askConfirm(`Supprimer « ${p.name} » ?`, '', 'Supprimer')) {
          db.products = db.products.filter((x) => x.id !== id);
          save();
          draft = null;
          ui.sheets = ui.sheets.filter((s) => s.id !== id);
          render();
          toast('Produit supprimé');
        }
      })(); break;
      case 'export': exportData(); break;
      case 'examples': loadExamples(); break;
      case 'horace': addHorace(); break;
      case 'update': (async () => {
        // Vide le cache de l'appli et recharge la dernière version (les données ne sont pas touchées).
        toast('Mise à jour…');
        try {
          if ('serviceWorker' in navigator) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
          if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
        } catch (e) {}
        location.replace(location.pathname + '?u=' + Date.now());
      })(); break;
      case 'import': $('#import-input').value = ''; $('#import-input').click(); break;
      case 'reset': (async () => {
        if (await askConfirm('Tout effacer ?', 'Tes produits, stocks et historique seront supprimés.', 'Tout effacer')) {
          db.stocks = [];
          db.products = [];
          db.history = [];
          save(); ui.sheets = []; ui.filter = 'all'; render();
        }
      })(); break;
    }
  });

  document.addEventListener('submit', (e) => { e.preventDefault(); });

  save();
  render();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
