class TransactionService {
  constructor() {
    this.transactions = [];
    this.init();
  }

  init() {
    // Обработчик формы транзакции
    document.getElementById('transaction-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveTransaction();
    });

    // Обработчик кнопки добавления транзакции
    document.getElementById('add-transaction-btn').addEventListener('click', () => {
      this.openTransactionModal();
    });

    // Обработчик закрытия модального окна
    document.querySelector('#transaction-modal .close').addEventListener('click', () => {
      this.closeTransactionModal();
    });

    // Обработчики фильтров
    document.getElementById('category-filter').addEventListener('change', () => {
      this.filterTransactions();
    });

    document.getElementById('date-filter').addEventListener('change', () => {
      this.filterTransactions();
    });

    // Загружаем транзакции при инициализации
    this.loadTransactions();
  }

  async loadTransactions() {
    try {
      const response = await fetch('/api/transactions', {
        headers: {
          'Authorization': `Bearer ${authService.getToken()}`
        }
      });

      if (response.ok) {
        this.transactions = await response.json();
        this.renderTransactions();
        this.updateSummary();
        chartService.updateChart(this.transactions);
      } else {
        console.error('Ошибка загрузки транзакций');
      }
    } catch (error) {
      console.error('Ошибка соединения:', error);
      // Используем кэшированные данные при офлайн режиме
      this.loadFromCache();
    }
  }

  async saveTransaction() {
    const id = document.getElementById('transaction-id').value;
    const type = document.getElementById('transaction-type').value;
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const category = document.getElementById('transaction-category').value;
    const date = document.getElementById('transaction-date').value;
    const description = document.getElementById('transaction-description').value;

    const transaction = {
      type,
      amount,
      category,
      date,
      description
    };

    try {
      let response;
      if (id) {
        // Обновление существующей транзакции
        response = await fetch(`/api/transactions/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authService.getToken()}`
          },
          body: JSON.stringify(transaction)
        });
      } else {
        // Создание новой транзакции
        response = await fetch('/api/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authService.getToken()}`
          },
          body: JSON.stringify(transaction)
        });
      }

      if (response.ok) {
        this.closeTransactionModal();
        this.loadTransactions(); // Перезагружаем список
      } else {
        alert('Ошибка сохранения транзакции');
      }
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      alert('Ошибка соединения с сервером');
    }
  }

  async deleteTransaction(id) {
    if (!confirm('Вы уверены, что хотите удалить эту транзакцию?')) return;

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authService.getToken()}`
        }
      });

      if (response.ok) {
        this.loadTransactions(); // Перезагружаем список
      } else {
        alert('Ошибка удаления транзакции');
      }
    } catch (error) {
      console.error('Ошибка удаления:', error);
      alert('Ошибка соединения с сервером');
    }
  }

  openTransactionModal(transaction = null) {
    document.getElementById('transaction-modal').style.display = 'block';

    if (transaction) {
      // Редактирование существующей транзакции
      document.getElementById('modal-title').textContent = 'Редактировать транзакцию';
      document.getElementById('transaction-id').value = transaction.id;
      document.getElementById('transaction-type').value = transaction.type;
      document.getElementById('transaction-amount').value = transaction.amount;
      document.getElementById('transaction-category').value = transaction.category;
      document.getElementById('transaction-date').value = transaction.date;
      document.getElementById('transaction-description').value = transaction.description || '';
    } else {
      // Создание новой транзакции
      document.getElementById('modal-title').textContent = 'Новая транзакция';
      document.getElementById('transaction-form').reset();
      document.getElementById('transaction-id').value = '';
      document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
    }
  }

  closeTransactionModal() {
    document.getElementById('transaction-modal').style.display = 'none';
  }

  renderTransactions(transactions = this.transactions) {
    const listElement = document.getElementById('transactions-list');
    listElement.innerHTML = '';

    if (transactions.length === 0) {
      listElement.innerHTML = '<li class="no-transactions">Транзакции не найдены</li>';
      return;
    }

    transactions.forEach(transaction => {
      const li = document.createElement('li');
      li.className = 'transaction-item';
      li.innerHTML = `
        <div class="transaction-details">
          <div class="transaction-category">${transaction.category}</div>
          <div class="transaction-description">${transaction.description || ''}</div>
          <div class="transaction-date">${transaction.date}</div>
        </div>
        <div class="transaction-amount ${transaction.type}">
          ${transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)} ₽
        </div>
        <div class="transaction-actions">
          <button class="edit-btn" data-id="${transaction.id}">✏️</button>
          <button class="delete-btn" data-id="${transaction.id}">🗑️</button>
        </div>
      `;
      listElement.appendChild(li);
    });

    // Добавляем обработчики событий для кнопок
    document.querySelectorAll('.edit-btn').forEach(button => {
      button.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        const transaction = this.transactions.find(t => t.id == id);
        this.openTransactionModal(transaction);
      });
    });

    document.querySelectorAll('.delete-btn').forEach(button => {
      button.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        this.deleteTransaction(id);
      });
    });
  }

  filterTransactions() {
    const categoryFilter = document.getElementById('category-filter').value;
    const dateFilter = document.getElementById('date-filter').value;

    let filtered = this.transactions;

    if (categoryFilter) {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }

    if (dateFilter) {
      filtered = filtered.filter(t => t.date.startsWith(dateFilter));
    }

    this.renderTransactions(filtered);
    this.updateSummary(filtered);
    chartService.updateChart(filtered);
  }

  updateSummary(transactions = this.transactions) {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById('total-income').textContent = `${totalIncome.toFixed(2)} ₽`;
    document.getElementById('total-expense').textContent = `${totalExpense.toFixed(2)} ₽`;
    document.getElementById('balance').textContent = `${balance.toFixed(2)} ₽`;

    // Цвет баланса зависит от значения
    const balanceElement = document.getElementById('balance');
    if (balance >= 0) {
      balanceElement.style.color = '#4CAF50';
    } else {
      balanceElement.style.color = '#f44336';
    }
  }

  loadFromCache() {
    // Здесь можно реализовать загрузку из IndexedDB или localStorage
    console.log('Загрузка из кэша...');
  }
}

// Инициализация сервиса транзакций
const transactionService = new TransactionService();
