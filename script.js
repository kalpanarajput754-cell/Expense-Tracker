// Get the HTML elements that we need to use.
const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const transactionList = document.getElementById('transactionList');
const filterType = document.getElementById('filterType');
const formMessage = document.getElementById('formMessage');
const emptyMessage = document.getElementById('emptyMessage');
const clearAllButton = document.getElementById('clearAllButton');

// Read saved transactions from the browser. If there are none, use an empty list.
let transactions = JSON.parse(localStorage.getItem('myTransactions')) || [];

// Show today's date and put today's date in the form.
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString().split('T')[0];
dateInput.value = localDate;
dateInput.max = localDate;
document.getElementById('todayDate').textContent = today.toLocaleDateString('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric'
});

// Change a number into Indian rupees format.
const formatMoney = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2
  }).format(amount);
};

// Save transactions in browser storage.
const saveTransactions = () => {
  localStorage.setItem('myTransactions', JSON.stringify(transactions));
};

// Calculate and show income, expenses and balance.
const updateSummary = () => {
  const totalIncome = transactions
    .filter(item => item.type === 'income')
    .reduce((total, item) => total + item.amount, 0);

  const totalExpense = transactions
    .filter(item => item.type === 'expense')
    .reduce((total, item) => total + item.amount, 0);

  const balance = totalIncome - totalExpense;

  document.getElementById('totalIncome').textContent = formatMoney(totalIncome);
  document.getElementById('totalExpense').textContent = formatMoney(totalExpense);
  document.getElementById('balance').textContent = formatMoney(balance);
};

// Display transactions on the page.
const showTransactions = () => {
  transactionList.innerHTML = '';
  const selectedType = filterType.value;

  const filteredTransactions = transactions.filter(item => {
    return selectedType === 'all' || item.type === selectedType;
  });

  emptyMessage.style.display = filteredTransactions.length === 0 ? 'block' : 'none';
  if (transactions.length === 0) {
    emptyMessage.querySelector('h3').textContent = 'No transactions yet';
    emptyMessage.querySelector('p').textContent = 'Add your first income or expense to see it here.';
  } else if (filteredTransactions.length === 0) {
    emptyMessage.querySelector('h3').textContent = 'No matching transactions';
    emptyMessage.querySelector('p').textContent = 'Choose another filter to see your records.';
  }
  clearAllButton.style.display = transactions.length === 0 ? 'none' : 'inline-block';

  // Show the newest transaction first.
  filteredTransactions.slice().reverse().forEach(item => {
    const listItem = document.createElement('li');
    listItem.className = 'transaction-item';

    const symbol = item.type === 'income' ? '↙' : '↗';
    const sign = item.type === 'income' ? '+' : '-';
    const dateText = new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN');

    listItem.innerHTML = `
      <div class="transaction-symbol ${item.type}">${symbol}</div>
      <div class="transaction-info">
        <strong></strong>
        <small>${item.category} · ${dateText}</small>
      </div>
      <div class="transaction-right">
        <div class="transaction-amount ${item.type}">${sign}${formatMoney(item.amount)}</div>
        <button class="delete-button" type="button" data-id="${item.id}">Delete</button>
      </div>
    `;

    // Add the description as text so user input is displayed safely.
    listItem.querySelector('.transaction-info strong').textContent = item.description;
    transactionList.appendChild(listItem);
  });
};

// Add a new transaction when the form is submitted.
transactionForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (description === '' || !Number.isFinite(amount) || amount <= 0 || date === '') {
    formMessage.textContent = 'Please enter a description, a valid amount and a date.';
    formMessage.style.color = '#df5260';
    return;
  }

  const newTransaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: typeInput.value,
    category: categoryInput.value,
    date: date
  };

  transactions.push(newTransaction);
  saveTransactions();
  updateSummary();
  showTransactions();

  transactionForm.reset();
  dateInput.value = localDate;
  formMessage.textContent = 'Transaction added successfully!';
  formMessage.style.color = '#15966a';
  descriptionInput.focus();
});

// Filter the transaction list.
filterType.addEventListener('change', showTransactions);

// Delete one transaction. The button's data-id tells us which one to remove.
transactionList.addEventListener('click', (event) => {
  if (event.target.classList.contains('delete-button')) {
    const transactionId = Number(event.target.dataset.id);
    transactions = transactions.filter(item => item.id !== transactionId);
    saveTransactions();
    updateSummary();
    showTransactions();
  }
});

// Remove all transactions after asking the user.
clearAllButton.addEventListener('click', () => {
  const shouldClear = confirm('Are you sure you want to delete all transactions?');
  if (shouldClear) {
    transactions = [];
    saveTransactions();
    updateSummary();
    showTransactions();
    formMessage.textContent = 'All transactions have been cleared.';
  }
});

// Show saved data when the website opens.
updateSummary();
showTransactions();
