# NEBULA

Мини-приложение приватного доступа для Telegram. Тариф и срок живут здесь. Туннель поднимает [Happ](https://www.happ.su/): NEBULA выдаёт персональную ссылку подписки и открывает её импорт.

## Запуск
Для локального запуска нужен Node.js 24. Адрес приложения — http://127.0.0.1:4177. Токены не требуются. Кнопка покупки показывает «Оплата скоро появится». Обработчик выставления счетов сохранён в lib/server/checkout.ts для будущей интеграции.

```bash
npm ci --legacy-peer-deps
npm run dev
```

Проверки: `npm test`, `npm run lint`. Сборка: `npm run build`, затем `npm start`.

Вне Telegram сервер разработки создаёт локальный просмотр и хранит его в `.data/`. Это не аккаунт Telegram.

## Как устроен доступ

1. Бот отвечает на `/start` кнопкой «Открыть NEBULA».
2. Mini App передаёт `initData`. Сервер проверяет подпись HMAC по [правилам Telegram](https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app).
3. После оплаты или ручной выдачи у пользователя есть одна активная ссылка `https://<хост>/sub/<token>`.
4. Кнопка «Открыть Happ» открывает страницу `/open`. Она предлагает `happ://add/` и обычный адрес подписки. Туннель из Mini App не запускается: `Telegram.WebApp.openLink` принимает только `http` и `https`.
5. Happ забирает подписку, обновляет её раз в час и подключается сам. После переустановки подходит та же ссылка, пока её не перевыпустят.

Формат подписки взят из документации Happ: обычный веб-адрес, строки `vless://`, `vmess://`, `trojan://`, `ss://`, `socks://`, `hysteria2://`, `hy2://`, заголовки `profile-title`, `profile-update-interval`, `subscription-userinfo`, `announce`, `support-url`, `profile-web-page-url`. Запасной адрес, если задан, добавляется как `#NEBULA?fallback-url=`. Ссылка `happ://add/` передаёт этот адрес как есть, без base64. Шифрование `happ://crypt5/` не используется: оно отправляет адрес подписки на сервер Happ и прячет его от человека.

Если Happ не установлен, страница даёт App Store, Google Play, APK с GitHub и сайт happ.su. Страница Google Play с этой машины не открылась, хотя карточка приложения индексируется. Если магазин недоступен, остаётся APK.

## Что нужно задать снаружи

Секреты не лежат в репозитории. Пока переменной нет, соответствующее действие честно возвращает отказ.

| Переменная | Зачем |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Проверка `initData`, бот и счета Telegram Stars |
| `TELEGRAM_WEBHOOK_SECRET` | Заголовок `X-Telegram-Bot-Api-Secret-Token` для `/api/telegram/webhook` |
| `NEBULA_PUBLIC_URL` | HTTPS-адрес Mini App для кнопки бота |
| `NEBULA_BOT_USERNAME` | Ссылка приглашения `t.me/<bot>?start=ref_<код>` |
| `NEBULA_SUPPORT_URL` | Кнопка поддержки в подписке Happ |
| `NEBULA_STAR_PRICES` | JSON цен в звёздах по тарифам `basic`, `pair`, `family` и срокам `month`, `quarter`, `year`. Целые числа от 1. Рубли на экране сами в звёзды не переводятся |
| `NEBULA_NODES` | Ссылки серверов, по одной на строку. Другие схемы отбрасываются |
| `NEBULA_FALLBACK_URL` | Запасной HTTPS-адрес подписки |
| `ADMIN_TOKEN` | `Authorization: Bearer` для `/api/admin` |
| `PANEL_USAGE_TOKEN` | Отчёт панели о трафике на `/api/panel/usage` |
| `DATABASE_URL` | Postgres. Без неё данные лежат в локальном PGlite, каталог `.data/` |

Вебхук:

```bash
curl -X POST "https://api.telegram.org/bot<token>/setWebhook" \
  -d "url=https://<хост>/api/telegram/webhook" \
  -d "secret_token=<TELEGRAM_WEBHOOK_SECRET>"
```

Админские действия: `grant`, `revoke`, `reissue`, `promo`. Пользователь должен хотя бы раз открыть Mini App, чтобы появилась запись. `GET /api/admin` проверяет TCP-доступность хоста и порта из ссылок серверов и не возвращает сами ссылки.

Трафик панель сообщает так:

```bash
curl -X POST https://<хост>/api/panel/usage \
  -H "authorization: Bearer <PANEL_USAGE_TOKEN>" \
  -H "content-type: application/json" \
  -d '{"token":"<subscription token>","download":0,"upload":0}'
```

Промокод создаётся действием `promo`. Пустая таблица означает «такого кода нет», а не скидку.

## Блокировки

Happ официально принимает VLESS, VMess, Trojan, Shadowsocks, Socks и Hysteria2. В одну подписку можно положить несколько серверов, а `fallback-url` указывает запасной адрес. Это не обход любой блокировки. Белый список адресов, белый список мобильной сети и полная изоляция внешнего трафика могут закрыть все эти протоколы сразу. Проверка в админке смотрит только, открывается ли TCP-порт. Она не измеряет DPI и не обещает доступность.

## Данные

Схема в `db/001_nebula.sql`. Локально её применяет PGlite. При заданном `DATABASE_URL` то же делает `npm run build`. Отдельную платную базу этот репозиторий сам не заказывает.

## База данных и правовые документы

Для локального запуска сервер создаёт базу PGlite в `.data/pglite`. В Supabase используйте отдельный проект и серверную строку подключения PostgreSQL в `DATABASE_URL`. Для миграций можно задать прямое подключение в `DATABASE_URL_UNPOOLED`. Эти значения задаются в секретах хостинга. Запустите `node scripts/migrate.mjs` до приёма трафика. Серверу требуется роль с доступом к таблицам при включённом RLS. Для браузерных ролей права на таблицы NEBULA отозваны.

Документы доступны по адресам `/legal/privacy` и `/legal/terms`, английские версии — с суффиксом `-en`. Перед сборкой укажите проверенные публичные реквизиты оператора в `NEBULA_LEGAL_OPERATOR`, адрес для запросов в `NEBULA_PRIVACY_EMAIL` и фактические сроки хранения в `NEBULA_RETENTION_RU` и `NEBULA_RETENTION_EN`. Пока сведений не хватает, страница помечена как проект документа.
