
/* ═══════════════════ DATA ═══════════════════ */
let products = [
  {id:1,name:'Engine Oil 5W-30 (1L)',price:450,stock:24,unit:'litre',cat:'Engine',sku:'ENG-001',icon:'🛢️'},
  {id:2,name:'Engine Oil 10W-40 (1L)',price:380,stock:30,unit:'litre',cat:'Engine',sku:'ENG-002',icon:'🛢️'},
  {id:3,name:'Spark Plug NGK BKR6E',price:120,stock:48,unit:'piece',cat:'Engine',sku:'ENG-003',icon:'⚡'},
  {id:4,name:'Timing Belt Kit',price:1850,stock:6,unit:'set',cat:'Engine',sku:'ENG-004',icon:'⚙️'},
  {id:5,name:'Coolant (1L)',price:240,stock:18,unit:'litre',cat:'Engine',sku:'ENG-005',icon:'🌡️'},
  {id:6,name:'Brake Pads (Front Set)',price:850,stock:8,unit:'set',cat:'Brakes',sku:'BRK-001',icon:'🛑'},
  {id:7,name:'Brake Pads (Rear Set)',price:720,stock:10,unit:'set',cat:'Brakes',sku:'BRK-002',icon:'🛑'},
  {id:8,name:'Brake Disc Rotor',price:1200,stock:4,unit:'piece',cat:'Brakes',sku:'BRK-003',icon:'🔘'},
  {id:9,name:'Brake Fluid DOT4',price:320,stock:15,unit:'piece',cat:'Brakes',sku:'BRK-004',icon:'💧'},
  {id:10,name:'Car Battery 12V 45Ah',price:3800,stock:5,unit:'piece',cat:'Electrical',sku:'ELC-001',icon:'🔋'},
  {id:11,name:'Alternator Belt',price:280,stock:12,unit:'piece',cat:'Electrical',sku:'ELC-002',icon:'🔄'},
  {id:12,name:'Headlight Bulb H4',price:150,stock:20,unit:'piece',cat:'Electrical',sku:'ELC-003',icon:'💡'},
  {id:13,name:'MRF Tyre 165/65 R14',price:4200,stock:8,unit:'piece',cat:'Tyres',sku:'TYR-001',icon:'⭕'},
  {id:14,name:'Apollo Tyre 185/65 R15',price:4800,stock:6,unit:'piece',cat:'Tyres',sku:'TYR-002',icon:'⭕'},
  {id:15,name:'Tyre Valve Set',price:80,stock:50,unit:'set',cat:'Tyres',sku:'TYR-003',icon:'🔩'},
  {id:16,name:'Oil Filter',price:180,stock:25,unit:'piece',cat:'Filters',sku:'FLT-001',icon:'🔵'},
  {id:17,name:'Air Filter',price:320,stock:15,unit:'piece',cat:'Filters',sku:'FLT-002',icon:'🌬️'},
  {id:18,name:'Fuel Filter',price:260,stock:12,unit:'piece',cat:'Filters',sku:'FLT-003',icon:'⛽'},
  {id:19,name:'Cabin Air Filter',price:380,stock:10,unit:'piece',cat:'Filters',sku:'FLT-004',icon:'🍃'},
  {id:20,name:'LED Headlight H4 Pair',price:1200,stock:10,unit:'pair',cat:'Lighting',sku:'LGT-001',icon:'💡'},
  {id:21,name:'Fog Light Assembly',price:850,stock:6,unit:'piece',cat:'Lighting',sku:'LGT-002',icon:'🌫️'},
  {id:22,name:'Reverse Light Bulb',price:60,stock:30,unit:'piece',cat:'Lighting',sku:'LGT-003',icon:'🔦'},
  {id:23,name:'Wiper Blade 20"',price:280,stock:18,unit:'piece',cat:'Accessories',sku:'ACC-001',icon:'🌂'},
  {id:24,name:'Car Perfume',price:120,stock:40,unit:'piece',cat:'Accessories',sku:'ACC-002',icon:'🌸'},
  {id:25,name:'Steering Cover',price:220,stock:15,unit:'piece',cat:'Accessories',sku:'ACC-003',icon:'🎯'},
  {id:26,name:'Seat Cover Set',price:1800,stock:7,unit:'set',cat:'Accessories',sku:'ACC-004',icon:'💺'},
];

