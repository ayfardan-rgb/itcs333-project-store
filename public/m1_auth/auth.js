'use strict';

async function loadCurrentUser() {
  const res = await apiFetch('/api/auth/me');

  if (!res) return;

  if (res.status === 401) {
    showLoggedOut();
    return;
  }

  const body = await res.json();

  if (!res.ok) {
    showError(body.error || 'Unable to load current user.');
    return;
  }

  showLoggedIn(body);
}

function showLoggedIn(user) {
  const loginSection = document.getElementById('login-section');
  const registerSection = document.getElementById('register-section');
  const logoutSection = document.getElementById('logout-section');
  const username = document.getElementById('current-username');
  const adminLink = document.getElementById('admin-link');

  if (loginSection) {
    loginSection.style.display = 'none';
  }

  if (registerSection) {
    registerSection.style.display = 'none';
  }

  if (logoutSection) {
    logoutSection.style.display = 'block';
  }

  if (username) {
    username.textContent = user.username;
  }

  if (adminLink) {
    adminLink.style.display = 'none';

    if (Number(user.is_admin) === 1) {
      adminLink.style.display = 'inline';
    }
  }
}

function showLoggedOut() {
  const loginSection = document.getElementById('login-section');
  const registerSection = document.getElementById('register-section');
  const logoutSection = document.getElementById('logout-section');
  const adminLink = document.getElementById('admin-link');

  if (loginSection) {
    loginSection.style.display = 'block';
  }

  if (registerSection) {
    registerSection.style.display = 'block';
  }

  if (logoutSection) {
    logoutSection.style.display = 'none';
  }

  if (adminLink) {
    adminLink.style.display = 'none';
  }
}

function showError(message) {
  const banner = document.getElementById('error-banner');

  if (!banner) return;

  banner.textContent = message;
  banner.style.display = 'block';
}

function hideError() {
  const banner = document.getElementById('error-banner');

  if (!banner) return;

  banner.textContent = '';
  banner.style.display = 'none';
}

document.addEventListener('DOMContentLoaded', function () {

  const registerForm = document.getElementById('register-form');

  if (registerForm) {
    registerForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      hideError();

      const username = document.getElementById('register-username').value;
      const password = document.getElementById('register-password').value;

      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username,
          password: password
        })
      });

      if (!res) return;

      const body = await res.json();

      if (!res.ok) {
        showError(body.error || 'Registration failed.');
        return;
      }

      window.location.href = 'index.html';
    });
  }

  const loginForm = document.getElementById('login-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      hideError();

      const username = document.getElementById('login-username').value;
      const password = document.getElementById('login-password').value;

      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username,
          password: password
        })
      });

      if (!res) return;

      const body = await res.json();

      if (!res.ok) {
        showError(body.error || 'Login failed.');
        return;
      }

      loginForm.reset();

      await loadCurrentUser();
    });
  }

  const logoutButton = document.getElementById('logout-button');

  if (logoutButton) {
    logoutButton.addEventListener('click', async function () {
      hideError();

      const res = await apiFetch('/api/auth/logout', {
        method: 'POST'
      });

      if (!res) return;

      const body = await res.json();

      if (!res.ok) {
        showError(body.error || 'Logout failed.');
        return;
      }

      showLoggedOut();
    });
  }

  loadCurrentUser();
});