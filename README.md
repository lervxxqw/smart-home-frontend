# SmartHome — Система моніторингу розумного будинку

Angular-додаток для моніторингу та керування розумним будинком. Підключений до Node.js бекенду через REST API та WebSocket.

## Запуск

```bash
# Термінал 1 — бекенд
cd ../../project-back/smart-home-api
npm install
npm start

# Термінал 2 — фронтенд
cd project-front/smart-home
npm install
npm start
```

Відкрийте http://localhost:4200

## Функціонал

- **Панель** — огляд статистики, кімнат, швидке керування пристроями
- **Пристрої** — список усіх пристроїв з фільтрами та перемикачами
- **Кімнати** — клімат по зонах та пристрої в кожній кімнаті
- **Енергія** — споживання, графік, топ споживачів
- **Сповіщення** — події системи з рівнями важливості

## Стек

- Angular 19 (standalone components, signals)
- Bootstrap 5 + Bootstrap Icons
- Node.js API (`project-back/smart-home-api`) + WebSocket-потік датчиків

## Структура

```
src/app/
  core/
    layout/          — основний layout з sidebar
    models/          — TypeScript інтерфейси
    services/        — SmartHomeService (HTTP + WebSocket)
  features/
    dashboard/
    devices/
    rooms/
    energy/
    alerts/
```

## API

Фронтенд проксує запити на `http://localhost:3000` через `proxy.conf.json`:

- `GET /api/rooms`, `/api/devices`, `/api/alerts`, `/api/energy`
- `PATCH /api/devices/:id/toggle`, `/api/alerts/:id/read`
- `ws://localhost:3000/ws` — live-оновлення датчиків кожні 5 сек
