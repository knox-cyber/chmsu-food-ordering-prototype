// ==================== STATE DATA ====================
let menuItems = [
  {
    id: 'item-1',
    stall: 'Campus Bite',
    name: 'Chicken Sisig w/ Rice',
    desc: 'Crispy chopped chicken sisig with calamansi, chili, and steamed rice.',
    price: 65,
    emoji: '🍛',
    available: true
  },
  {
    id: 'item-2',
    stall: 'Campus Bite',
    name: 'Burger Steak Meal',
    desc: '2 juicy beef patties smothered in mushroom gravy with java rice.',
    price: 60,
    emoji: '🍔',
    available: true
  },
  {
    id: 'item-3',
    stall: 'Brewha',
    name: 'Okinawa Milk Tea (Large)',
    desc: 'Roasted brown sugar milk tea with chewy tapioca pearls.',
    price: 55,
    emoji: '🧋',
    available: true
  },
  {
    id: 'item-4',
    stall: 'Brewha',
    name: 'Iced Spanish Latte',
    desc: 'Chilled espresso blended with creamy condensed and fresh milk.',
    price: 65,
    emoji: '☕',
    available: true
  },
  {
    id: 'item-5',
    stall: 'Potato Corner',
    name: 'Jumbo Flavored Fries',
    desc: 'Freshly cooked crispy fries tossed in Cheese, BBQ, or Sour Cream.',
    price: 75,
    emoji: '🍟',
    available: true
  },
  {
    id: 'item-6',
    stall: 'Talisay Fresh Buko',
    name: 'Chilled Buko Shake',
    desc: 'Pure young coconut blended with crushed ice and milk.',
    price: 45,
    emoji: '🥥',
    available: true
  }
];

let cart = [
  { id: 'item-1', qty: 1 },
  { id: 'item-3', qty: 1 }
];

let orders = [
  {
    id: '#QK-1045',
    customer: 'Juan Dela Cruz',
    items: '2x Chicken Sisig w/ Rice',
    mode: 'Pickup',
    total: 130,
    status: 'Pending'
  },
  {
    id: '#QK-1042',
    customer: 'Dhanice Erasmo',
    items: '1x Chicken Sisig w/ Rice, 1x Okinawa Milk Tea',
    mode: 'Campus Pickup',
    total: 120,
    status: 'Preparing'
  },
  {
    id: '#QK-1039',
    customer: 'Maria Santos',
    items: '1x Jumbo Flavored Fries',
    mode: 'Room Delivery (CCS 204)',
    total: 85,
    status: 'Ready'
  }
];

let stalls = [
  { name: 'Campus Bite', owner: 'Pedro Reyes', sales: 4850, status: 'Approved' },
  { name: 'Brewha', owner: 'Ana Lim', sales: 5320, status: 'Approved' },
  { name: 'Potato Corner', owner: 'Carlo Mendoza', sales: 4150, status: 'Approved' },
  { name: 'Talisay Fresh Buko', owner: 'Mark Gomez', sales: 950, status: 'Pending Approval' }
];

let selectedStallFilter = 'All';
let trackedOrderId = '#QK-1042';
let nextOrderNumber = 1046;
let vendorRevenue = 1850;

// ==================== HELPERS ====================
function formatPeso(val) {
  return '₱' + Number(val).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ==================== ROLE SWITCHING ====================
function switchRole(role, btn) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.querySelectorAll('.demo-tabs button').forEach((b) => b.classList.remove('active'));

  document.getElementById(role).classList.add('active');
  btn.classList.add('active');

  const greeting = document.getElementById('user-greeting');
  if (role === 'customer') {
    greeting.innerHTML = 'Logged in as: <strong>Dhanice Erasmo (BSIS Student)</strong>';
  } else if (role === 'vendor') {
    greeting.innerHTML = 'Logged in as: <strong>Pedro Reyes (Vendor — Campus Bite)</strong>';
  } else {
    greeting.innerHTML = 'Logged in as: <strong>CHMSU Canteen Administrator</strong>';
  }
}

