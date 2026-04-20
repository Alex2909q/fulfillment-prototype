/* app.js */
(function () {
  'use strict';

  const INVENTORY = [
    { code: 'ART-001', name: 'Футболка біла (M)',       stock: 120, price: 450.00  },
    { code: 'ART-002', name: 'Футболка чорна (L)',      stock: 85,  price: 470.00  },
    { code: 'ART-003', name: 'Джинси Classic Blue',     stock: 42,  price: 1250.00 },
    { code: 'ART-004', name: 'Кросівки Urban Air',      stock: 30,  price: 2800.00 },
    { code: 'ART-005', name: 'Рюкзак Travel Pro',       stock: 67,  price: 1100.00 },
    { code: 'ART-006', name: 'Шкарпетки (набір 5 шт)', stock: 200, price: 220.00  },
    { code: 'ART-007', name: 'Худі Oversized Grey',     stock: 55,  price: 980.00  },
    { code: 'ART-008', name: 'Кепка Logo Edition',      stock: 140, price: 350.00  },
    { code: 'ART-009', name: 'Куртка Windbreaker',      stock: 18,  price: 3200.00 },
    { code: 'ART-010', name: 'Термочашка Steel 500ml',  stock: 95,  price: 520.00  },
  ];

  // refs
  const overlay       = document.getElementById('overlay');
  const sidePanel     = document.getElementById('sidePanel');
  const btnOpen       = document.getElementById('btnOpenPanel');   // sidebar CTA
  const btnCreate     = document.getElementById('btnCreateOrder'); // top-right button
  const btnClose      = document.getElementById('btnClosePanel');
  const btnSubmit     = document.getElementById('btnSubmit');
  const btnAddArticle = document.getElementById('btnAddArticle');
  const toggleDocs    = document.getElementById('toggleDocs');
  const uploadArea    = document.getElementById('uploadArea');
  const dropzone      = document.getElementById('dropzone');
  const fileInput     = document.getElementById('fileInput');
  const fileList      = document.getElementById('fileList');
  const productRows   = document.getElementById('productRows');
  const inputTTN      = document.getElementById('inputTTN');
  const errorTTN      = document.getElementById('errorTTN');
  const labelTTN      = document.getElementById('labelTTN');
  const fieldTTN      = document.getElementById('fieldTTN');
  const sectionTTN    = document.getElementById('sectionTTN');
  const extraInfo     = document.getElementById('extraInfo');
  const orderNumber   = document.getElementById('orderNumber');
  const warehouse     = document.getElementById('warehouse');
  const confirmOverlay = document.getElementById('confirmOverlay');
  const confirmCancel  = document.getElementById('confirmCancel');
  const confirmOk      = document.getElementById('confirmOk');
  const toast          = document.getElementById('toast');
  const ordersBody     = document.getElementById('ordersBody');
  const ordersEmptyState  = document.getElementById('ordersEmptyState');
  const ordersTableWrap   = document.getElementById('ordersTableWrap');
  const tabOrders      = document.getElementById('tabOrders');
  const tabInventory   = document.getElementById('tabInventory');
  const contentOrders  = document.getElementById('contentOrders');
  const contentInventory = document.getElementById('contentInventory');

  let rowCounter = 1;
  let uploadedFiles = [];

  // ===== Panel =====
  function openPanel() {
    sidePanel.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function closePanel() {
    sidePanel.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
  function isDirty() {
    const fields = [inputTTN, extraInfo, orderNumber, warehouse];
    for (const f of fields) { if (f && f.value.trim()) return true; }
    // check article inputs
    for (const inp of productRows.querySelectorAll('.article-input')) {
      if (inp.value.trim()) return true;
    }
    return uploadedFiles.length > 0;
  }
  function tryClose() {
    if (isDirty()) confirmOverlay.classList.add('active');
    else closePanel();
  }

  // ===== SIDEBAR CTA → Next.js shipment form modal =====
  const shipmentModal   = document.getElementById('shipmentModal');
  const shipmentIframe  = document.getElementById('shipmentIframe');
  const shipmentBackdrop = document.getElementById('shipmentModalBackdrop');
  const SHIPMENT_URL    = 'https://np-business.vercel.app/shipments/new';

  function openShipmentModal() {
    // Lazy-load: set src only first time
    if (!shipmentIframe.src || shipmentIframe.src === 'about:blank') {
      shipmentIframe.src = SHIPMENT_URL;
    }
    // rAF ensures layout is done before class toggle so transition fires cleanly
    requestAnimationFrame(() => {
      shipmentModal.classList.add('open');
    });
    document.body.style.overflow = 'hidden';
  }
  function closeShipmentModal() {
    shipmentModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  btnOpen.addEventListener('click', openShipmentModal);
  shipmentBackdrop.addEventListener('click', closeShipmentModal);
  const btnModalBack = document.getElementById('btnModalBack');
  if(btnModalBack) btnModalBack.addEventListener('click', closeShipmentModal);

  // ESC closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && shipmentModal.classList.contains('open')) closeShipmentModal();
  });

  if (document.getElementById('btnCreateOrder')) {
    document.getElementById('btnCreateOrder').addEventListener('click', openPanel);
  }
  btnClose.addEventListener('click', tryClose);
  overlay.addEventListener('click', tryClose);
  confirmCancel.addEventListener('click', () => confirmOverlay.classList.remove('active'));
  confirmOk.addEventListener('click', () => {
    confirmOverlay.classList.remove('active');
    resetForm();
    closePanel();
  });

  // ===== Tabs =====
  tabOrders.addEventListener('click', () => {
    tabOrders.classList.add('tab-btn--active');
    tabInventory.classList.remove('tab-btn--active');
    contentOrders.style.display = '';
    contentInventory.style.display = 'none';
  });
  tabInventory.addEventListener('click', () => {
    tabInventory.classList.add('tab-btn--active');
    tabOrders.classList.remove('tab-btn--active');
    contentOrders.style.display = 'none';
    contentInventory.style.display = '';
  });
  const btnRefreshOrders = document.getElementById('btnRefreshOrders');
  if (btnRefreshOrders) btnRefreshOrders.addEventListener('click', () => { btnRefreshOrders.style.opacity='.4'; setTimeout(()=>{btnRefreshOrders.style.opacity='1';},900); });
  const btnRefresh = document.getElementById('btnRefresh');
  if (btnRefresh) btnRefresh.addEventListener('click', () => { btnRefresh.style.opacity='.4'; setTimeout(()=>{btnRefresh.style.opacity='1';},900); });

  // ===== Docs toggle =====
  toggleDocs.addEventListener('change', function () {
    uploadArea.style.display = this.checked ? 'block' : 'none';
  });

  // ===== File upload =====
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag'));
  dropzone.addEventListener('drop', e => {
    e.preventDefault(); dropzone.classList.remove('drag');
    addFiles(e.dataTransfer.files);
  });
  fileInput.addEventListener('change', () => { addFiles(fileInput.files); fileInput.value = ''; });

  function addFiles(files) {
    const ok = ['application/pdf','image/jpeg','image/png'];
    for (const f of files) {
      if (!ok.includes(f.type) || f.size > 10*1024*1024) continue;
      uploadedFiles.push(f);
      const d = document.createElement('div');
      d.className = 'file-it';
      d.innerHTML = `<span class="file-nm"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>${f.name}</span><button class="file-rm">✕</button>`;
      d.querySelector('.file-rm').addEventListener('click', () => {
        uploadedFiles = uploadedFiles.filter(x => x !== f);
        d.remove();
      });
      fileList.appendChild(d);
    }
  }

  // ===== Autocomplete =====
  function initAC(inp) {
    const wrap = inp.closest('.ac-wrap');
    const drop = wrap.querySelector('.ac-drop');
    let idx = -1;

    function show(items) {
      drop.innerHTML = '';
      if (!items.length) { drop.classList.remove('show'); return; }
      items.forEach(item => {
        const d = document.createElement('div');
        d.className = 'ac-row';
        d.innerHTML = `<div><span class="ac-cd">${item.code}</span><span class="ac-nm"> — ${item.name}</span></div><span class="ac-st">Залишок: ${item.stock} шт</span>`;
        d.addEventListener('mousedown', e => {
          e.preventDefault();
          pick(inp, item);
          drop.classList.remove('show');
        });
        drop.appendChild(d);
      });
      drop.classList.add('show');
      idx = -1;
    }

    function filt(q) {
      q = q.toLowerCase();
      return INVENTORY.filter(i => i.code.toLowerCase().includes(q) || i.name.toLowerCase().includes(q)).slice(0, 6);
    }

    inp.addEventListener('focus', () => show(inp.value.trim() ? filt(inp.value) : INVENTORY.slice(0, 6)));
    inp.addEventListener('input', () => show(filt(inp.value)));
    inp.addEventListener('blur', () => setTimeout(() => drop.classList.remove('show'), 160));
    inp.addEventListener('keydown', e => {
      const rows = drop.querySelectorAll('.ac-row');
      if (!rows.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(idx+1, rows.length-1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(idx-1, 0); }
      else if (e.key === 'Enter') { e.preventDefault(); if (idx >= 0) rows[idx].dispatchEvent(new Event('mousedown')); return; }
      else if (e.key === 'Escape') { drop.classList.remove('show'); return; }
      rows.forEach((r, i) => r.classList.toggle('on', i === idx));
    });
  }

  function pick(inp, item) {
    inp.value = item.code + ' — ' + item.name;
    inp.dataset.code = item.code;
    const row = inp.closest('.product-row');
    const q = row.querySelector('.qty-input');
    const p = row.querySelector('.price-input');
    if (q && !q.value) q.value = 1;
    if (p && !p.value) p.value = item.price.toFixed(2);
  }

  initAC(document.querySelector('.article-input'));

  // ===== Add product row =====
  btnAddArticle.addEventListener('click', () => {
    const row = document.createElement('div');
    row.className = 'product-row';
    row.dataset.row = rowCounter++;
    row.innerHTML = `
      <button class="btn-del-row" title="Видалити">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
      </button>
      <div class="sp-field">
        <label class="sp-label">Артикул</label>
        <div class="ac-wrap">
          <input type="text" class="sp-input article-input" placeholder="" autocomplete="off">
          <div class="ac-drop"></div>
        </div>
      </div>
      <div class="pr-bottom">
        <div class="sp-field sp-field--half">
          <label class="sp-label">Кількість товару</label>
          <div class="suf-wrap">
            <input type="number" class="sp-input qty-input" min="1" placeholder="">
            <span class="suf-txt">шт</span>
          </div>
        </div>
        <div class="sp-field sp-field--half">
          <label class="sp-label">Ціна товару</label>
          <div class="suf-wrap">
            <input type="number" class="sp-input price-input" min="0" step="0.01" placeholder="">
            <span class="suf-txt">грн</span>
          </div>
        </div>
      </div>`;
    row.querySelector('.btn-del-row').addEventListener('click', () => {
      row.style.opacity = '0';
      row.style.transition = 'opacity .18s';
      setTimeout(() => row.remove(), 190);
    });
    initAC(row.querySelector('.article-input'));
    productRows.appendChild(row);
    row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // ===== Delivery toggle =====
  document.querySelectorAll('input[name="delivery"]').forEach(r => {
    r.addEventListener('change', () => {
      sectionTTN.style.display = r.value === 'self_pickup' ? 'none' : '';
    });
  });

  // ===== TTN dropdown & inline create =====
  const DUMMY_TTN = ['20450891234471', '20450891234472', '59000891234473', '59000891234474'];
  const acDropTTN = document.getElementById('acDropTTN');
  
  function showTTN(items) {
    if (!acDropTTN) return;
    acDropTTN.innerHTML = '';
    if (!items.length) { acDropTTN.classList.remove('show'); return; }
    items.forEach(num => {
      const d = document.createElement('div');
      d.className = 'ac-row';
      d.innerHTML = `<div><span class="ac-cd">${num}</span></div>`;
      d.addEventListener('mousedown', e => {
        e.preventDefault();
        inputTTN.value = num;
        acDropTTN.classList.remove('show');
        clearErr();
      });
      acDropTTN.appendChild(d);
    });
    acDropTTN.classList.add('show');
  }

  inputTTN.addEventListener('focus', () => showTTN(inputTTN.value ? DUMMY_TTN.filter(t => t.includes(inputTTN.value)) : DUMMY_TTN));
  inputTTN.addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '');
    showTTN(DUMMY_TTN.filter(t => t.includes(this.value)));
    if (this.value.length) clearErr();
  });
  inputTTN.addEventListener('blur', () => {
    setTimeout(() => { if(acDropTTN) acDropTTN.classList.remove('show'); }, 160);
    validateTTN();
  });

  const btnCreateShipmentInline = document.getElementById('btnCreateShipmentInline');
  if (btnCreateShipmentInline) {
    btnCreateShipmentInline.addEventListener('click', openShipmentModal);
  }

  function validateTTN() {
    const v = inputTTN.value.trim();
    if (!v) { showErr('Це поле обовʼязкове'); return false; }
    if (v.length !== 11 && v.length !== 14) { showErr('Має бути 11 або 14 цифр'); return false; }
    clearErr(); return true;
  }
  function showErr(msg) {
    inputTTN.classList.add('err');
    errorTTN.textContent = msg;
    labelTTN.classList.add('sp-label--req');
    fieldTTN.classList.add('shake');
    setTimeout(() => fieldTTN.classList.remove('shake'), 360);
  }
  function clearErr() {
    inputTTN.classList.remove('err');
    errorTTN.textContent = '';
  }

  document.addEventListener('input', e => {
    if (e.target.classList.contains('err') && e.target.value.trim())
      e.target.classList.remove('err');
  });

  // ===== Submit =====
  btnSubmit.addEventListener('click', () => {
    const isNP = document.querySelector('input[name="delivery"]:checked').value === 'nova_poshta';
    let hasErr = false, first = null;

    productRows.querySelectorAll('.product-row').forEach(row => {
      const art = row.querySelector('.article-input');
      const qty = row.querySelector('.qty-input');
      const price = row.querySelector('.price-input');

      if (!art.value.trim()) { art.classList.add('err'); hasErr = true; first = first || art; }
      else art.classList.remove('err');

      const qv = parseInt(qty.value, 10);
      if (!qv || qv <= 0) { qty.classList.add('err'); hasErr = true; first = first || qty; }
      else {
        if (art.dataset.code) {
          const inv = INVENTORY.find(i => i.code === art.dataset.code);
          if (inv && qv > inv.stock) { qty.classList.add('err'); hasErr = true; first = first || qty; }
          else qty.classList.remove('err');
        } else qty.classList.remove('err');
      }

      const pv = parseFloat(price.value);
      if (isNaN(pv) || pv < 0) { price.classList.add('err'); hasErr = true; first = first || price; }
      else price.classList.remove('err');
    });

    if (isNP && !validateTTN()) { hasErr = true; first = first || inputTTN; }
    if (hasErr) { first && first.scrollIntoView({ behavior: 'smooth', block: 'center' }); first && first.focus(); return; }

    addOrderRow();
    resetForm();
    closePanel();
    showToast();
  });

  function addOrderRow() {
    const now = new Date();
    const d = now.toLocaleDateString('uk-UA', { day:'2-digit', month:'2-digit', year:'numeric' });
    const id = `FFL-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(Math.floor(Math.random()*999)+1).padStart(3,'0')}`;
    const ttn = inputTTN.value || '—';
    let sum = 0;
    productRows.querySelectorAll('.product-row').forEach(r => {
      sum += (parseInt(r.querySelector('.qty-input').value,10)||0) * (parseFloat(r.querySelector('.price-input').value)||0);
    });
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="td-id">${id}</td><td>${d}</td><td>${ttn}</td><td><span class="badge badge-pending">В обробці</span></td><td>${sum.toLocaleString('uk-UA',{minimumFractionDigits:2})} грн</td><td><button class="kebab">⋮</button></td>`;
    tr.style.animation = 'fadeIn .4s ease';
    ordersBody.insertBefore(tr, ordersBody.firstChild);
    // Show table, hide empty state
    const emptyEl = document.getElementById('ordersEmptyState');
    const tableEl = document.getElementById('ordersTableWrap');
    if (emptyEl) emptyEl.style.display = 'none';
    if (tableEl) tableEl.style.display = '';
    // switch to orders tab
    tabOrders.classList.add('tab-btn--active'); tabInventory.classList.remove('tab-btn--active');
    contentOrders.style.display = ''; contentInventory.style.display = 'none';
  }

  function resetForm() {
    productRows.querySelectorAll('.product-row').forEach((r, i) => {
      if (i === 0) {
        r.querySelector('.article-input').value = '';
        delete r.querySelector('.article-input').dataset.code;
        r.querySelector('.qty-input').value = '';
        r.querySelector('.price-input').value = '';
        r.querySelectorAll('.sp-input').forEach(x => x.classList.remove('err'));
      } else r.remove();
    });
    document.querySelector('input[name="delivery"][value="nova_poshta"]').checked = true;
    sectionTTN.style.display = '';
    inputTTN.value = ''; clearErr();
    if (orderNumber) orderNumber.value = '';
    if (warehouse) warehouse.value = '';
    if (extraInfo) extraInfo.value = '';
    toggleDocs.checked = false;
    uploadArea.style.display = 'none';
    uploadedFiles = []; fileList.innerHTML = '';
    rowCounter = 1;
  }

  function showToast() {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (confirmOverlay.classList.contains('active')) confirmOverlay.classList.remove('active');
      else if (sidePanel.classList.contains('open')) tryClose();
    }
  });

})();
