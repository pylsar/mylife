# myLife

Личная CRM: TODO, календарь, топы (фильмы/сериалы/книги/игры).

## Стек

- **Клиент** (`client/`): Nuxt 4 (SPA) + Pinia + Ant Design Vue + TypeScript + SCSS
- **Сервер** (`server/`): Express 5 + better-sqlite3 + Zod + TypeScript
- **БД**: одна SQLite-база, таблицы под каждый модуль

## Структура

```
myLife/
├─ client/
│  └─ app/
│     ├─ layouts/crm.vue          # меню слева + контент справа
│     ├─ pages/                   # todo, calendar, tops/*
│     ├─ plugins/                 # antd, иконки
│     ├─ shared/                  # api, scss, общий store, конфиг навигации
│     └─ modules/todo/            # api, types, store, composables, components
└─ server/
   └─ src/
      ├─ config/                  # конфигурация (env)
      ├─ db/                      # подключение + миграции
      ├─ modules/todo/            # routes, controller, service, repository, schema
      └─ shared/                  # обработка ошибок
```

## Про базу данных

База **одна** — файл `server/data/mylife.db`. Каждый модуль получает свои
**таблицы** (todo: `todos`, `tags`, `todo_tags`), а не отдельную базу.
Новые модули добавляются новыми SQL-миграциями в `server/src/db/migrations/`.

## Запуск

```bash
# 1. Установить зависимости (оба пакета)
npm run install:all

# 2. Запустить клиент и сервер вместе
npm run dev
# клиент: http://localhost:3000
# сервер: http://localhost:3001

# Или по отдельности:
npm run dev:server
npm run dev:client
```

Перед первым запуском скопируйте `server/.env.example` в `server/.env`.

## API

| Метод  | Путь              | Описание                  |
| ------ | ----------------- | ------------------------- |
| GET    | /api/todos        | список (поиск/сортировка) |
| GET    | /api/todos/:id    | одна задача               |
| POST   | /api/todos        | создать                   |
| PATCH  | /api/todos/:id    | обновить                  |
| DELETE | /api/todos/:id    | удалить                   |
| GET    | /api/tags         | список тегов              |
| POST   | /api/tags         | создать тег               |
| DELETE | /api/tags/:id     | удалить тег               |

Query для списка: `search`, `tagId`, `completed`, `sortBy` (createdAt/updatedAt/priority), `sortDir` (asc/desc).