// ==================== CUSTOMER PORTAL ====================
function renderStallFilters() {
  const approvedStallNames = stalls.filter((s) => s.status === 'Approved').map((s) => s.name);
  const filters = ['All', ...approvedStallNames];
  const container = document.getElementById('stallFilters');

  container.innerHTML = filters
    .map(
      (name) => `
      <button
        class="pill-btn ${selectedStallFilter === name ? 'active' : ''}"
        onclick="setStallFilter('${name}')"
      >
        ${name}
      </button>
    `
    )
    .join('');
}

function setStallFilter(name) {
  selectedStallFilter = name;
  renderStallFilters();
  renderMenu();
}

function renderMenu() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  const approvedStallNames = stalls.filter((s) => s.status === 'Approved').map((s) => s.name);
  const grid = document.getElementById('menuGrid');

  const visible = menuItems.filter((item) => {
    if (!approvedStallNames.includes(item.stall)) return false;
    if (selectedStallFilter !== 'All' && item.stall !== selectedStallFilter) return false;
    return (
      item.name.toLowerCase().includes(query) ||
      item.stall.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query)
    );
  });

  if (visible.length === 0) {
    grid.innerHTML = `
      <div class="card empty-card">
        <p>No matching food items or stalls found.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = visible
    .map(
      (item) => `
      <div class="card menu-card">
        <div>
          <div class="menu-card-top">
            <span class="stall-tag">${item.stall}</span>
            <span class="food-emoji">${item.emoji}</span>
          </div>
          <h3>${item.name}</h3>
          <p class="menu-desc">${item.desc}</p>
        </div>
        <div class="menu-footer">
          <span class="price-tag">${formatPeso(item.price)}</span>
          <button
            class="btn btn-primary btn-sm"
            ${!item.available ? 'disabled' : ''}
            onclick="addToCart('${item.id}')"
          >
            ${item.available ? '+ Add to Tray' : 'Sold Out'}
          </button>
        </div>
      </div>
    `
    )
    .join('');
}

function addToCart(itemId) {
  const existing = cart.find((c) => c.id === itemId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: itemId, qty: 1 });
  }
  renderCart();
}

function updateQty(itemId, delta) {
  const target = cart.find((c) => c.id === itemId);
  if (!target) return;

  target.qty += delta;
  if (target.qty <= 0) {
    cart = cart.filter((c) => c.id !== itemId);
  }
  renderCart();
}

function toggleDeliveryField() {
  const mode = document.getElementById('orderMode').value;
  const roomGroup = document.getElementById('roomGroup');
  if (mode === 'delivery') {
    roomGroup.classList.remove('hidden');
  } else {
    roomGroup.classList.add('hidden');
  }
}

function renderCart() {
  const list = document.getElementById('cartList');
  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  document.getElementById('cart-badge').textContent = `${totalItems} item${totalItems === 1 ? '' : 's'}`;

  if (cart.length === 0) {
    list.innerHTML = '<p class="muted-sm" style="padding: 12px 0;">Your food tray is empty.</p>';
    document.getElementById('subtotalText').textContent = formatPeso(0);
    document.getElementById('deliveryText').textContent = formatPeso(0);
    document.getElementById('totalText').textContent = formatPeso(0);
    return;
  }

  let subtotal = 0;
  list.innerHTML = cart
    .map((c) => {
      const item = menuItems.find((m) => m.id === c.id);
      if (!item) return '';
      subtotal += item.price * c.qty;

      return `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <div class="cart-item-sub">${item.stall} • ${formatPeso(item.price)}</div>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty('${item.id}', -1)">−</button>
            <span class="qty-val">${c.qty}</span>
            <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
          </div>
        </div>
      `;
    })
    .join('');

  const mode = document.getElementById('orderMode').value;
  const deliveryFee = mode === 'delivery' ? 10 : 0;

  document.getElementById('subtotalText').textContent = formatPeso(subtotal);
  document.getElementById('deliveryText').textContent = formatPeso(deliveryFee);
  document.getElementById('totalText').textContent = formatPeso(subtotal + deliveryFee);
}

function placeOrder() {
  if (cart.length === 0) {
    alert('Please add at least one item to your food tray first.');
    return;
  }

  const mode = document.getElementById('orderMode').value;
  const room = document.getElementById('roomInput').value.trim() || 'Main Campus';
  const payment = document.getElementById('paymentMethod').value;

  let subtotal = 0;
  const itemLabels = [];
  cart.forEach((c) => {
    const item = menuItems.find((m) => m.id === c.id);
    if (item) {
      subtotal += item.price * c.qty;
      itemLabels.push(`${c.qty}x ${item.name}`);
    }
  });

  const deliveryFee = mode === 'delivery' ? 10 : 0;
  const total = subtotal + deliveryFee;
  const newId = `#QK-${nextOrderNumber++}`;
  const modeLabel = mode === 'delivery' ? `Room Delivery (${room})` : 'Campus Pickup';

  orders.unshift({
    id: newId,
    customer: 'Dhanice Erasmo',
    items: itemLabels.join(', '),
    mode: modeLabel,
    total: total,
    status: 'Pending'
  });

  trackedOrderId = newId;
  cart = [];
  renderCart();
  renderTracker();
  renderVendorDashboard();

  document.getElementById('receiptContent').innerHTML = `
    <p>Thank you, <strong>Dhanice</strong>! Your order has been sent to the canteen queue.</p>
    <div class="receipt-box">
      <div><strong>Order ID:</strong> ${newId}</div>
      <div><strong>Items:</strong> ${itemLabels.join(', ')}</div>
      <div><strong>Option:</strong> ${modeLabel}</div>
      <div><strong>Payment:</strong> ${payment}</div>
      <div><strong>Total Amount:</strong> <span class="primary-title" style="font-weight: 800;">${formatPeso(total)}</span></div>
    </div>
  `;
  openModal('receiptModal');
}

