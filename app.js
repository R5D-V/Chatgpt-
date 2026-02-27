const state = {
  meterId: '',
  units: 50,
  drainRate: 1.2,
  cardSaved: false,
  autoTopUpAmount: 5000,
  notifications: [
    { text: 'Welcome! Connect your meter to begin tracking.', level: 'info' }
  ]
};

const meterIdEl = document.getElementById('meterId');
const connectMeterBtn = document.getElementById('connectMeterBtn');
const meterStatus = document.getElementById('meterStatus');
const cardNumberEl = document.getElementById('cardNumber');
const autoAmountEl = document.getElementById('autoAmount');
const saveCardBtn = document.getElementById('saveCardBtn');
const cardStatus = document.getElementById('cardStatus');
const unitsValue = document.getElementById('unitsValue');
const drainRateEl = document.getElementById('drainRate');
const timeLeftEl = document.getElementById('timeLeft');
const topUpAmountEl = document.getElementById('topUpAmount');
const topUpBtn = document.getElementById('topUpBtn');
const notificationsEl = document.getElementById('notifications');

const nairaToUnits = (amount) => amount / 100;

function formatTimeLeft(hours) {
  if (!Number.isFinite(hours) || hours <= 0) return '0h 0m';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

function addNotification(text, level = 'info') {
  state.notifications.unshift({ text, level });
  state.notifications = state.notifications.slice(0, 8);
  renderNotifications();
}

function checkLowUnitAlerts() {
  if (state.units <= 5) {
    addNotification('Critical: Your NEPA unit is very low. Top up now!', 'danger');
  } else if (state.units <= 15) {
    addNotification('Warning: Your NEPA unit is getting low.', 'warn');
  }
}

function renderNotifications() {
  notificationsEl.innerHTML = '';
  state.notifications.forEach((note) => {
    const li = document.createElement('li');
    li.textContent = note.text;
    if (note.level === 'warn') li.classList.add('warn');
    if (note.level === 'danger') li.classList.add('danger');
    notificationsEl.appendChild(li);
  });
}

function render() {
  unitsValue.textContent = `${state.units.toFixed(1)} kWh`;
  const timeLeft = state.units / state.drainRate;
  timeLeftEl.textContent = formatTimeLeft(timeLeft);

  meterStatus.textContent = state.meterId
    ? `Connected to meter: ${state.meterId}`
    : 'No meter connected yet.';

  cardStatus.textContent = state.cardSaved
    ? `Card connected. Auto top-up set to ₦${state.autoTopUpAmount.toLocaleString()}.`
    : 'Card not connected.';
}

connectMeterBtn.addEventListener('click', () => {
  const meterId = meterIdEl.value.trim();
  if (!meterId) {
    addNotification('Please enter a valid meter ID before connecting.', 'warn');
    return;
  }
  state.meterId = meterId;
  addNotification(`Meter connected successfully (${meterId}).`);
  render();
});

saveCardBtn.addEventListener('click', () => {
  const card = cardNumberEl.value.trim();
  const autoAmount = Number(autoAmountEl.value);

  if (!card || card.length < 4) {
    addNotification('Please enter a valid card number.', 'warn');
    return;
  }

  if (!autoAmount || autoAmount < 100) {
    addNotification('Auto top-up amount should be at least ₦100.', 'warn');
    return;
  }

  state.cardSaved = true;
  state.autoTopUpAmount = autoAmount;
  addNotification('Card saved. Auto top-up is active.');
  render();
});

drainRateEl.addEventListener('input', () => {
  const rate = Number(drainRateEl.value);
  if (rate > 0) {
    state.drainRate = rate;
    render();
  }
});

topUpBtn.addEventListener('click', () => {
  const amount = Number(topUpAmountEl.value);

  if (!amount || amount < 100) {
    addNotification('Top-up amount should be at least ₦100.', 'warn');
    return;
  }

  const addedUnits = nairaToUnits(amount);
  state.units += addedUnits;
  addNotification(`Top-up successful: ₦${amount.toLocaleString()} added (${addedUnits.toFixed(1)} kWh).`);
  render();
});

setInterval(() => {
  state.units = Math.max(0, state.units - state.drainRate / 60);

  if (state.cardSaved && state.units <= 10) {
    const autoUnits = nairaToUnits(state.autoTopUpAmount);
    state.units += autoUnits;
    addNotification(`Auto top-up triggered: ₦${state.autoTopUpAmount.toLocaleString()} (${autoUnits.toFixed(1)} kWh).`);
  }

  checkLowUnitAlerts();
  render();
}, 60_000);

renderNotifications();
render();
