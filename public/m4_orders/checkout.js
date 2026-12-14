'use strict';

let cartTotal = 0;
let cartCount = 0;

async function loadSummary() {
  const tbody = document.getElementById('summaryItems');
  const button = document.getElementById('checkoutBtn');

  hideBanner();
  button.disabled = true;

  const res = await apiFetch('/api/cart');
  if (!res) return;

  if (res.status === 401) {
    showLoginMessage(tbody, 4);
    return;
  }

  if (!res.ok) {
    showBanner('Unable to load your cart.');
    return;
  }

  const cart = await res.json();
  const names = await loadProductNames();

  tbody.innerHTML = '';
  cartTotal = cart.total;
  cartCount = 0;

  if (cart.data.length === 0) {
    tbody.innerHTML =
      `<tr><td colspan="4" class="empty">
        Your cart is empty. <a href="/m2_catalog/index.html">Browse products</a>
      </td></tr>`;
    document.getElementById('summaryTotal').textContent = money(0);
    return;
  }

  cart.data.forEach(function (item) {
    cartCount += item.qty;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(productName(names, item.product_id))}</td>
      <td>${item.qty}</td>
      <td>$${money(item.unit_price)}</td>
      <td>$${money(item.subtotal)}</td>
    `;
    tbody.appendChild(row);
  });

  document.getElementById('summaryTotal').textContent = money(cartTotal);
  button.disabled = false;
}

function openConfirm() {
  document.getElementById('confirmCount').textContent = cartCount;
  document.getElementById('confirmTotal').textContent = money(cartTotal);
  document.getElementById('confirmDialog').showModal();
}

async function placeOrder() {
  const dialog = document.getElementById('confirmDialog');
  const confirmBtn = document.getElementById('confirmBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');

  confirmBtn.disabled = true;
  checkoutBtn.disabled = true;
  confirmBtn.textContent = 'Placing order...';

  try {
    const res = await apiFetch('/api/orders', { method: 'POST' });
    dialog.close();

    if (!res) return;

    let body = {};
    try {
      body = await res.json();
    } catch (e) {
      body = {};
    }

    if (res.status === 201) {
      document.getElementById('successId').textContent = body.id;
      document.getElementById('successTotal').textContent = money(body.total);
      document.getElementById('successLink').href = '/m4_orders/orders.html?id=' + body.id;
      document.getElementById('successDialog').showModal();
      loadSummary();
    } else if (body.error === 'CART_EMPTY') {
      showBanner('Your cart is empty.');
    } else if (body.error === 'INSUFFICIENT_STOCK') {
      showBanner('Not enough stock for product #' + body.product_id + '. Please change your cart.');
    } else if (body.error === 'AUTH_REQUIRED') {
      showBanner('Please log in first.');
    } else {
      showBanner('Unable to place order. Please try again.');
    }
  } catch (e) {
    dialog.close();
    showBanner('Unable to place order. Please try again.');
  } finally {
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Confirm Order';
    checkoutBtn.disabled = cartCount === 0;
  }
}

document.getElementById('checkoutBtn').addEventListener('click', openConfirm);
document.getElementById('confirmBtn').addEventListener('click', placeOrder);
document.getElementById('cancelBtn').addEventListener('click', function () {
  document.getElementById('confirmDialog').close();
});
document.addEventListener('DOMContentLoaded', loadSummary);
