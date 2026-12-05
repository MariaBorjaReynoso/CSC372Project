/*
  Name: Maria Reynoso
  Date: 12.04.2026
  CSC 372-01

  Client side JavaScript for TabbyTrack. Handles login, subscription CRUD,
  totals calculation, and live currency conversion.
*/

let currentUser = null;
let currentActiveTotal = 0;

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('auth-form').addEventListener('submit', handleLogin);
  document.getElementById('register-btn').addEventListener('click', handleRegister);
  document.getElementById('logout-btn').addEventListener('click', handleLogout);
  document.getElementById('add-sub-form').addEventListener('submit', handleAddSubscription);
  document.getElementById('filter-category').addEventListener('change', loadSubscriptions);
  document.getElementById('currency-select').addEventListener('change', updateConvertedTotal);
});

/**
 * Logs in the user via POST /api/auth/login.
 * @param {Event} event - Form submit event
 * @return {Promise<void>}
 */
async function handleLogin(event) {
  event.preventDefault();
  let username = document.getElementById('username-input').value;
  let password = document.getElementById('password-input').value;
  let feedback = document.getElementById('auth-feedback');

  try {
    let response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    let data = await response.json();

    if (!response.ok) {
      feedback.textContent = data.error || 'Login failed.';
      return;
    }

    currentUser = data;
    feedback.textContent = '';
    showDashboard();
  } catch (err) {
    console.error(err);
    feedback.textContent = 'Network error during login.';
  }
}

/**
 * Registers a new user via POST /api/auth/register.
 * @return {Promise<void>}
 */
async function handleRegister() {
  let username = document.getElementById('username-input').value;
  let password = document.getElementById('password-input').value;
  let feedback = document.getElementById('auth-feedback');

  if (!username || !password) {
    feedback.textContent = 'Enter a username and password first.';
    return;
  }

  try {
    let response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    let data = await response.json();

    if (!response.ok) {
      feedback.textContent = data.error || 'Registration failed.';
      return;
    }

    currentUser = data;
    feedback.textContent = '';
    showDashboard();
  } catch (err) {
    console.error(err);
    feedback.textContent = 'Network error during registration.';
  }
}

/**
 * Shows the main dashboard after login and loads the user's subscriptions.
 * @return {void}
 */
function showDashboard() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('dashboard-section').classList.remove('hidden');
  document.getElementById('welcome-heading').textContent = `Welcome, ${currentUser.username}!`;
  loadSubscriptions();
}

/**
 * Logs out the current user and returns to the login card.
 * @return {void}
 */
function handleLogout() {
  currentUser = null;
  document.getElementById('auth-form').reset();
  document.getElementById('dashboard-section').classList.add('hidden');
  document.getElementById('auth-section').classList.remove('hidden');
}

/**
 * Fetches subscriptions from GET /api/subscriptions and renders them.
 * @return {Promise<void>}
 */
async function loadSubscriptions() {
  if (!currentUser) {
    return;
  }

  let category = document.getElementById('filter-category').value;
  let url = `/api/subscriptions?userId=${encodeURIComponent(currentUser.id)}&category=${encodeURIComponent(category)}`;

  try {
    let response = await fetch(url);
    let data = await response.json();
    let listContainer = document.getElementById('subscriptions-list');
    listContainer.replaceChildren();

    let activeSum = 0;

    if (data.subscriptions.length === 0) {
      let emptyMsg = document.createElement('p');
      emptyMsg.textContent = 'No subscriptions found yet. Add one above!';
      listContainer.appendChild(emptyMsg);
    }

    for (let item of data.subscriptions) {
      let cost = parseFloat(item.monthly_cost);
      if (item.active) {
        activeSum += cost;
      }

      let card = document.createElement('div');
      card.className = 'sub-item';

      let badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = `${item.category} • ${item.active ? 'Active' : 'Paused'}`;

      let title = document.createElement('p');
      title.textContent = `${item.service_name} — $${cost.toFixed(2)}/mo (Renews on day ${item.renewal_day})`;

      let btnRow = document.createElement('div');
      btnRow.className = 'button-row';

      let toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.textContent = item.active ? 'Pause' : 'Resume';
      toggleBtn.addEventListener('click', () => toggleSubscriptionStatus(item));

      let deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => deleteSubscriptionItem(item.id));

      btnRow.appendChild(toggleBtn);
      btnRow.appendChild(deleteBtn);

      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(btnRow);
      listContainer.appendChild(card);
    }

    currentActiveTotal = activeSum;
    document.getElementById('monthly-total-text').textContent =
      `Active Monthly Total: $${activeSum.toFixed(2)} USD`;
    document.getElementById('yearly-total-text').textContent =
      `Estimated Yearly Total: $${(activeSum * 12).toFixed(2)} USD`;
    updateConvertedTotal();
  } catch (err) {
    console.error(err);
  }
}

/**
 * Adds a new subscription via POST /api/subscriptions.
 * @param {Event} event - Form submit event
 * @return {Promise<void>}
 */
async function handleAddSubscription(event) {
  event.preventDefault();
  let serviceName = document.getElementById('service-name').value;
  let category = document.getElementById('sub-category').value;
  let monthlyCost = document.getElementById('monthly-cost').value;
  let renewalDay = document.getElementById('renewal-day').value;
  let feedback = document.getElementById('form-feedback');

  try {
    let response = await fetch('/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        serviceName,
        category,
        monthlyCost,
        renewalDay
      })
    });
    let data = await response.json();

    if (!response.ok) {
      feedback.className = 'error-text';
      feedback.textContent = data.error || 'Could not add subscription.';
      return;
    }

    feedback.className = 'success-text';
    feedback.textContent = `Added ${data.service_name}!`;
    document.getElementById('add-sub-form').reset();
    loadSubscriptions();
  } catch (err) {
    console.error(err);
  }
}

/**
 * Toggles a subscription between Active and Paused via PUT /api/subscriptions/:id.
 * @param {Object} item - Subscription object
 * @return {Promise<void>}
 */
async function toggleSubscriptionStatus(item) {
  try {
    await fetch(`/api/subscriptions/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceName: item.service_name,
        category: item.category,
        monthlyCost: item.monthly_cost,
        renewalDay: item.renewal_day,
        active: !item.active
      })
    });
    loadSubscriptions();
  } catch (err) {
    console.error(err);
  }
}

/**
 * Deletes a subscription via DELETE /api/subscriptions/:id.
 * @param {number} id - Subscription ID
 * @return {Promise<void>}
 */
async function deleteSubscriptionItem(id) {
  try {
    await fetch(`/api/subscriptions/${id}`, { method: 'DELETE' });
    loadSubscriptions();
  } catch (err) {
    console.error(err);
  }
}

/**
 * Converts the active monthly total into the chosen currency via GET /api/rates.
 * @return {Promise<void>}
 */
async function updateConvertedTotal() {
  let target = document.getElementById('currency-select').value;
  let display = document.getElementById('converted-total-text');

  if (target === 'USD') {
    display.textContent = '';
    return;
  }

  try {
    let response = await fetch(`/api/rates?to=${encodeURIComponent(target)}`);
    let data = await response.json();
    if (!response.ok) {
      display.textContent = '(Rate unavailable)';
      return;
    }

    let converted = (currentActiveTotal * data.rate).toFixed(2);
    display.textContent = `≈ ${converted} ${target}`;
  } catch (err) {
    console.error(err);
  }
}