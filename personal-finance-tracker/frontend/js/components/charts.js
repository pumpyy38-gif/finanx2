class ChartService {
  constructor() {
    this.chart = null;
    this.init();
  }

  init() {
    const ctx = document.getElementById('finance-chart').getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Доходы',
          backgroundColor: '#4CAF50',
          data: []
        }, {
          label: 'Расходы',
          backgroundColor: '#f44336',
          data: []
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return value + ' ₽';
              }
            }
          }
        }
      }
    });
  }

  updateChart(transactions) {
    // Группируем транзакции по месяцам
    const monthlyData = {};

    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = { income: 0, expense: 0 };
      }
      
      if (transaction.type === 'income') {
        monthlyData[monthYear].income += transaction.amount;
      } else {
        monthlyData[monthYear].expense += transaction.amount;
      }
    });

    // Подготавливаем данные для графика
    const labels = Object.keys(monthlyData).sort();
    const incomeData = labels.map(label => monthlyData[label].income);
    const expenseData = labels.map(label => monthlyData[label].expense);

    // Преобразуем метки в более читаемый формат
    const formattedLabels = labels.map(label => {
      const [year, month] = label.split('-');
      const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 
                          'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
      return `${monthNames[parseInt(month) - 1]} ${year}`;
    });

    // Обновляем график
    this.chart.data.labels = formattedLabels;
    this.chart.data.datasets[0].data = incomeData;
    this.chart.data.datasets[1].data = expenseData;
    this.chart.update();
  }
}

// Инициализация сервиса графиков
const chartService = new ChartService();