let cart = [];
let sales = [];
let currentFilter = 'all';
let currentPayment = 'cash';
let editId = null;
let currentBill = null;

/* ═══════════════════ CLOCK ═══════════════════ */
function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
}
setInterval(updateClock, 1000);
updateClock();

/* ═══════════════════ TABS ═══════════════════ */
function switchTab(tab) {
  ['products','stock','reports'].forEach(t => {
    document.getElementById('tab' + t.charAt(0).toUpperCase() + t.slice(1)).classList.toggle('active', t === tab);
  });
  document.getElementById('productsArea').style.display  = tab === 'products' ? 'block' : 'none';
  document.getElementById('stockArea').style.display     = tab === 'stock'    ? 'block' : 'none';
  document.getElementById('reportsArea').style.display   = tab === 'reports'  ? 'block' : 'none';
  document.getElementById('panelHeader').style.display   = tab === 'products' ? 'block' : 'none';
  document.querySelector('.stock-view-area.visible') && null;
  if (tab === 'stock') { renderStockTable(); document.getElementById('stockArea').classList.add('visible'); }
  else document.getElementById('stockArea').classList.remove('visible');
  if (tab === 'reports') { renderReports(); document.getElementById('reportsArea').classList.add('visible'); }
  else document.getElementById('reportsArea').classList.remove('visible');
}

/* ═══════════════════ FILTER ═══════════════════ */
function setFilter(el) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  currentFilter = el.dataset.cat;
  renderProducts();
}

/* ═══════════════════ RENDER PRODUCTS ═══════════════════ */
function renderProducts() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  let filtered = products.filter(p =>
    (currentFilter === 'all' || p.cat === currentFilter) &&
    (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
  );

  const grid = document.getElementById('prodGrid');
  if (!filtered.length) {
    grid.innerHTML = `<div class="no-results">
      <div style="font-size:36px;opacity:.3">🔍</div>
      <p>No parts found for "${q || currentFilter}"</p>
    </div>`;
    return;
  }

  // Group by category
  const cats = currentFilter === 'all'
    ? [...new Set(filtered.map(p => p.cat))]
    : [currentFilter];

  let html = '';
  cats.forEach(cat => {
    const catProds = filtered.filter(p => p.cat === cat);
    if (!catProds.length) return;
    if (currentFilter === 'all') html += `<div class="category-label" style="grid-column:1/-1">${cat}</div>`;
    catProds.forEach(p => {
      const stockClass = p.stock === 0 ? 'stock-out' : p.stock < 5 ? 'stock-low' : 'stock-ok';
      const stockLabel = p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? `Low: ${p.stock}` : `${p.stock} in stock`;
      const cardClass  = p.stock === 0 ? ' out-of-stock' : p.stock < 5 ? ' low-stock' : '';
      html += `<div class="prod-card${cardClass}" onclick="addToCart(${p.id})">
        <div class="add-indicator">+</div>
        <span class="prod-icon">${p.icon || '🔧'}</span>
        <div class="prod-name">${p.name}</div>
        <div class="prod-sku">${p.sku}</div>
        <div class="prod-footer">
          <div class="prod-price">₹${p.price.toLocaleString('en-IN')}</div>
          <span class="prod-stock-pill ${stockClass}">${stockLabel}</span>
        </div>
      </div>`;
    });
  });

  grid.innerHTML = html;
}

/* ═══════════════════ CART ═══════════════════ */
function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!p || p.stock === 0) return;
  const ci = cart.findIndex(c => c.id === id);
  if (ci >= 0) {
    if (cart[ci].qty >= p.stock) { toast('Max stock reached for ' + p.name, 'error'); return; }
    cart[ci].qty++;
  } else {
    cart.push({ id, name: p.name, price: p.price, unit: p.unit, icon: p.icon || '🔧', qty: 1 });
  }
  toast(p.name + ' added', 'success');
  renderCart();
  renderProducts();
}

