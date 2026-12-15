# Бесплатное развёртывание myLife

Здесь собраны варианты бесплатного хостинга для этого проекта и пошаговые
инструкции. Платный вариант (свой VPS + nginx) описан в [README.md](README.md).

## Что важно знать про проект (это определяет выбор хостинга)

| Факт | Где в коде | Следствие для хостинга |
| --- | --- | --- |
| Клиент — SPA, `ssr: false` | [nuxt.config.ts](client/nuxt.config.ts:17) | Клиент собирается в статику (`nuxt generate`) — можно выложить на любой static-hosting |
| Сервер — Express + `better-sqlite3` (нативный модуль) | [package.json](server/package.json:16) | Нужен **обычный Node-процесс**. Serverless (Vercel/Netlify functions) **не подходит** |
| База — файл SQLite на диске | [env.ts](server/src/config/env.ts:17) | Нужна **постоянная файловая система**. «Эфемерный» диск = данные теряются при каждом redeploy |
| Cookie сессии: `httpOnly`, `sameSite: 'lax'` | [auth.controller.ts](server/src/modules/auth/auth.controller.ts:14) | Клиент и API должны быть на **одном сайте** (один домен или поддомены одного домена), иначе вход не будет работать |
| Секреты только в env, сервер падает без них (fail-fast) | [env.ts](server/src/config/env.ts:52) | На хостинге обязательно задать `AUTH_LOGIN`, `AUTH_PASSWORD` и др. |
| Папка `data/` для БД создаётся автоматически | [db/index.ts](server/src/db/index.ts:16) | Ничего дополнительно создавать не нужно |

## Почему «клиент на Vercel + сервер на Render» не сработает

1. Cookie `sameSite: 'lax'` не будет отправляться на cross-site XHR-запросы:
   браузер с `vercel.app` не пошлёт cookie на `onrender.com` — вход
   будет «сбрасываться».
2. Vercel/Netlify-функции не умеют запускать `better-sqlite3` (нативный код,
   нет постоянной файловой системы).

Поэтому ниже — варианты, где клиент и сервер живут на **поддоменах одного
домена** или в **одном сервисе**.

## Сравнение бесплатных хостингов

| Хостинг | Что бесплатно | Диск (SQLite) | Сон | Подходит для |
| --- | --- | --- | --- | --- |
| **Render** | Web Service + Static Site | ⚠️ эфемерный — данные теряются при redeploy/restart | засыпает через 15 мин простоя, пробуждение ~1 мин | быстрый показ/demo |
| **Claw Cloud Run** | $5/мес кредита (GitHub-аккаунт старше 180 дней) | ✅ постоянный volume | нет сна | личное использование, но сервис молодой — делайте бэкапы |
| **Oracle Cloud Always Free** | VM навсегда (до 4 ARM CPU / 24 ГБ RAM) | ✅ свой диск | нет | полноценный прод «как на VPS», но настройка вручную |
| **Koyeb** | 1 web service (512 МБ) | ❌ volume на free-тарифе недоступен | нет сна | demo, если данные не важны |
| Vercel / Netlify / Cloudflare Pages / GitHub Pages | только статика | — | — | ❌ сервер сюда не поместить (см. выше) |
| Fly.io, Railway, Replit | — | — | — | ❌ бесплатных тарифов для новых аккаунтов больше нет; Glitch закрылся в 2025 |

**Рекомендация:**
- «Пощупать в интернете» → **Render** (раздел 1).
- Реально пользоваться своими данными без карты → **Claw Cloud Run** (раздел 2)
  или, если готовы потратить вечер на настройку, **Oracle Cloud** (раздел 3) —
  самый надёжный бесплатный вариант.

---

## 1. Render (проще всего, но данные не живут долго)

Схема: сервер — **Web Service**, клиент — **Static Site**. Оба получают
поддомены `*.onrender.com` → это **один сайт** → cookie `sameSite: 'lax'`
работает.

> ⚠️ На бесплатном тарифе диск эфемерный: **все данные в SQLite пропадают
> при каждом новом deploy** (и при перезапусках платформы). Плюс сервис
> засыпает после 15 минут без обращений и просыпается ~минуту.
> Для реальных данных это не годится — используйте раздел 2 или 3.

### 1.1. Подготовка

Проект должен лежать в Git-репозитории (GitHub/GitLab), например `mylife`.
Реальный `server/.env` **не должен** попадать в репозиторий.

### 1.2. Сервер (Web Service)

1. Зарегистрируйтесь на <https://render.com> → **New + → Web Service** →
   подключите репозиторий.
2. Настройки:
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Instance Type**: Free
3. Переменные окружения (Environment → Add):
   ```
   NODE_ENV=production
   AUTH_LOGIN=ваш_логин
   AUTH_PASSWORD=ваш_пароль
   CORS_ORIGIN=https://mylife-client.onrender.com   # адрес клиента из шага 1.3
   COOKIE_SECURE=true
   DB_PATH=./data/mylife.db
   ```
   `CORS_ORIGIN` заполните **после** создания клиента — сначала можно
   оставить заглушку, потом вернуться и поправить (это вызовет redeploy).
4. Нажмите **Create Web Service**. Запомните адрес, например
   `https://mylife-server.onrender.com`.
5. Проверка: откройте `https://mylife-server.onrender.com/api/health` —
   должно вернуть `{"status":"ok","env":"production"}`.

### 1.3. Клиент (Static Site)

1. **New + → Static Site** → тот же репозиторий.
2. Настройки:
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run generate`
   - **Publish Directory**: `.output/public`
3. Переменная окружения:
   ```
   NUXT_PUBLIC_API_BASE=https://mylife-server.onrender.com/api
   ```
   (важно: она «впекается» при сборке, поэтому задаётся именно здесь)
4. **Create Static Site** → получите адрес вида
   `https://mylife-client.onrender.com`.
