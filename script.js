const stalls = [
  {
    id: 'sisig',
    stall: 'Campus Bite',
    desc: 'Rice Meals & Snacks • Open',
    item: 'Chicken Sisig w/ Rice',
    price: 65
  },
  {
    id: 'milk-tea',
    stall: 'Brewha',
    desc: 'Milk Tea & Iced Coffee • Open',
    item: 'Okinawa Milk Tea (Large)',
    price: 55
  },
  {
    id: 'fries',
    stall: 'Potato Corner',
    desc: 'Flavored Fries • Open',
    item: 'Jumbo Fries (Cheese/BBQ)',
    price: 75
  }
];

let cart = [
  { id: 'sisig', name: 'Chicken Sisig w/ Rice', price: 65, qty: 1 },
  { id: 'milk-tea', name: 'Okinawa Milk Tea (Large)', price: 55, qty: 1 }
];

let vendorOrders = [
  { id: '#QK-1045', customer: 'Juan Dela Cruz', items: '2x Chicken Sisig w/ Rice', amount: 130, status: 'Pending' },
  { id: '#QK-1042', customer: 'Dhanice Erasmo', items: '1x Chicken Sisig w/ Rice', amount: 65, status: 'Preparing' },
  { id: '#QK-1039', customer: 'Maria Santos', items: '1x Jumbo Fries', amount: 75, status: 'Ready' }
];

let adminStalls = [
  { name: 'Campus Bite', owner: 'Pedro Reyes', sales: 4200, status: 'Approved' },
  { name: 'Brewha', owner: 'Ana Lim', sales: 5120, status: 'Approved' },
  { name: 'Talisay Fresh Buko', owner: 'Mark Gomez', sales: 0, status: 'Pending Approval' }
];

let nextOrderNum = 1046;

function formatPeso(amount) {
  return '₱' + Number(amount).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function switchRole(roleId, btn) {
  document.querySelectorAll('.screen').forEach((screen) => screen.classList.remove('active'));
  document.querySelectorAll('.demo-tabs button').forEach((button) => button.classList.remove('active'));

  document.getElementById(roleId).classList.add('active');
  btn.classList.add('active');

  const greeting = document.getElementById('user-greeting');
  if (roleId === 'customer') {
    greeting.innerHTML = 'Logged in as: <strong>Student (Dhanice)</strong>';
  } else if (roleId === 'vendor') {
    greeting.innerHTML = 'Logged in as: <strong>Vendor (Campus Bite)</strong>';
  } else if (roleId === 'admin') {
    greeting.innerHTML = 'Logged in as: <strong>CHMSU Administrator</strong>';
  }
}

function renderStalls() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  const grid = document.getElementById('stallsGrid');

  const filtered = stalls.filter(
    (s) =>
      s.stall.toLowerCase().includes(query) ||
      s.item.toLowerCase().includes(query) ||
      s.desc.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="card"><p class="muted-text">No matching stalls or food found.</p></div>';
    return;
  }

  grid.innerHTML = filtered
    .map(
      (s) => `
      <div class="card">
        <h3>${s.stall}</h3>
        <p class="stall-desc">${s.desc}</p>
        <div class="stall-item-row">
          <span>${s.item}</span>
          <strong>${formatPeso(s.price)}</strong>
        </div>
        <button class="btn btn-primary full-width" onclick="addToCart('${s.id}')">
          + Add to Cart
        </button>
      </div>
    `
    )
    .join('');
}

function addToCart(id) {
  const menuItem = stalls.find((s) => s.id === id);
  if (!menuItem) return;

  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: menuItem.id, name: menuItem.item, price: menuItem.price, qty: 1 });
  }
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const option = document.getElementById('orderOption').value;

  if (cart.length === 0) {
    container.innerHTML = '<p class="muted-text">Your cart is empty.</p>';
    document.getElementById('cartTotal').textContent = formatPeso(0);
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div>
          <div><strong>${item.name}</strong></div>
          <div class="cart-item-price">${formatPeso(item.price)} each</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
    `
    )
    .join('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = option === 'delivery' ? 10 : 0;
  document.getElementById('cartTotal').textContent = formatPeso(subtotal + deliveryFee);
}

function placeOrder() {
  if (cart.length === 0) {
    alert('Please add an item to your cart before placing an order.');
    return;
  }

  const option = document.getElementById('orderOption').value;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + (option === 'delivery' ? 10 : 0);
  const orderId = `#QK-${nextOrderNum++}`;
  const itemsSummary = cart.map((i) => `${i.qty}x ${i.name}`).join(', ');

  vendorOrders.unshift({
    id: orderId,
    customer: 'Dhanice Erasmo',
    items: itemsSummary,
    amount: total,
    status: 'Pending'
  });

  document.getElementById('tracking-subtitle').textContent =
    `Order ${orderId} • ${option === 'delivery' ? 'Room Delivery' : 'Campus Pickup'}`;
  document.getElementById('tracking-badge').className = 'badge bg-pending';
  document.getElementById('tracking-badge').textContent = 'Status: Pending';
  document.getElementById('tracking-note').textContent =
    'Sent to vendor. Waiting for confirmation.';

  cart = [];
  renderCart();
  renderVendorOrders();
  alert(`Order ${orderId} placed! Total: ${formatPeso(total)}`);
}