function changeQty(id, delta) {
  const ci = cart.findIndex(c => c.id === id);
  if (ci < 0) return;
  cart[ci].qty += delta;
  if (cart[ci].qty <= 0) { cart.splice(ci, 1); }
  else {
    const p = products.find(x => x.id === id);
    if (p && cart[ci].qty > p.stock) cart[ci].qty = p.stock;
  }
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  renderCart();
}

function clearCart() {
  cart = [];
  document.getElementById('custName').value = '';
  document.getElementById('custPhone').value = '';
  document.getElementById('discAmt').value = 0;
  renderCart();
}

function renderCart() {
  const list  = document.getElementById('cartList');
  const empty = document.getElementById('cartEmpty');
  const sumEl = document.getElementById('billSummary');
  const payEl = document.getElementById('paymentSection');
  const btn   = document.getElementById('checkoutBtn');
  const count = cart.reduce((a, c) => a + c.qty, 0);

  document.getElementById('cartCount').textContent = count;

  if (!cart.length) {
    list.innerHTML = '';
    list.appendChild(empty);
    empty.style.display = 'flex';
    sumEl.style.display = 'none';
    payEl.style.display = 'none';
    btn.disabled = true;
    return;
  }

  empty.style.display = 'none';
  sumEl.style.display = 'block';
  payEl.style.display = 'block';
  btn.disabled = false;

  list.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div class="cart-item-icon">${c.icon}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${c.name}</div>
        <div class="cart-item-unit">₹${c.price.toLocaleString('en-IN')} / ${c.unit}</div>
      </div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="changeQty(${c.id},-1)">−</button>
        <span class="qty-num">${c.qty}</span>
        <button class="qty-btn" onclick="changeQty(${c.id},1)">+</button>
      </div>
      <div class="cart-item-total">₹${(c.price*c.qty).toLocaleString('en-IN')}</div>
      <button class="del-btn" onclick="removeFromCart(${c.id})">✕</button>
    </div>`).join('');

  recalc();
  updatePaySlider();
}

/* ═══════════════════ TOTALS ═══════════════════ */
function recalc() {
  const sub  = cart.reduce((a,c) => a + c.price*c.qty, 0);
  const dv   = parseFloat(document.getElementById('discAmt').value) || 0;
  const dtype= document.getElementById('discType').value;
  const disc = dtype === 'pct' ? Math.min(sub * dv / 100, sub) : Math.min(dv, sub);
  const after= sub - disc;
  const tax  = after * 0.18;
  const total= after + tax;

  document.getElementById('sumSubtotal').textContent = '₹' + sub.toLocaleString('en-IN', {minimumFractionDigits:2});
  document.getElementById('sumDiscount').textContent = '-₹' + disc.toLocaleString('en-IN', {minimumFractionDigits:2});
  document.getElementById('sumTax').textContent      = '₹' + tax.toLocaleString('en-IN', {minimumFractionDigits:2});
  document.getElementById('sumTotal').textContent    = '₹' + total.toLocaleString('en-IN', {minimumFractionDigits:2});

  calcChange();
}

function getTotal() {
  const sub  = cart.reduce((a,c) => a + c.price*c.qty, 0);
  const dv   = parseFloat(document.getElementById('discAmt').value) || 0;
  const dtype= document.getElementById('discType').value;
  const disc = dtype === 'pct' ? Math.min(sub * dv / 100, sub) : Math.min(dv, sub);
  return { sub, disc, tax: (sub-disc)*0.18, total: (sub-disc)*1.18 };
}

function calcChange() {
  const { total } = getTotal();
  const tendered  = parseFloat(document.getElementById('cashTendered').value) || 0;
  const changeEl  = document.getElementById('changeDisplay');
  const changeAmt = document.getElementById('changeAmt');
  if (tendered >= total && tendered > 0) {
    const change = tendered - total;
    changeAmt.textContent = '₹' + change.toLocaleString('en-IN', {minimumFractionDigits:2});
    changeEl.style.display = 'flex';
  } else {
    changeEl.style.display = 'none';
  }
}

/* ═══════════════════ PAYMENT ═══════════════════ */
function selectPayment(btn) {
  document.querySelectorAll('.pay-method').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentPayment = btn.dataset.method;
  document.querySelectorAll('.pay-detail').forEach(d => d.classList.remove('visible'));
  document.getElementById('detail-' + currentPayment).classList.add('visible');
  updatePaySlider();
}

function updatePaySlider() {
  const methods = document.querySelectorAll('.pay-method');
  const activeBtn = document.querySelector('.pay-method.active');
  if (!activeBtn) return;
  const container = document.getElementById('payMethods');
  const slider    = document.getElementById('paySlider');
  const idx = [...methods].indexOf(activeBtn);
  const totalW = container.offsetWidth - 6;
  const w = totalW / 3;
  slider.style.left  = (3 + idx * w) + 'px';
  slider.style.width = w + 'px';
}

function selUpiApp(btn) {
  document.querySelectorAll('.upi-app-btn').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
}

function selCardType(btn) {
  document.querySelectorAll('.card-type-btn').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
}

/* ═══════════════════ CHECKOUT ═══════════════════ */
function checkout() {
  if (!cart.length) return;
  const { sub, disc, tax, total } = getTotal();

  // Validation
  if (currentPayment === 'cash') {
    const tendered = parseFloat(document.getElementById('cashTendered').value) || 0;
    if (tendered < total) { toast('Cash tendered is less than total!', 'error'); return; }
  }
  if (currentPayment === 'upi') {
    const ref = document.getElementById('upiRef').value.trim();
    if (!ref) { toast('Please enter UPI Transaction ID', 'error'); return; }
  }
  if (currentPayment === 'card') {
    const last4 = document.getElementById('cardLast4').value.trim();
    if (!last4 || last4.length !== 4) { toast('Please enter last 4 digits of card', 'error'); return; }
  }

  // Deduct stock
  cart.forEach(c => {
    const p = products.find(x => x.id === c.id);
    if (p) p.stock -= c.qty;
  });

  // Payment info
  let payInfo = {};
  if (currentPayment === 'cash') {
    const tendered = parseFloat(document.getElementById('cashTendered').value) || 0;
    payInfo = { method: 'Cash', tendered, change: tendered - total };
  } else if (currentPayment === 'upi') {
    const app = document.querySelector('.upi-app-btn.sel')?.textContent || 'UPI';
    payInfo = { method: 'UPI', app, ref: document.getElementById('upiRef').value.trim() };
  } else {
    const type = document.querySelector('.card-type-btn.sel')?.textContent.replace(/[^a-zA-Z& ]/g,'').trim() || 'Card';
    payInfo = { method: 'Card', cardType: type, last4: document.getElementById('cardLast4').value };
  }

  const bill = {
    id: 'AP' + Date.now().toString().slice(-8),
    date: new Date().toLocaleString('en-IN'),
    customer: document.getElementById('custName').value.trim() || 'Walk-in Customer',
    phone:    document.getElementById('custPhone').value.trim() || '—',
    items: cart.map(c => ({...c})),
    sub, disc, tax, total, payInfo
  };

  sales.push(bill);
  currentBill = bill;
  showReceipt(bill);

  // Reset
  cart = [];
  document.getElementById('custName').value = '';
  document.getElementById('custPhone').value = '';
  document.getElementById('discAmt').value = 0;
  document.getElementById('cashTendered').value = '';
  document.getElementById('upiRef').value = '';
  document.getElementById('cardLast4').value = '';
  document.getElementById('cardApproval').value = '';
  document.getElementById('changeDisplay').style.display = 'none';
  renderCart();
  renderProducts();
  toast('✅ Bill completed — ' + bill.id, 'success');
}

/* ═══════════════════ RECEIPT ═══════════════════ */
function showReceipt(bill) {
  const pm = bill.payInfo;
  let payBadge = '';
  if (pm.method === 'Cash')  payBadge = `<div class="pay-method-badge pay-cash-badge">💵 CASH PAYMENT — Change: ₹${pm.change.toLocaleString('en-IN',{minimumFractionDigits:2})}</div>`;
  if (pm.method === 'UPI')   payBadge = `<div class="pay-method-badge pay-upi-badge">📱 ${pm.app} — Ref: ${pm.ref}</div>`;
  if (pm.method === 'Card')  payBadge = `<div class="pay-method-badge pay-card-badge">💳 ${pm.cardType} ••••${pm.last4}</div>`;

  document.getElementById('receiptContent').innerHTML = `
    <div class="receipt-header">
      <div class="receipt-store">🔧JAYAM & CO </div>
      <div class="receipt-sub">Automobile Parts & Accessories</div>
    </div>
    <div class="receipt-meta">
      <span>Bill No</span><strong>${bill.id}</strong>
      <span>Date</span><strong style="font-size:10px">${bill.date}</strong>
      <span>Customer</span><strong>${bill.customer}</strong>
      <span>Phone</span><strong>${bill.phone}</strong>
    </div>
    <div class="receipt-items-list">
      <div style="display:grid;grid-template-columns:1fr auto auto;gap:0 10px;font-size:10px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.06em;padding:4px 0;border-bottom:1px solid var(--border);margin-bottom:4px">
        <span>Item</span><span style="text-align:center">Qty</span><span style="text-align:right">Amount</span>
      </div>
      ${bill.items.map(it => `
        <div class="receipt-item-row">
          <span class="receipt-item-name">${it.icon} ${it.name}</span>
          <span class="receipt-item-qty">${it.qty} ${it.unit}</span>
          <span class="receipt-item-amt">₹${(it.price*it.qty).toLocaleString('en-IN',{minimumFractionDigits:2})}</span>
        </div>`).join('')}
    </div>
    <div class="receipt-totals">
      <div class="rtotal-row"><span>Subtotal</span><span>₹${bill.sub.toLocaleString('en-IN',{minimumFractionDigits:2})}</span></div>
      <div class="rtotal-row"><span>Discount</span><span>-₹${bill.disc.toLocaleString('en-IN',{minimumFractionDigits:2})}</span></div>
      <div class="rtotal-row"><span>GST (18%)</span><span>₹${bill.tax.toLocaleString('en-IN',{minimumFractionDigits:2})}</span></div>
      <div class="rtotal-row grand"><span>Total Paid</span><span>₹${bill.total.toLocaleString('en-IN',{minimumFractionDigits:2})}</span></div>
    </div>
    ${payBadge}
    <div class="receipt-footer">Thank you for choosing JAYAM & CO ! 🔧<br>Drive safe — come back soon</div>`;

  document.getElementById('receiptModal').classList.add('open');
}

function printBill() {
  window.print();
}

/* ═══════════════════ CSV DOWNLOAD ═══════════════════ */
function downloadCSV() {
  const billsToExport = currentBill ? [currentBill] : sales;
  if (!billsToExport.length) { toast('No sales to export', 'error'); return; }
  const rows = [['Bill ID','Date','Customer','Phone','Item','Icon','Qty','Unit','Rate','Item Total','Subtotal','Discount','GST 18%','Grand Total','Payment Method','Payment Detail']];
  billsToExport.forEach(b => {
    b.items.forEach((it, i) => {
      const pd = b.payInfo.method === 'Cash' ? `Tendered ₹${b.payInfo.tendered} | Change ₹${b.payInfo.change.toFixed(2)}`
               : b.payInfo.method === 'UPI'  ? `${b.payInfo.app} | Ref: ${b.payInfo.ref}`
               : `${b.payInfo.cardType} ••••${b.payInfo.last4}`;
      rows.push([
        b.id, b.date, b.customer, b.phone,
        it.name, it.icon, it.qty, it.unit,
        it.price.toFixed(2), (it.price*it.qty).toFixed(2),
        i===0?b.sub.toFixed(2):'', i===0?b.disc.toFixed(2):'',
        i===0?b.tax.toFixed(2):'', i===0?b.total.toFixed(2):'',
        i===0?b.payInfo.method:'', i===0?pd:''
      ]);
    });
  });
  const csv = rows.map(r => r.map(v => '"'+(v||'').toString().replace(/"/g,'""')+'"').join(',')).join('\n');
  const a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv);
  a.download = 'autoparts_sales_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  toast('CSV downloaded!', 'info');
}

/* ═══════════════════ STOCK TABLE ═══════════════════ */
function renderStockTable() {
  const area = document.getElementById('stockArea');
  const cats = [...new Set(products.map(p => p.cat))];
  let html = '';
  const low = products.filter(p => p.stock < 5);
  if (low.length) {
    html += `<div style="margin:10px 0;padding:10px 14px;background:rgba(255,165,2,0.08);border:1px solid rgba(255,165,2,0.25);border-radius:var(--r-md);font-size:12px;color:var(--warning)">
      ⚠️ <strong>${low.length} items</strong> have low stock (< 5 units): ${low.map(p=>p.name).join(', ')}
    </div>`;
  }
  cats.forEach(cat => {
    const ps = products.filter(p => p.cat === cat);
    html += `<div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;padding:12px 4px 6px">${cat}</div>
    <table class="stock-tbl">
      <thead><tr><th>Icon</th><th>Part Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Unit</th><th>Action</th></tr></thead>
      <tbody>
      ${ps.map(p => {
        const sc = p.stock===0?'var(--danger)':p.stock<5?'var(--warning)':'var(--success)';
        return `<tr>
          <td style="font-size:18px">${p.icon||'🔧'}</td>
          <td style="font-weight:500">${p.name}</td>
          <td style="font-family:var(--font-mono);font-size:11px;color:var(--muted)">${p.sku}</td>
          <td style="font-family:var(--font-mono)">₹${p.price.toLocaleString('en-IN')}</td>
          <td style="font-weight:700;color:${sc}">${p.stock}</td>
          <td style="color:var(--muted)">${p.unit}</td>
          <td><button class="edit-stock-btn" onclick="openEditModal(${p.id})">Edit</button></td>
        </tr>`;
      }).join('')}
      </tbody>
    </table>`;
  });
  area.innerHTML = html;
}

/* ═══════════════════ REPORTS ═══════════════════ */
function renderReports() {
  const area = document.getElementById('reportsArea');
  if (!sales.length) {
    area.innerHTML = `<div class="no-results" style="padding:60px 20px">
      <div style="font-size:44px;opacity:.3">📊</div>
      <p style="margin-top:12px">No sales yet. Complete a billing to see reports.</p>
    </div>`;
    return;
  }
  const totalRev = sales.reduce((a,s) => a+s.total, 0);
  const totalTax = sales.reduce((a,s) => a+s.tax,   0);
  const totalDisc= sales.reduce((a,s) => a+s.disc,  0);
  const byMethod = {};
  sales.forEach(s => { byMethod[s.payInfo.method] = (byMethod[s.payInfo.method]||0) + s.total; });

  area.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px">
      ${[
        ['Total Revenue','₹'+totalRev.toLocaleString('en-IN',{minimumFractionDigits:0}),'var(--accent)'],
        ['Bills Issued',sales.length,'var(--teal)'],
        ['GST Collected','₹'+totalTax.toLocaleString('en-IN',{minimumFractionDigits:0}),'var(--warning)'],
        ['Total Discount','₹'+totalDisc.toLocaleString('en-IN',{minimumFractionDigits:0}),'var(--muted)'],
      ].map(([l,v,c]) => `
        <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r-lg);padding:14px;text-align:center">
          <div style="font-size:10px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px">${l}</div>
          <div style="font-size:20px;font-weight:700;color:${c};font-family:var(--font-mono)">${v}</div>
        </div>`).join('')}
    </div>
    <div style="padding:0 14px 10px;display:flex;gap:10px">
      ${Object.entries(byMethod).map(([m,v]) => `
        <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r-md);padding:10px 14px;font-size:12px;flex:1">
          <span style="color:var(--muted)">${m === 'Cash'?'💵':m === 'UPI'?'📱':'💳'} ${m}</span>
          <div style="font-size:15px;font-weight:700;color:var(--platinum);font-family:var(--font-mono);margin-top:3px">₹${v.toLocaleString('en-IN',{minimumFractionDigits:0})}</div>
        </div>`).join('')}
    </div>
    <div style="padding:0 14px">
    <table class="stock-tbl">
      <thead><tr><th>Bill ID</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Total</th><th>Receipt</th></tr></thead>
      <tbody>
      ${sales.slice().reverse().map(s => `
        <tr>
          <td style="font-family:var(--font-mono);font-size:11px;color:var(--muted)">${s.id}</td>
          <td style="font-size:11px;color:var(--muted)">${s.date}</td>
          <td style="font-weight:500">${s.customer}</td>
          <td style="color:var(--muted)">${s.items.reduce((a,c)=>a+c.qty,0)} pcs</td>
          <td>${s.payInfo.method==='Cash'?'💵':s.payInfo.method==='UPI'?'📱':'💳'} ${s.payInfo.method}</td>
          <td style="font-weight:700;color:var(--teal);font-family:var(--font-mono)">₹${s.total.toLocaleString('en-IN',{minimumFractionDigits:0})}</td>
          <td><button class="edit-stock-btn" onclick='viewBill(${s.id})'>View</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
    </div>
    <div style="padding:14px">
      <button class="btn-orange" onclick="currentBill=null;downloadCSV()" style="padding:9px 18px;border-radius:var(--r-sm);width:auto;font-size:13px">⬇ Export All Sales CSV</button>
    </div>`;
}

function viewBill(id) {
  const bill = sales.find(s => s.id == id);
  if (bill) { currentBill = bill; showReceipt(bill); }
}

/* ═══════════════════ ADD / EDIT PRODUCT ═══════════════════ */
function openAddModal() {
  editId = null;
  document.getElementById('addModalTitle').textContent = 'Add Auto Part';
  ['mpName','mpSku','mpIcon'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('mpPrice').value = '';
  document.getElementById('mpStock').value = '';
  document.getElementById('addModal').classList.add('open');
}

function openEditModal(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  editId = id;
  document.getElementById('addModalTitle').textContent = 'Edit Part — ' + p.name;
  document.getElementById('mpName').value  = p.name;
  document.getElementById('mpPrice').value = p.price;
  document.getElementById('mpStock').value = p.stock;
  document.getElementById('mpUnit').value  = p.unit;
  document.getElementById('mpCat').value   = p.cat;
  document.getElementById('mpSku').value   = p.sku;
  document.getElementById('mpIcon').value  = p.icon || '🔧';
  document.getElementById('addModal').classList.add('open');
}

function saveProduct() {
  const name  = document.getElementById('mpName').value.trim();
  const price = parseFloat(document.getElementById('mpPrice').value);
  const stock = parseInt(document.getElementById('mpStock').value);
  const unit  = document.getElementById('mpUnit').value;
  const cat   = document.getElementById('mpCat').value;
  const sku   = document.getElementById('mpSku').value.trim() || cat.slice(0,3).toUpperCase()+'-'+Date.now().toString().slice(-4);
  const icon  = document.getElementById('mpIcon').value.trim() || '🔧';

  if (!name || isNaN(price) || isNaN(stock)) { toast('Please fill Name, Price and Stock', 'error'); return; }

  if (editId) {
    const idx = products.findIndex(p => p.id === editId);
    if (idx >= 0) products[idx] = {...products[idx], name, price, stock, unit, cat, sku, icon};
  } else {
    products.push({ id: Date.now(), name, price, stock, unit, cat, sku, icon });
  }

  closeModal('addModal');
  renderProducts();
  if (document.getElementById('stockArea').classList.contains('visible')) renderStockTable();
  toast(editId ? 'Part updated!' : 'Part added!', 'success');
}

/* ═══════════════════ MODALS ═══════════════════ */
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
});

/* ═══════════════════ TOAST ═══════════════════ */
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${msg}</span>`;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ═══════════════════ INIT ═══════════════════ */
renderProducts();
updatePaySlider();
window.addEventListener('resize', updatePaySlider);
function login(){const id=adminId.value,pass=adminPass.value;if(id==='123'&&pass==='123'){loginScreen.style.display='none';posWrapper.style.display='grid';localStorage.setItem('loggedIn','true');}else loginError.innerText='Invalid credentials';}
function logout(){localStorage.removeItem('loggedIn');location.reload();}
window.addEventListener('load',()=>{if(localStorage.getItem('loggedIn')==='true'){loginScreen.style.display='none';posWrapper.style.display='grid';}});
