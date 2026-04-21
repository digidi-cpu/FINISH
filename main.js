document.addEventListener("DOMContentLoaded", () => {
    // 1. Инициализируем Telegram Web App
    const tg = window.Telegram.WebApp;
    tg.expand(); // Расширяем на весь экран
    
    // Получаем имя пользователя для приветствия
    const user = tg.initDataUnsafe?.user;
    const userName = user ? (user.username || user.first_name) : 'Player';

    // Константы твоего проекта
    const API_BASE_URL = 'https://math-game-production-f196.up.railway.app';
    const CHANNEL_URL = 'https://t.me/digit_community';

    // 2. Функция запроса данных с сервера
    async function fetchResults() {
        try {
            const response = await fetch(`${API_BASE_URL}/api/user/me/season-results`, {
                method: 'GET',
                headers: {
                    // Передаем токен для функции requireTelegramSigned на сервере
                    'X-Telegram-Init-Data': tg.initData || '' 
                }
            });

            if (!response.ok) {
                throw new Error(`Server responded with status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Fetch error:', error);
            return { status: "error" };
        }
    }

    // 3. Основная логика инициализации экрана
    async function init() {
        const result = await fetchResults();
        
        if (result.status === "success") {
            const data = result.data;
            
            // Скрываем лоадер и показываем основную карточку
            document.getElementById('loading').classList.remove('active');
            document.getElementById('result-screen').classList.add('active');

            // Обновляем текстовые поля
            document.getElementById('player-name').textContent = `@${userName}`;
            document.getElementById('ticket-count').textContent = `${data.totalTickets}`;
            
            // Логика отображения номеров (диапазона)
            const rangeElement = document.getElementById('ticket-range');
            if (data.globalStartNumber === 0 && data.globalEndNumber === 0) {
                // Если ты еще не запустил скрипт заморозки (force-freeze)
                rangeElement.textContent = "Calculating...";
            } else {
                // Если номера уже выданы
                rangeElement.textContent = `#${data.globalStartNumber} — #${data.globalEndNumber}`;
            }

            // Настройка кнопки и призыва к действию
            const actionText = document.getElementById('action-text');
            const actionBtn = document.getElementById('action-btn');

            if (data.isDrawFinished) {
                // ФАЗА 3: Розыгрыш прошел
                actionText.textContent = "The draw is over! Check if you won:";
                actionBtn.textContent = "🔍 CHECK RESULTS";
                // Ссылка на пост с итогами (замени на реальный ID поста в будущем)
                actionBtn.onclick = () => tg.openTelegramLink(`${CHANNEL_URL}`); 
            } else {
                // ФАЗА 2: Ожидание стрима
                actionText.textContent = "Keep these numbers for the live draw!";
                actionBtn.textContent = "📺 WATCH STREAM";
                actionBtn.onclick = () => tg.openTelegramLink(CHANNEL_URL);
            }
        } else {
            // Если сервер недоступен или ошибка авторизации
            document.getElementById('loading').innerHTML = `
                <div style="color:#ff4f4f; padding: 20px;">
                    <p>Error loading results.</p>
                    <p style="font-size: 12px; margin-top:10px; opacity: 0.7;">
                        Please make sure you are opening this via Telegram and the server is online.
                    </p>
                </div>
            `;
        }
    }

    init();
});
