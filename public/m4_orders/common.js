'use strict';

function money(value) {
  return Number(value).toFixed(2);
}

function formatDate(iso) {
  const date = new Date(iso);
  if (isNaN(date)) return iso;
  return date.toLocaleString();
}

async function loadProductNames() {
  const names = {};
  const res = await apiFetch('/api/catalog/products');
  if (!res || !res.ok) return names;

  const body = await res.json();
  body.data.forEach(function (product) {
    names[product.id] = product.name;
  });
  return names;
}

function productName(names, id) {
  return names[id] ? names[id] : 'Product #' + id;
}

function showLoginMessage(tbody, columns) {
  showBanner('Please log in first.');
  tbody.innerHTML =
    `<tr><td colspan="${columns}" class="empty">
      You are not logged in. <a href="/m1_auth/index.html">Log in</a>
    </td></tr>`;
}