function renderTracker() {
  const order = orders.find((o) => o.id === trackedOrderId) || orders[0];
  if (!order) return;

  document.getElementById('tracker-meta').textContent =
    `Order ${order.id} • ${order.mode} • ${formatPeso(order.total)}`;

  const badge = document.getElementById('tracker-badge');
  badge.textContent = order.status;
  badge.className = 'badge ' + getBadgeClass(order.status);

  const steps = ['Pending', 'Preparing', 'Ready', 'Completed'];
  const currentIdx = steps.indexOf(order.status);
  const stepLabels = ['1. Order Placed', '2. Preparing', '3. Ready for Pickup', '4. Completed'];

  document.getElementById('tracker-stepper').innerHTML = stepLabels
    .map((label, idx) => {
      let cls = 'step';
      if (order.status === 'Rejected') {
        cls = 'step';
      } else if (idx < currentIdx) {
        cls = 'step done';
      } else if (idx === currentIdx) {
        cls = 'step current';
      }
      return `<div class="${cls}">${label}</div>`;
    })
    .join('');

  const messages = {
    Pending: 'Waiting for the vendor to accept your order.',
    Preparing: 'Your meal is now being freshly prepared by the stall.',
    Ready: 'Your order is ready! Proceed to the pickup counter or wait for your campus runner.',
    Completed: 'Order completed and paid. Enjoy your meal!',
    Rejected: 'Sorry, this order was declined by the vendor.'
  };
  document.getElementById('tracker-message').textContent = messages[order.status] || '';
}

// ==================== VENDOR DASHBOARD ====================
function getBadgeClass(status) {
  if (status === 'Pending') return 'bg-pending';
  if (status === 'Preparing') return 'bg-preparing';
  if (status === 'Ready') return 'bg-ready';
  if (status === 'Rejected') return 'bg-rejected';
  return 'bg-completed';
}

function advanceOrder(orderId, nextStatus) {
  const target = orders.find((o) => o.id === orderId);
  if (!target) return;

  target.status = nextStatus;
  if (nextStatus === 'Completed') {
    vendorRevenue += target.total;
  }

  renderVendorDashboard();
  renderTracker();
}

function toggleMenuAvailability(itemId) {
  const item = menuItems.find((m) => m.id === itemId);
  if (!item) return;

  item.available = !item.available;
  renderVendorDashboard();
  renderMenu();
}

function submitNewMenuItem(e) {
  e.preventDefault();
  const name = document.getElementById('newItemName').value.trim();
  const desc = document.getElementById('newItemDesc').value.trim();
  const price = Number(document.getElementById('newItemPrice').value);

  menuItems.unshift({
    id: 'item-' + Date.now(),
    stall: 'Campus Bite',
    name,
    desc,
    price,
    emoji: '🍽️',
    available: true
  });

  e.target.reset();
  closeModal('addMenuModal');
  renderVendorDashboard();
  renderMenu();
}