5. Вернитесь в настройки Web Service и обновите `CORS_ORIGIN` на этот адрес.

### 1.4. Проверка

Откройте адрес клиента: без сессии — страница `/login`; вход по логину/паролю
работает и «запоминается»; без cookie API отдаёт `401`.

---

## 2. Claw Cloud Run (бесплатный кредит, постоянный диск, без карты)

<https://run.claw.cloud> — даёт $5/мес бесплатного кредита, если вашему
GitHub-аккаунту больше 180 дней. Есть постоянные volume — SQLite-данные
**не теряются**. Хостинг молодой: делайте бэкапы (см. раздел 4).

### 2.1. Сервер

1. Зарегистрируйтесь через GitHub → создайте **App → Server (Node.js)**.
2. Образ соберите из Dockerfile в корне проекта (см. 2.3) или укажите
   репозиторий с автосборкой.
3. Минимальные ресурсы: 1 vCPU / 512 МБ RAM, порт **3001**.
4. Переменные окружения — те же, что для Render:
   ```
   NODE_ENV=production
   AUTH_LOGIN=ваш_логин
   AUTH_PASSWORD=ваш_пароль
   CORS_ORIGIN=https://адрес_клиента
   COOKIE_SECURE=true
   DB_PATH=/data/mylife.db
   ```
5. Добавьте **Persistent Volume** (например 1 ГБ) и смонтируйте в `/data` —
   тогда `DB_PATH=/data/mylife.db` сохранит базу при любых перезапусках.
6. Получите адрес сервера, например `https://mylife-server.example.run.claw.cloud`.

### 2.2. Клиент

Соберите локально статику с нужным адресом API и выложите тем же Claw
(Static Site) или на любой static-hosting **того же домена**, что и API
(иначе см. проблему `sameSite` в начале). Проще всего — тоже Claw:

```bash
cd client
NUXT_PUBLIC_API_BASE=https://mylife-server.example.run.claw.cloud/api npm run generate
```

Папка результата: `client/.output/public`.

### 2.3. Dockerfile для сервера (если нужен образ)

```dockerfile
FROM node:24-slim
WORKDIR /app
COPY server/package*.json server/
RUN cd server && npm ci --omit=dev
COPY server/ server/
RUN cd server && npm run build
ENV DB_PATH=/data/mylife.db
CMD ["node", "--env-file-if-exists=/app/server/.env", "server/dist/index.js"]
```

---

## 3. Oracle Cloud Always Free (навсегда бесплатная VM — «свой VPS»)

Always Free Tier: VM **Ampere A1** (до 4 CPU / 24 ГБ RAM) или 2 микро-VM.
Диск постоянный, сон — нет. Нужны карта и паспорт при регистрации
(списаний не будет, лимиты в рамках always free).

Разворачивается **точно по инструкции из [README.md](README.md)** (раздел
«Развёртывание (VPS + HTTPS)»): `npm run build`, `pm2/systemd`, nginx,
Let's Encrypt. Отличия только два:

1. **Бесплатный домен**: если своего домена нет, возьмите поддомен на
   <https://www.duckdns.org> и направьте его на публичный IP вашей VM.
   В конфиге nginx и в `CORS_ORIGIN`/`NUXT_PUBLIC_API_BASE` используйте его.
2. **Архитектура ARM**: выберите Ubuntu 22.04+; у `better-sqlite3` есть
   готовые бинарники под linux-arm64, пересборка не потребуется.

Памятка по переменным на VM (файл `server/.env`):

```
NODE_ENV=production
PORT=3001
DB_PATH=./data/mylife.db
CORS_ORIGIN=https://mylife.duckdns.org
AUTH_LOGIN=ваш_логин
AUTH_PASSWORD=ваш_пароль
COOKIE_SECURE=true
```

Клиент собирается с `NUXT_PUBLIC_API_BASE=https://mylife.duckdns.org/api`
и раздаётся тем же nginx (блок `location /` на порт 3000, `location /api/`
на порт 3001 — как в README). Так всё живёт на **одном домене** — cookie
работают без проблем.

---

## 4. Бэкапы базы (актуально для любого варианта)

SQLite — это один файл (`server/data/mylife.db`). Копия = бэкап:

```bash
# на сервере: безопасный бэкап через sqlite3 (не во время записи)
sqlite3 server/data/mylife.db ".backup backup-$(date +%F).db"

# забрать на свой компьютер
scp user@server:server/backup-*.db ./
```

Делайте бэкап регулярно, особенно на хостингах с «молодым» статусом
(Cloud Run) или эфемерным диском (Render — там копите файл перед каждым
redeploy, иначе данные пропадут).

## 5. Общий чек-лист перед выкладыванием

- [ ] Репозиторий в Git (GitHub/GitLab), реальный `.env` не закоммичен
      (в репозитории лежит только [server/.env.example](server/.env.example)).
- [ ] Клиент собран с правильным `NUXT_PUBLIC_API_BASE`.
- [ ] На сервере заданы: `AUTH_LOGIN`, `AUTH_PASSWORD`, `CORS_ORIGIN`
      (адрес клиента), `COOKIE_SECURE=true`, `NODE_ENV=production`.
- [ ] Клиент и API находятся на одном сайте (домен/поддомены одного домена).
- [ ] `GET /api/health` отвечает `{"status":"ok"}`.
- [ ] Без входа сайт показывает `/login`, API без cookie отдаёт `401`.
- [ ] Настроен бэкап файла БД (раздел 4).