function getStatusBadgeClass(status) {
  if (status === 'Pending') return 'bg-pending';
  if (status === 'Preparing') return 'bg-preparing';
  if (status === 'Ready') return 'bg-ready';
  return 'bg-completed';
}

function updateOrderStatus(orderId, newStatus) {
  const order = vendorOrders.find((o) => o.id === orderId);
  if (!order) return;

  order.status = newStatus;

  if (orderId === '#QK-1042' || newStatus === 'Preparing' || newStatus === 'Ready') {
    document.getElementById('tracking-badge').className = `badge ${getStatusBadgeClass(newStatus)}`;
    document.getElementById('tracking-badge').textContent = `Status: ${newStatus}`;
  }

  renderVendorOrders();
}

function renderVendorOrders() {
  const tbody = document.getElementById('vendorOrdersBody');
  tbody.innerHTML = vendorOrders
    .map((o) => {
      let actions = '';
      if (o.status === 'Pending') {
        actions = `
          <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o.id}', 'Preparing')">Accept</button>
          <button class="btn btn-danger btn-sm" onclick="updateOrderStatus('${o.id}', 'Rejected')">Reject</button>
        `;
      } else if (o.status === 'Preparing') {
        actions = `
          <button class="btn btn-primary btn-sm" onclick="updateOrderStatus('${o.id}', 'Ready')">Mark Ready</button>
        `;
      } else if (o.status === 'Ready') {
        actions = `
          <button class="btn btn-success btn-sm" onclick="updateOrderStatus('${o.id}', 'Completed')">Confirm Hand Over</button>
        `;
      } else {
        actions = `<span class="muted-text">No action needed</span>`;
      }

      return `
        <tr>
          <td><strong>${o.id}</strong></td>
          <td>${o.customer}</td>
          <td>${o.items}</td>
          <td>${formatPeso(o.amount)}</td>
          <td><span class="badge ${getStatusBadgeClass(o.status)}">${o.status}</span></td>
          <td>${actions}</td>
        </tr>
      `;
    })
    .join('');

  const pendingCount = vendorOrders.filter((o) => o.status === 'Pending').length;
  document.getElementById('vendor-pending-count').textContent = pendingCount;
  document.getElementById('vendor-total-orders').textContent = 21 + vendorOrders.length;
}

function addSampleMenuItem() {
  const customId = 'item-' + Date.now();
  stalls.push({
    id: customId,
    stall: 'Campus Bite',
    desc: 'Rice Meals & Snacks • Open',
    item: 'Tocilog w/ Egg',
    price: 70
  });
  renderStalls();
  alert('Added "Tocilog w/ Egg (₱70.00)" to Campus Bite on the Customer Screen.');
}

function updateStallStatus(index, newStatus) {
  adminStalls[index].status = newStatus;
  renderAdminStalls();
}

function renderAdminStalls() {
  const tbody = document.getElementById('adminStallsBody');
  tbody.innerHTML = adminStalls
    .map((s, idx) => {
      let badgeClass = 'bg-pending';
      if (s.status === 'Approved') badgeClass = 'bg-ready';
      if (s.status === 'Blocked') badgeClass = 'bg-blocked';

      const actionBtn =
        s.status === 'Approved'
          ? `<button class="btn btn-danger btn-sm" onclick="updateStallStatus(${idx}, 'Blocked')">Block</button>`
          : `<button class="btn btn-success btn-sm" onclick="updateStallStatus(${idx}, 'Approved')">Approve Stall</button>`;

      return `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td>${s.owner}</td>
          <td>${formatPeso(s.sales)}</td>
          <td><span class="badge ${badgeClass}">${s.status}</span></td>
          <td>${actionBtn}</td>
        </tr>
      `;
    })
    .join('');

  const activeCount = adminStalls.filter((s) => s.status === 'Approved').length;
  document.getElementById('admin-active-stalls').textContent = `${activeCount} Stalls`;
}

// Initial Render
document.addEventListener('DOMContentLoaded', () => {
  renderStalls();
  renderCart();
  renderVendorOrders();
  renderAdminStalls();
});