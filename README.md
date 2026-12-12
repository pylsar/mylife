# myLife

Личная CRM: TODO, календарь, топы (фильмы/сериалы/книги/игры).

## Стек

- **Клиент** (`client/`): Nuxt 4 (SPA) + Pinia + Ant Design Vue + TypeScript + SCSS
- **Сервер** (`server/`): Express 5 + better-sqlite3 + Zod + TypeScript
- **БД**: одна SQLite-база, таблицы под каждый модуль
- **Аутентификация**: логин/пароль из `.env` + сессия в httpOnly-cookie

## Структура

```
myLife/
├─ client/
│  └─ app/
│     ├─ layouts/crm.vue          # меню слева + контент справа
│     ├─ middleware/auth.global.ts# редирект на /login без сессии
│     ├─ pages/                   # login, todo, calendar, tops/*
│     ├─ plugins/                 # antd, иконки
│     ├─ shared/                  # api, scss, общий store, конфиг навигации
│     └─ modules/
│        ├─ auth/                 # api, types, store
│        ├─ todo/                 # api, types, store, composables, components
│        └─ calendar/             # api, types, store, composables, components
└─ server/
   └─ src/
      ├─ config/                  # конфигурация (env)
      ├─ db/                      # подключение + миграции
      ├─ modules/
      │  ├─ auth/                 # login, сессии, middleware защиты
      │  ├─ todo/                 # routes, controller, service, repository, schema
      │  └─ calendar/             # routes, controller, service, repository, schema
      └─ shared/                  # обработка ошибок
```

## Про базу данных

База **одна** — файл `server/data/mylife.db`. Каждый модуль получает свои
**таблицы** (todo: `todos`, `tags`, `todo_tags`; календарь: `events`;
auth: `sessions`), а не отдельную базу. Новые модули добавляются новыми
SQL-миграциями в `server/src/db/migrations/`.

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
Сервер читает `.env` автоматически (`--env-file-if-exists`).

## Аутентификация

- Вход по **одному общему логину/паролю**. Значения задаются в `server/.env`
  (`AUTH_LOGIN`, `AUTH_PASSWORD`) и **на клиент не попадают**.
- При успешном входе сервер выдаёт **сессию** и ставит httpOnly-cookie
  (`mylife_session`). Токен сессии хранится в БД только в виде SHA-256-хеша.
- **Все** прикладные роуты (`/api/todos`, `/api/events`, ...) закрыты
  middleware `requireAuth` — без валидной сессии отдают `401`.
- Вход «запоминается» на `SESSION_TTL_DAYS` дней (по умолчанию 30).
- Выход — кнопка «Выйти» в меню (`POST /api/auth/logout`).

Публичны только `GET /api/health` и `POST /api/auth/login`.

## API

### Аутентификация

| Метод | Путь              | Описание                    |
| ----- | ----------------- | --------------------------- |
| POST  | /api/auth/login   | вход (ставит cookie сессии) |
| POST  | /api/auth/logout  | выход                       |
| GET   | /api/auth/me      | текущий пользователь        |

### TODO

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

### Календарь

| Метод  | Путь             | Описание                       |
| ------ | ---------------- | ------------------------------ |
| GET    | /api/events      | список (опц. `from`/`to`)      |
| GET    | /api/events/:id  | одно событие                   |
| POST   | /api/events      | создать                        |
| PATCH  | /api/events/:id  | обновить                       |
| DELETE | /api/events/:id  | удалить                        |

Query для списка: `from`, `to` (формат `YYYY-MM-DD`, включительно).

## Развёртывание (VPS + HTTPS)

1. **Соберите оба пакета** на сервере:
   ```bash
   npm run install:all
   npm --prefix client run build
   npm --prefix server run build
   ```
2. **Настройте `server/.env`** для прода:
   ```
   NODE_ENV=production
   CORS_ORIGIN=https://ваш-домен.ru
   AUTH_LOGIN=kusov
   AUTH_PASSWORD=<ваш-пароль>
   COOKIE_SECURE=true
   ```
3. **Запустите** сервер (`npm --prefix server start`) и клиент
   (`npm --prefix client run preview`) под менеджером процессов (pm2/systemd).
4. **Reverse-proxy nginx** + бесплатный сертификат Let's Encrypt:
   ```nginx
   server {
     listen 443 ssl;
     server_name ваш-домен.ru;

     # сертификаты Let's Encrypt (certbot)
     ssl_certificate     /etc/letsencrypt/live/ваш-домен.ru/fullchain.pem;
     ssl_certificate_key /etc/letsencrypt/live/ваш-домен.ru/privkey.pem;

     location / {
       proxy_pass http://127.0.0.1:3000;      # Nuxt-клиент
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
     location /api/ {
       proxy_pass http://127.0.0.1:3001;      # Express-сервер
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-Proto $scheme;
     }
   }
   ```
   Сертификат: `sudo certbot --nginx -d ваш-домен.ru`.
5. **Проверьте**: сайт открывается по `https://`, без входа показывает
   страницу `/login`, API без cookie отдаёт `401`.

> ⚠️ `COOKIE_SECURE=true` требует HTTPS — иначе браузер не сохранит cookie
> и вход будет сбрасываться при каждом заходе. Для локальной разработки
> оставляйте `false` (значение по умолчанию при `NODE_ENV != production`).
