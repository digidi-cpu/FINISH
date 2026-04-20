document.addEventListener("DOMContentLoaded", () => {
    // 1. Инициализируем Telegram Web App
    const tg = window.Telegram.WebApp;
    tg.expand(); // Расширяем на весь экран
    
    // Получаем ID пользователя (если открыто не в ТГ, используем тестовый)
    const user = tg.initDataUnsafe?.user;
    const userId = user ? user.id : 'test_12345';
    const userName = user ? user.username : 'Hacker';

    // 2. Функция запроса к твоему API (пока симуляция)
    async function fetchResults(id) {
        // Здесь в будущем будет твой реальный fetch к серверу:
        // const response = await fetch(`https://api.tvoy-server.com/season-results?userId=${id}`);
        // return await response.json();

        // А пока имитируем задержку сети 1.5 секунды и отдаем фейковые данные
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    status: "success",
                    data: {
                        totalTickets: 42,
                        globalStartNumber: 1050,
                        globalEndNumber: 1091,
                        // ФЛАГ: false = ждем розыгрыша, true = розыгрыш прошел
                        isDrawFinished: false, 
                        channelUrl: "https://t.me/digit_community"
                    }
                });
            }, 1500);
        });
    }

    // 3. Отрисовка интерфейса
    async function init() {
        const dataResponse = await fetchResults(userId);
        
        if (dataResponse.status === "success") {
            const data = dataResponse.data;
            
            // Скрываем лоадер, показываем карточку
            document.getElementById('loading').classList.remove('active');
            document.getElementById('result-screen').classList.add('active');

            // Заполняем данные
            document.getElementById('player-name').textContent = `@${userName}`;
            document.getElementById('ticket-count').textContent = `${data.totalTickets}`;
            document.getElementById('ticket-range').textContent = `#${data.globalStartNumber} — #${data.globalEndNumber}`;

            // Логика состояния кнопки
            const actionText = document.getElementById('action-text');
            const actionBtn = document.getElementById('action-btn');

            if (data.isDrawFinished) {
                actionText.textContent = "The draw is over! Check the winners list:";
                actionBtn.textContent = "🔍 CHECK RESULTS";
                // Ссылка на конкретный пост с результатами
                actionBtn.onclick = () => tg.openTelegramLink("https://t.me/digit_community/123");
            } else {
                actionText.textContent = "Save these numbers! Live stream starts soon:";
                actionBtn.textContent = "📺 WATCH STREAM";
                // Ссылка просто на канал
                actionBtn.onclick = () => tg.openTelegramLink(data.channelUrl);
            }
        } else {
            // Обработка ошибки
            document.getElementById('loading').innerHTML = '<p style="color:#ff3333">Error loading data</p>';
        }
    }

    // Запускаем
    init();
});
