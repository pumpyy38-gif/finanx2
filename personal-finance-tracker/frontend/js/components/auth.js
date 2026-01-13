class AuthService {
  constructor() {
    this.token = localStorage.getItem('token');
    this.init();
  }

  init() {
    // Переключение между формами входа и регистрации
    document.getElementById('login-tab').addEventListener('click', () => {
      this.switchTab('login');
    });

    document.getElementById('register-tab').addEventListener('click', () => {
      this.switchTab('register');
    });

    // Обработчики форм
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.login();
    });

    document.getElementById('register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.register();
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
      this.logout();
    });

    // Проверяем токен при загрузке
    if (this.token) {
      this.showMainScreen();
    } else {
      this.showAuthScreen();
    }
  }

  switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.form').forEach(f => f.classList.remove('active'));

    if (tab === 'login') {
      document.getElementById('login-tab').classList.add('active');
      document.getElementById('login-form').classList.add('active');
    } else {
      document.getElementById('register-tab').classList.add('active');
      document.getElementById('register-form').classList.add('active');
    }
  }

  async login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const data = await response.json();
        this.token = data.token;
        localStorage.setItem('token', this.token);
        this.showMainScreen();
      } else {
        alert('Ошибка входа. Проверьте данные.');
      }
    } catch (error) {
      console.error('Ошибка входа:', error);
      alert('Ошибка соединения с сервером');
    }
  }

  async register() {
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        alert('Регистрация успешна! Теперь вы можете войти.');
        this.switchTab('login');
      } else {
        alert('Ошибка регистрации. Возможно, такой email уже существует.');
      }
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      alert('Ошибка соединения с сервером');
    }
  }

  logout() {
    this.token = null;
    localStorage.removeItem('token');
    this.showAuthScreen();
  }

  showAuthScreen() {
    document.getElementById('auth-screen').classList.add('active');
    document.getElementById('main-screen').classList.remove('active');
  }

  showMainScreen() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('main-screen').classList.add('active');
    // Загружаем данные пользователя
    transactionService.loadTransactions();
  }

  getToken() {
    return this.token;
  }
}

// Инициализация сервиса аутентификации
const authService = new AuthService();