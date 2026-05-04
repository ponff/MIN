# 🚀 Руководство по запуску обновленного Frontend

## Требования

- Node.js v14+
- npm или yarn
- Backend сервер должен быть запущен на `localhost:8000`
- WebSocket поддержка для чатов и звонков

## Установка зависимостей

```bash
cd front
npm install
```

## Запуск разработочного сервера

```bash
npm start
```

Приложение откроется на `http://localhost:3000`

## Новые зависимости (если потребуются)

Для полной поддержки WebRTC и криптографии в future версиях:

```bash
# Для WebRTC
npm install simple-peer

# Для криптографии (E2EE)
npm install tweetnacl-js

# Для уведомлений
npm install react-toastify
```

## Проверка функционала

### 1. Layout ✅
- Откройте приложение
- Проверьте, что окно чата и список контактов отображаются в одной строке без переполнения

### 2. Создание группового чата ✅
- Нажмите "+ Group Chat"
- Введите название группы
- Выберите несколько пользователей
- Нажмите "Create Chat"

### 3. Управление группой ✅
- Откройте групповой чат
- Нажмите кнопку 👥
- Увидите список участников с возможностью удаления

### 4. Поиск ✅
- В левой панели введите в поле поиска название чата или имя пользователя
- Увидите результаты в реальном времени

### 5. Звонки ✅
- Откройте чат
- Нажмите ☎️ (аудио) или 📹 (видео)
- Откроется окно звонка внизу справа

### 6. Профили ✅
- В сообщении кликните на ник пользователя
- Откроется модальное окно с профилем

### 7. Индикатор печати ✅
- Начните печатать сообщение
- В другом окне (если открыт чат) увидите "пользователь печатает..."

### 8. Статусы сообщений ✅
- Отправьте сообщение
- Увидите галочку (sent), затем двойную галочку (delivered/read)

## Структура API endpoints, используемых в frontend

```
GET    /api/chats/                          - Список чатов
POST   /api/chats/                          - Создать чат
POST   /api/chats/create_private_chat/      - Создать приватный чат
POST   /api/chats/{id}/add_member/          - Добавить участника
POST   /api/chats/{id}/remove_member/       - Удалить участника

GET    /api/messages/?chat={id}             - Получить сообщения
POST   /api/messages/                       - Отправить сообщение
PATCH  /api/messages/{id}/                  - Редактировать сообщение
DELETE /api/messages/{id}/                  - Удалить сообщение
POST   /api/messages/{id}/mark_as_read/     - Отметить как прочитано

POST   /api/calls/initiate_call/            - Инициировать звонок
PATCH  /api/calls/{id}/start_call/          - Начать звонок
PATCH  /api/calls/{id}/end_call/            - Завершить звонок
PATCH  /api/calls/{id}/reject_call/         - Отклонить звонок

GET    /api/users/                          - Список пользователей
GET    /api/users/{id}/                     - Информация о пользователе

WebSocket: ws://localhost/ws/chat/{id}/     - Реал-тайм чат
```

## Возможные проблемы и решения

### WebSocket не подключается
- Убедитесь, что backend сервер запущен
- Проверьте CORS и WebSocket settings в Django

### Звонки не работают
- Требуется TURN сервер для работы через NAT
- WebRTC требует SSL в production

### Поиск не работает
- Убедитесь, что чаты загрузились
- Проверьте консоль на ошибки

### Индикатор печати не показывается
- WebSocket должен быть подключен
- Проверьте network tab в DevTools

## Полезные команды

```bash
# Очистить node_modules и переустановить
rm -rf node_modules package-lock.json
npm install

# Запустить с очисткой кэша
npm start -- --reset-cache

# Сборка для production
npm run build

# Проверить синтаксис (если есть ESLint)
npm run lint
```

## Environment переменные (если нужны)

Создайте файл `.env` в `front/` папке:

```env
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_WS_URL=ws://localhost/ws
```

Используйте их в коде:
```javascript
const API_URL = process.env.REACT_APP_API_URL || '/api';
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost/ws';
```

## Документация компонентов

- [Frontend Updates](./FRONTEND_UPDATES.md) - Полная документация всех функций
- `src/components/` - Все React компоненты с комментариями
- `src/styles/` - CSS файлы для каждого компонента

## Поддержка

Если у вас возникают проблемы:
1. Проверьте консоль браузера (F12)
2. Проверьте Network tab для видения API вызовов
3. Проверьте backend логи
4. Убедитесь, что все зависимости установлены

---

**Версия**: 2.0  
**Последнее обновление**: 2 мая 2026
