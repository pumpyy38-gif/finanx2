// Основной скрипт приложения
document.addEventListener('DOMContentLoaded', () => {
  console.log('Приложение загружено');
  
  // Добавляем обработчик клика вне модального окна для его закрытия
  window.addEventListener('click', (event) => {
    const modal = document.getElementById('transaction-modal');
    if (event.target === modal) {
      transactionService.closeTransactionModal();
    }
  });
  
  // Устанавливаем текущую дату в фильтр по умолчанию
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  document.getElementById('date-filter').value = currentMonth;
});
