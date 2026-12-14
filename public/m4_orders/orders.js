'use strict';

let productNames = {};

async function loadOrders() {
  const tbody = document.getElementById('orderList');

  const res = await apiFetch('/api/orders');
  if (!res) return;

  if (res.status === 401) {
    showLoginMessage(tbody, 5);
    return;
  }

  if (!res.ok) {
    showBanner('Unable to load orders.');
    return;
  }

  const body = await res.json();
  tbody.innerHTML = '';

  if (body.data.length === 0) {
    tbody.innerHTML =
      `<tr><td colspan="5" class="empty">
        No orders yet. <a href="/m2_catalog/index.html">Start shopping</a>
      </td></tr>`;
    return;
  }

  body.data.forEach(function (order) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>#${order.id}</td>
      <td>${escapeHtml(formatDate(order.created_at))}</td>
      <td><span class="status">Placed</span></td>
      <td>$${money(order.total)}</td>
      <td><button type="button" onclick="showOrder(${order.id})">View</button></td>
    `;
    tbody.appendChild(row);
  });
}

async function showOrder(id) {
  hideBanner();

  const res = await apiFetch('/api/orders/' + id);
  if (!res) return;

  if (res.status === 403) {
    showBanner('You can only view your own orders.');
    return;
  }

  if (!res.ok) {
    showBanner('Order #' + id + ' was not found.');
    return;
  }

  const order = await res.json();

  document.getElementById('detailId').textContent = order.id;
  document.getElementById('detailDate').textContent = formatDate(order.created_at);
  document.getElementById('orderTotal').textContent = money(order.total);

  const items = document.getElementById('detailItems');
  items.innerHTML = '';

  order.items.forEach(function (item) {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(productName(productNames, item.product_id))}</td>
      <td>${item.qty}</td>
      <td>$${money(item.unit_price)}</td>
      <td>$${money(item.unit_price * item.qty)}</td>
    `;
    items.appendChild(row);
  });

  document.getElementById('detailDialog').showModal();
}

async function startPage() {
  productNames = await loadProductNames();
  await loadOrders();

  const id = new URLSearchParams(window.location.search).get('id');
  if (id) {
    showOrder(Number(id));
  }
}

document.getElementById('closeDetail').addEventListener('click', function () {
  document.getElementById('detailDialog').close();
});
document.addEventListener('DOMContentLoaded', startPage);
