export const documents = {
  ru: {
    privacy: {
      title: "Политика конфиденциальности",
      sections: [
        ["Аккаунт и доступ", "При входе через Telegram сервер проверяет подпись данных авторизации. Для ведения аккаунта он хранит Telegram ID, имя, имя пользователя и язык, если они переданы, а также внутренний идентификатор и реферальный код."],
        ["Подписка и устройства", "Для выдачи доступа используются тариф, даты подписки, лимит и счётчик трафика. Сервер хранит персональный токен ссылки. При обновлении конфигурации Happ сервер записывает время запроса и строку User-Agent клиента. По ним формируется список клиентов. Ссылка позволяет получить конфигурацию, поэтому храните её как пароль."],
        ["Приглашения и оплата", "Для расчёта бонусов сохраняются связь с пригласившим пользователем, дата и число начисленных дней. Для учёта платежей предусмотрены сумма, валюта, провайдер, статус и идентификатор операции. Просмотр способов оплаты не создаёт платёж. Приложение не запрашивает номер карты или банковские коды."],
        ["Данные на устройстве", "Язык интерфейса и локальные настройки сохраняются в хранилище WebView. В режиме разработки cookie связывает браузер с локальной тестовой учётной записью. Очистка данных браузера сбрасывает локальные настройки, но не удаляет серверные записи."],
        ["Кому передаются данные", "Telegram предоставляет данные входа. Сервер NEBULA обрабатывает подписку и хранит её в базе PostgreSQL. По запросу пользователя ссылка передаётся в Happ для импорта. Состояние VPN-туннеля Mini App от Happ не получает."],
        ["Хранение и обращения", "В текущей версии нет автоматического удаления записей по истечении подписки. Для запроса сведений, исправления или удаления данных укажите идентификатор аккаунта и суть запроса оператору сервиса. Не включайте в обращение ссылку подписки, банковские данные или коды входа."],
      ],
    },
    terms: {
      title: "Условия использования",
      sections: [
        ["Доступ", "NEBULA показывает тариф, срок и лимит трафика. Кнопка «Открыть в Happ» передаёт конфигурацию внешнему клиенту. Подключение запускается в Happ. Персональная ссылка действует до отзыва или окончания доступа."],
        ["Стоимость и расчёты", "Для каждого периода в тарифах указаны цена за месяц и итоговая сумма. Оплата в этой версии отключена. Открытие окна способов оплаты не списывает деньги, не продлевает срок и не выдаёт подписку."],
        ["Приглашения", "За приглашённого друга бонус начисляется после его первой подтверждённой оплаты. Отправка приглашения сама по себе не увеличивает срок доступа. Начисления отображаются в разделе «Друзья»."],
      ],
    },
    back: "В приложение", documents: "Документы", revised: "Редакция от 8 декабря 2026",
  },
  en: {
    privacy: {
      title: "Privacy policy",
      sections: [
        ["Account and access", "The server verifies the signature of Telegram sign-in data. It stores the Telegram ID, first name, username and language when provided, plus an internal ID and referral code to manage the account."],
        ["Subscription and devices", "Access records include the plan, start and end dates, traffic allowance, usage and a personal link token. When Happ fetches the configuration, the server records the request time and client User-Agent to build the client list. Treat your subscription link as a password."],
        ["Invites and payments", "Referral records link accounts and record bonus days and dates. Payment records support an amount, currency, provider, transaction ID and status. Viewing methods does not create a payment. The app does not request card details or bank verification codes."],
        ["On your device", "The WebView stores the interface language and local preferences. In development a cookie identifies the local test account. Clearing browser data resets local preferences and leaves server records in place."],
        ["Recipients", "Telegram supplies sign-in data. The NEBULA server manages subscription records in PostgreSQL. When you choose to import a subscription, its link passes to Happ. Happ does not report tunnel status to the Mini App."],
        ["Retention and requests", "The current version does not automatically erase records when a subscription expires. To request access, correction or deletion, provide the operator with your account ID and describe your request. Keep subscription links, bank details and login codes out of the request."],
      ],
    },
    terms: {
      title: "Terms of use",
      sections: [
        ["Access", "NEBULA displays your plan, expiry and traffic allowance. Open in Happ hands the configuration to the external client. Start the connection in Happ. Access is subject to expiry and revocation."],
        ["Pricing and payment", "Plans show a monthly equivalent and a total for the selected period. Payments are disabled in this version. Opening payment methods does not charge you, extend access or issue a subscription."],
        ["Invitations", "A referral reward follows the invited user's first confirmed payment. Sharing an invitation alone does not extend access. Rewards appear under Friends."],
      ],
    },
    back: "Back to app", documents: "Documents", revised: "Updated December 8, 2026",
  },
}
