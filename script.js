const form = document.getElementById('expense-form');
const titleInput = document.getElementById('expense-title');
const amountInput = document.getElementById('expense-amount');
const categoryInput = document.getElementById('expense-category');
const dateInput = document.getElementById('expense-date');
const tableBody = document.getElementById('expense-table-body');
const emptyState = document.getElementById('empty-state');
const message = document.getElementById('form-message');

let expenses = JSON.parse(localStorage.getItem('spendwise-expenses') || '[]');

const today = new Date();
dateInput.value = today.toISOString().slice(0, 10);
document.getElementById('today-label').textContent = today.toLocaleDateString('en-IN', {
  day: '2-digit', month: 'short', year: 'numeric'
});

function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2
  }).format(value);
}

function saveExpenses() {
  localStorage.setItem('spendwise-expenses', JSON.stringify(expenses));
}

function renderExpenses() {
  tableBody.innerHTML = '';
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  document.getElementById('total-amount').textContent = money(total);
  document.getElementById('transaction-count').textContent = expenses.length;
  document.getElementById('average-amount').textContent =
    money(expenses.length ? total / expenses.length : 0);
  document.getElementById('list-count').textContent =
    `${expenses.length} ${expenses.length === 1 ? 'item' : 'items'}`;
  document.getElementById('showing-label').textContent =
    `Showing ${expenses.length} expenses`;
  emptyState.hidden = expenses.length > 0;

  [...expenses].sort((a, b) => b.date.localeCompare(a.date)).forEach(item => {
    const row = document.createElement('tr');
    const safeTitle = document.createElement('td');
    safeTitle.textContent = item.title;
    const category = document.createElement('td');
    const tag = document.createElement('span');
    tag.className = 'category-tag';
    tag.textContent = item.category;
    category.appendChild(tag);
    const date = document.createElement('td');
    date.textContent = new Date(item.date + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
    const amount = document.createElement('td');
    amount.className = 'amount';
    amount.textContent = money(item.amount);
    const action = document.createElement('td');
    const remove = document.createElement('button');
    remove.className = 'delete-btn';
    remove.type = 'button';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${item.title}`);
    remove.addEventListener('click', () => deleteExpense(item.id));
    action.appendChild(remove);
    row.append(safeTitle, category, date, amount, action);
    tableBody.appendChild(row);
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (!title || !Number.isFinite(amount) || amount <= 0 || !dateInput.value) {
    message.textContent = 'Please enter valid expense details.';
    return;
  }
  expenses.push({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    title, amount, category: categoryInput.value, date: dateInput.value
  });
  saveExpenses();
  renderExpenses();
  form.reset();
  dateInput.value = today.toISOString().slice(0, 10);
  message.textContent = 'Expense added successfully!';
  titleInput.focus();
});

function deleteExpense(id) {
  expenses = expenses.filter(item => item.id !== id);
  saveExpenses();
  renderExpenses();
  message.textContent = 'Expense deleted.';
}

document.getElementById('clear-all').addEventListener('click', () => {
  if (!expenses.length) return;
  if (confirm('Delete all expenses? This cannot be undone.')) {
    expenses = [];
    saveExpenses();
    renderExpenses();
    message.textContent = 'All expenses cleared.';
  }
});

document.getElementById('add-expense-top').addEventListener('click', () => {
  titleInput.focus();
  document.querySelector('.form-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

renderExpenses();
