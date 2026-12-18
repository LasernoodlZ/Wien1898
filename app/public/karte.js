'use strict';
// Spielerfenster mit zwei Ansichten:
// – Karte: die freigegebene Karte mit den sichtbaren Markierungen (GET /api/spieler/karte/:abenteuer;
//   nur Bild, Symbolgröße, Namen, Symbole und Positionen)
// – Fundstücke: das Gruppeninventar (GET /api/spieler/fundstuecke/:abenteuer; nur freigegebene Gegenstände
//   mit öffentlichem Namen, Bild, Beschreibung und freigegebenen Abschnitten)
// – Titel: Titelbild mit öffentlichem Titel, Untertitel und Datum (GET /api/spieler/anzeige/:abenteuer)
// Die Spielleitung kann die Ansicht ausdrücklich wechseln (state.anzeige); sonst bleibt, was die Spieler gewählt haben.
// Keine Inhalte des Abenteuers darüber hinaus. Lässt sich auf einen zweiten Bildschirm (iPad) ziehen und ins Vollbild schalten.
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const params = new URLSearchParams(location.search);
  const adv = params.get('a') || '';
  const stage = $('#stage'), empty = $('#empty');
  let data = null, img = null, imgName = null, seen = null, timer = null;

  const size = { get() { return +(localStorage.getItem('sl.karte.mk') || 4); }, set(v) { localStorage.setItem('sl.karte.mk', String(v)); } };
  document.documentElement.style.setProperty('--mk', size.get());

  // ---------- Ansicht ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } }
  };
  const VIEWS = ['karte', 'fund', 'titel'];
  let view = VIEWS.includes(store.get('sl.karte.view', 'karte')) ? store.get('sl.karte.view', 'karte') : 'karte';
  function setView(v) {
    // Das Titelbild gibt es nur mit öffentlichem Titel vom Server
    if (v === 'titel' && !titleData) v = 'karte';
    view = v;
    store.set('sl.karte.view', v);
    for (const x of VIEWS) document.body.classList.toggle('v-' + x, v === x);
    for (const b of document.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.view === v);
    $('#fund').hidden = v !== 'fund';
    $('#titel').hidden = v !== 'titel';
    if (v === 'fund') renderItems(true);
    else if (v === 'titel') renderTitle();
    else document.title = (data && data.karte ? data.karte.titel : 'Karte') + ' – Karte';
    wake();
  }

  // ---------- Titel und Präsentation durch die Spielleitung ----------
  // Nur ein ausdrücklicher Wechsel (neuer Zähler n) ändert die Ansicht; Live-Aktualisierungen sonst nicht.
  const showKey = 'sl.show.n.' + adv;
  let titleData = null;
  function renderTitle() {
    if (!titleData) return;
    $('#tt-t').textContent = titleData.titel || '';
    $('#tt-u').textContent = titleData.untertitel || '';
    $('#tt-d').textContent = titleData.datum || '';
    document.title = titleData.titel || 'Titel';
  }
  async function loadShow() {
    let r;
    try {
      const res = await fetch(`/api/spieler/anzeige/${encodeURIComponent(adv)}`, { cache: 'no-store' });
      if (res.status === 401) { location.href = '/login.html'; return; }
      r = await res.json();
      if (!res.ok) throw new Error(r.error || res.status);
    } catch { return; }
    if (r.titel) { titleData = r.titel; if (view === 'titel') renderTitle(); }
    const last = store.get(showKey, null);
    if (r.modus && r.n !== last) {
      store.set(showKey, r.n);
      if (r.modus === 'titel') setView('titel');
      else if (r.modus === 'karte') setView('karte');
      else {
        const it = r.modus === 'fundstueck' && items && items.find(x => x.id === r.fundstueck);
        openId = it ? it.id : null;
        store.set(openKey, openId);
        setView('fund');
      }
    } else if (view === 'titel' && !r.titel) setView('karte'); // Titel inzwischen nicht mehr gezeigt
  }

  // ---------- Fundstücke ----------
  const FS = FUNDSTUECKE;
  const fundEl = $('#fund'), fundInner = $('#fund-inner');
  const seenKey = 'sl.fund.seen.' + adv, openKey = 'sl.fund.open.' + adv;
  let items = null, itemsJson = '', seenSet = null, openId = store.get(openKey, null), fresh = new Set();
  const itemKeys = it => [it.id, ...it.abschnitte.map(a => a.id)];
  const isNew = it => itemKeys(it).some(k => !seenSet.has(k));
  function markSeen(it) { for (const k of itemKeys(it)) seenSet.add(k); store.set(seenKey, [...seenSet]); }

  async function loadItems() {
    let r;
    try {
      const res = await fetch(`/api/spieler/fundstuecke/${encodeURIComponent(adv)}`, { cache: 'no-store' });
      if (res.status === 401) { location.href = '/login.html'; return; }
      r = await res.json();
      if (!res.ok) throw new Error(r.error || res.status);
    } catch { return; } // Inventar bleibt, wie es war; die Karte meldet die fehlende Verbindung
    const json = JSON.stringify(r.fundstuecke || []);
    if (json === itemsJson) return; // unverändert: nichts neu zeichnen, Leseposition bleibt
    const before = items;
    items = r.fundstuecke || [];
    itemsJson = json;
    const stored = store.get(seenKey, null);
    if (!seenSet) {
      // Beim allerersten Öffnen gilt alles Vorhandene als bekannt
      seenSet = new Set(Array.isArray(stored) ? stored : items.flatMap(itemKeys));
      if (!Array.isArray(stored)) store.set(seenKey, [...seenSet]);
    }
    // Dezenter Hinweis auf Neues (ohne die Ansicht zu wechseln)
    if (before) {
      const old = new Map(before.map(it => [it.id, it]));
      const msgs = [];
      for (const it of items) {
        const o = old.get(it.id);
        if (!o) msgs.push(`Neues Fundstück: ${it.name}`);
        else {
          const added = it.abschnitte.filter(a => !o.abschnitte.some(x => x.id === a.id));
          for (const a of added) fresh.add(a.id);
          if (added.length && !(view === 'fund' && openId === it.id)) msgs.push(`Neu bei „${it.name}“${added[0].titel ? ': ' + added[0].titel : ''}`);
        }
      }
      if (msgs.length) note(msgs.join(' · '));
    }
    renderItems(false);
  }

  function renderItems(viewChanged) {
    if (!items) { fundInner.innerHTML = '<p class="fs-empty">Fundstücke werden geladen …</p>'; return; }
    const tabDot = items.some(isNew);
    const tab = document.querySelector('#tabs [data-view="fund"]');
    tab.innerHTML = 'Fundstücke' + (tabDot ? '<span class="dot" title="Neues"></span>' : '');
    if (view !== 'fund') return;
    const open = openId && items.find(it => it.id === openId);
    if (openId && !open) { openId = null; store.set(openKey, null); }
    const top = fundEl.scrollTop;
    if (open) {
      fundInner.innerHTML = FS.detailHtml(open, { fresh });
      markSeen(open);
      tab.innerHTML = 'Fundstücke' + (items.some(isNew) ? '<span class="dot" title="Neues"></span>' : '');
      document.title = open.name + ' – Fundstücke';
    } else {
      fundInner.innerHTML = `<h1>Fundstücke</h1>${items.length
        ? `<div class="fs-grid">${items.map(it => FS.tileHtml(it, { neu: isNew(it) })).join('')}</div>`
        : '<p class="fs-empty">Noch keine Fundstücke.</p>'}`;
      document.title = 'Fundstücke';
    }
    fresh = new Set();
    FS.fixImages(fundInner);
    // Bei einer Aktualisierung bleibt die Leseposition; beim Wechsel der Ansicht beginnt sie oben
    fundEl.scrollTop = viewChanged ? 0 : top;
  }
  function openItem(id) { openId = id; store.set(openKey, id); renderItems(true); }

  let noteTimer = null;
  function note(text) {
    const n = $('#note');
    n.textContent = text; n.hidden = false; n.style.opacity = 1;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { n.style.opacity = 0; setTimeout(() => { n.hidden = true; }, 450); }, 5000);
  }

  function showEmpty(text) { stage.hidden = true; empty.hidden = false; empty.textContent = text; $('#title').textContent = ''; }

  // Bühne so groß wie möglich, Seitenverhältnis des Bildes, mittig
  function fit() {
    if (!img || !img.naturalWidth) return;
    const r = img.naturalWidth / img.naturalHeight;
    const w = Math.min(innerWidth, innerHeight * r);
    stage.style.width = w + 'px';
    stage.style.height = (w / r) + 'px';
  }

  function drawMarkers() {
    for (const el of stage.querySelectorAll('.mk')) el.remove();
    const list = (data && data.karte && data.karte.marker) || [];
    const now = new Set(list.map(m => m.id));
    for (const m of list) {
      const el = document.createElement('div');
      el.className = 'mk' + (seen && !seen.has(m.id) ? ' neu' : '');
      el.style.left = (m.x * 100) + '%';
      el.style.top = (m.y * 100) + '%';
      // Name und Symbol gehören zusammen: beide oder keines (der Server liefert nur sichtbare Markierungen)
      const icon = m.bild ? `<img src="/api/medien/${encodeURIComponent(m.bild)}" alt="" draggable="false">` : KARTENSYMBOLE.svg(m.icon);
      el.innerHTML = `<div class="name">${esc(m.name)}</div><div class="pin${m.bild ? ' img' : ''}">${icon}</div>`;
      stage.appendChild(el);
    }
    seen = now;
  }

  async function load() {
    let r;
    try {
      const res = await fetch(`/api/spieler/karte/${encodeURIComponent(adv)}`, { cache: 'no-store' });
      if (res.status === 401) { location.href = '/login.html'; return; }
      r = await res.json();
      if (!res.ok) throw new Error(r.error || res.status);
    } catch (err) { showEmpty('Keine Verbindung zur Spielleitung.'); return; }
    const k = r.karte;
    if (!k || !k.bild) { data = r; showEmpty(k ? 'Diese Karte hat noch kein Bild.' : 'Noch keine Karte.'); return; }
    // Andere Karte: Markierungen nicht als „neu“ aufpoppen lassen
    if (!data || !data.karte || data.karte.id !== k.id) seen = null;
    data = r;
    if (view === 'karte') document.title = k.titel + ' – Karte';
    stage.style.setProperty('--sym', Number.isFinite(k.symbolgroesse) ? k.symbolgroesse : 4);
    $('#title').textContent = k.titel;
    if (imgName !== k.bild) {
      imgName = k.bild;
      img = new Image();
      img.alt = '';
      img.onload = () => { stage.innerHTML = ''; stage.appendChild(img); fit(); stage.hidden = false; empty.hidden = true; drawMarkers(); };
      img.onerror = () => showEmpty('Das Kartenbild fehlt.');
      img.src = '/api/medien/' + encodeURIComponent(k.bild);
    } else {
      stage.hidden = false; empty.hidden = true;
      drawMarkers();
    }
  }

  // Erst Karte und Fundstücke, dann die Präsentation (sie kann ein eben freigegebenes Fundstück öffnen)
  async function refresh() { await Promise.all([load(), loadItems()]); await loadShow(); }

  // Änderungen der Spielleitung live übernehmen (der Kanal meldet nur, dass sich etwas geändert hat)
  function listen() {
    const es = new EventSource('/api/events');
    es.onmessage = msg => {
      let d; try { d = JSON.parse(msg.data); } catch { return; }
      if (d.adv === adv || (d.removed && d.removed === adv)) { clearTimeout(timer); timer = setTimeout(refresh, 120); }
    };
    es.onopen = refresh;
  }

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  }
  function resize(d) {
    const v = Math.max(1.6, Math.min(9, Math.round((size.get() + d) * 10) / 10));
    size.set(v);
    document.documentElement.style.setProperty('--mk', v);
  }
  document.addEventListener('click', ev => {
    const tb = ev.target.closest('#tabs button');
    if (tb) { if (tb.dataset.view !== view) setView(tb.dataset.view); else if (view === 'fund' && openId) { openId = null; store.set(openKey, null); renderItems(true); } return; }
    const tile = ev.target.closest('.fs-tile'); if (tile) { openItem(tile.dataset.fid); return; }
    if (ev.target.closest('[data-fs-back]')) { openId = null; store.set(openKey, null); renderItems(true); return; }
    const b = ev.target.closest('#bar button'); if (!b) return;
    if (b.dataset.k === 'f') toggleFs(); else resize(b.dataset.k === '+' ? .4 : -.4);
  });
  // Doppelklick schaltet nur auf der Karte ins Vollbild – beim Lesen der Fundstücke nicht
  $('#wrap').addEventListener('dblclick', toggleFs);
  document.addEventListener('keydown', ev => {
    if (ev.key === 'f' || ev.key === 'F' || ev.key === 'F11') { ev.preventDefault(); toggleFs(); }
    else if (view === 'karte' && ev.key === '+') resize(.4);
    else if (view === 'karte' && ev.key === '-') resize(-.4);
    else if (view === 'fund' && ev.key === 'Escape' && openId) { openId = null; store.set(openKey, null); renderItems(true); }
    wake();
  });
  // Mauszeiger und Leiste verschwinden, wenn sich nichts bewegt
  let idle = null;
  const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 2500); };
  document.addEventListener('mousemove', wake);
  document.addEventListener('pointerdown', wake);
  document.addEventListener('touchstart', wake, { passive: true });
  addEventListener('resize', fit);
  addEventListener('storage', ev => { if (ev.key === 'sl.karte.mk') document.documentElement.style.setProperty('--mk', size.get()); });

  // Nach dem Neuladen: das Titelbild erscheint wieder, sobald der Server den Titel liefert
  const initial = view;
  setView(initial === 'titel' ? 'karte' : initial);
  if (!adv) showEmpty('Kein Abenteuer angegeben.');
  else { refresh().then(() => { if (initial === 'titel' && titleData && view === 'karte') setView('titel'); }); listen(); }
})();