function renderVendorDashboard() {
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  document.getElementById('kpi-vendor-orders').textContent = 21 + orders.length;
  document.getElementById('kpi-vendor-pending').textContent = pendingCount;
  document.getElementById('kpi-vendor-sales').textContent = formatPeso(vendorRevenue);

  const tbody = document.getElementById('vendorOrdersTable');
  tbody.innerHTML = orders
    .map((o) => {
      let actionBtns = '<span class="muted-sm">Closed</span>';
      if (o.status === 'Pending') {
        actionBtns = `
          <button class="btn btn-success btn-sm" onclick="advanceOrder('${o.id}', 'Preparing')">Accept</button>
          <button class="btn btn-danger btn-sm" onclick="advanceOrder('${o.id}', 'Rejected')">Reject</button>
        `;
      } else if (o.status === 'Preparing') {
        actionBtns = `
          <button class="btn btn-primary btn-sm" onclick="advanceOrder('${o.id}', 'Ready')">Mark Ready</button>
        `;
      } else if (o.status === 'Ready') {
        actionBtns = `
          <button class="btn btn-success btn-sm" onclick="advanceOrder('${o.id}', 'Completed')">Confirm Hand Over</button>
        `;
      }

      return `
        <tr>
          <td><strong>${o.id}</strong></td>
          <td>${o.customer}</td>
          <td>${o.items}</td>
          <td>${o.mode}</td>
          <td><strong>${formatPeso(o.total)}</strong></td>
          <td><span class="badge ${getBadgeClass(o.status)}">${o.status}</span></td>
          <td>${actionBtns}</td>
        </tr>
      `;
    })
    .join('');

  const vendorItems = menuItems.filter((m) => m.stall === 'Campus Bite');
  document.getElementById('vendorMenuTable').innerHTML = vendorItems
    .map(
      (m) => `
      <tr>
        <td><strong>${m.emoji} ${m.name}</strong></td>
        <td>Campus Bite</td>
        <td>${formatPeso(m.price)}</td>
        <td>
          <span class="badge ${m.available ? 'bg-ready' : 'bg-rejected'}">
            ${m.available ? 'In Stock' : 'Sold Out'}
          </span>
        </td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="toggleMenuAvailability('${m.id}')">
            Switch Status
          </button>
        </td>
      </tr>
    `
    )
    .join('');
}

// ==================== ADMIN PANEL ====================
function toggleStallStatus(index, status) {
  stalls[index].status = status;
  renderAdminPanel();
  renderStallFilters();
  renderMenu();
}

function renderAdminPanel() {
  const approved = stalls.filter((s) => s.status === 'Approved');
  document.getElementById('kpi-admin-stalls').textContent = `${approved.length} Stalls`;

  document.getElementById('adminStallsTable').innerHTML = stalls
    .map((s, idx) => {
      let badge = 'bg-pending';
      if (s.status === 'Approved') badge = 'bg-ready';
      if (s.status === 'Suspended') badge = 'bg-blocked';

      const btn =
        s.status === 'Approved'
          ? `<button class="btn btn-danger btn-sm" onclick="toggleStallStatus(${idx}, 'Suspended')">Suspend</button>`
          : `<button class="btn btn-success btn-sm" onclick="toggleStallStatus(${idx}, 'Approved')">Approve Stall</button>`;

      return `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td>${s.owner}</td>
          <td>${formatPeso(s.sales)}</td>
          <td><span class="badge ${badge}">${s.status}</span></td>
          <td>${btn}</td>
        </tr>
      `;
    })
    .join('');

  const maxSales = Math.max(...stalls.map((s) => s.sales), 1);
  document.getElementById('adminSalesChart').innerHTML = stalls
    .map((s) => {
      const pct = Math.round((s.sales / maxSales) * 100);
      return `
        <div class="bar-row">
          <strong>${s.name}</strong>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pct}%;"></div>
          </div>
          <span class="bar-amount">${formatPeso(s.sales)}</span>
        </div>
      `;
    })
    .join('');
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
  renderStallFilters();
  renderMenu();
  renderCart();
  renderTracker();
  renderVendorDashboard();
  renderAdminPanel();
});
