import type { ConnectionState, Locale, Period, PlanId } from "@/lib/types"

export type FaqItem = { id: string; q: string; a: string }

export type Copy = {
  nav: Record<"home" | "pricing" | "friends" | "settings" | "label", string>
  brand: { lead: string; now: string }
  home: {
    eyebrow: string
    status: Record<ConnectionState, string>
    note: Record<ConnectionState, string>
    action: Record<ConnectionState, string>
    clockLabel: string
    tariff: string
    noPlan: string
    choosePlan: string
    expires: string
    devices: string
    traffic: string
    node: string
    channel: string
    unassigned: string
    channelOff: string
    channelSession: string
    channelCheck: string
    channelError: string
    check: string
    disconnect: string
    gb: string
    days: string
    happ: string
    copyLink: string
    copied: string
    copyFailed: string
    noteNone: string
    noteActive: string
    noteOpening: string
    noteExpired: string
    noteServers: string
    noteAuth: string
    noteRevoked: string
    noteLoading: string
    actionPlans: string
    actionOpen: string
    actionRenew: string
    actionRetry: string
    actionWait: string
  }
  pricing: {
    title: string
    periodLabel: string
    periods: Record<Period, string>
    off10: string
    off20: string
    due: string
    perMonth: string
    forPeriod: Record<Period, string>
    indexLabel: string
    plans: Record<PlanId, { name: string; line: string }>
    compare: string
    rows: { devices: string; traffic: string; shared: string; route: string }
    sharedNo: string
    sharedYes: string
    routeStandard: string
    routePriority: string
    unlimited: string
    promo: string
    promoPlaceholder: string
    apply: string
    applying: string
    promoEmpty: string
    promoFormat: string
    promoUnconfigured: string
    pay: string
    paying: string
    payError: string
    payTelegram: string
    payOpened: string
    promoUnknown: string
    promoApplied: string
    fine: string
  }
  friends: {
    title: string
    invited: string
    days: string
    rule: string
    code: string
    copy: string
    copied: string
    share: string
    copyFailed: string
    history: string
    empty: string
    shareText: string
  }
  settings: {
    title: string
    theme: string
    light: string
    dark: string
    system: string
    language: string
    ru: string
    en: string
    help: string
    support: string
    faq: string
    about: string
    privacy: string
    terms: string
    close: string
    account: string
    guide: string
    devices: string
    reissue: string
    reissueWarn: string
    reissued: string
    local: string
    deviceEmpty: string
  }
  guide: { title: string; intro: string; steps: string[] }
  support: {
    title: string
    intro: string
    body: string
    copy: string
    copied: string
    failed: string
  }
  faq: { title: string; intro: string; items: FaqItem[] }
  about: { title: string; intro: string; paragraphs: string[] }
  privacy: { title: string; intro: string; paragraphs: string[] }
  terms: { title: string; intro: string; paragraphs: string[] }
}

export const copy: Record<Locale, Copy> = {
  ru: {
    nav: {
      home: "Главная",
      pricing: "Тарифы",
      friends: "Друзья",
      settings: "Настройки",
      label: "Разделы",
    },
    brand: {
      lead: "Приватный доступ без лишнего шума.",
      now: "Сейчас",
    },
    home: {
      eyebrow: "Подписка",
      status: {
        disconnected: "Доступ не оформлен",
        connecting: "Открываем Happ",
        connected: "Доступ активен",
        reconnecting: "Сверка",
        error: "Нет доступа",
      },
      note: {
        disconnected: "Сначала выберите тариф.",
        connecting: "Happ импортирует подписку. Туннель включается там.",
        connected: "Конфигурация выдана. Подключение выполняет Happ.",
        reconnecting: "Сверяем подписку.",
        error: "Доступ не готов.",
      },
      action: {
        disconnected: "Выбрать тариф",
        connecting: "Открываем",
        connected: "Открыть в Happ",
        reconnecting: "Подождите",
        error: "Повторить",
      },
      clockLabel: "Дней осталось",
      tariff: "Тариф",
      noPlan: "Нет тарифа",
      choosePlan: "Выбрать тариф",
      expires: "Окончание",
      devices: "Устройства",
      traffic: "Использовано",
      node: "Узел",
      channel: "Канал",
      unassigned: "Не назначен",
      channelOff: "Нет",
      channelSession: "Сессия",
      channelCheck: "Проверка",
      channelError: "Нет ответа",
      check: "Проверить",
      disconnect: "Отключить",
      gb: "ГБ",
      days: "дней",
      happ: "Happ",
      copyLink: "Скопировать",
      copied: "Скопировано",
      copyFailed: "Не удалось скопировать.",
      noteNone: "Выберите тариф для доступа.",
      noteActive: "Ссылка готова. Happ сам обновляет конфигурацию.",
      noteOpening: "Открываем страницу импорта. Туннель включается в Happ.",
      noteExpired: "Срок закончился. Продление возвращает ту же учётную запись.",
      noteServers: "Серверы ещё не назначены. Ссылку можно добавить заранее.",
      noteAuth: "Откройте NEBULA из Telegram, чтобы подтвердить аккаунт.",
      noteRevoked: "Ссылка отозвана. Выпустите новую в настройках.",
      noteLoading: "Сверяем подписку.",
      actionPlans: "Выбрать тариф",
      actionOpen: "Открыть в Happ",
      actionRenew: "Продлить",
      actionRetry: "Повторить",
      actionWait: "Подождите",
    },
    pricing: {
      title: "Тарифы",
      periodLabel: "Срок",
      periods: { month: "Месяц", quarter: "Квартал", year: "Год" },
      off10: "−10%",
      off20: "−20%",
      due: "К оплате",
      perMonth: "в месяц",
      forPeriod: { month: "за месяц", quarter: "за квартал", year: "за год" },
      indexLabel: "В месяц",
      plans: {
        basic: { name: "Базовый", line: "Один контур для одного устройства." },
        pair: { name: "На двоих", line: "Общая подписка на два устройства." },
        family: {
          name: "Семейный",
          line: "Шесть устройств, трафик без месячного лимита.",
        },
      },
      compare: "Сравнение",
      rows: {
        devices: "Устройства",
        traffic: "Трафик, ГБ",
        shared: "Подписка",
        route: "Маршрут",
      },
      sharedNo: "Личная",
      sharedYes: "Общая",
      routeStandard: "Обычный",
      routePriority: "Выше",
      unlimited: "Без лимита",
      promo: "Промокод",
      promoPlaceholder: "Код",
      apply: "Применить",
      applying: "Проверка",
      promoEmpty: "Введите код.",
      promoFormat: "Нужны 4–16 латинских букв или цифр.",
      promoUnconfigured: "Промокоды не подключены к биллингу.",
      promoUnknown: "Такого кода нет.",
      promoApplied: "Код принят.",
      pay: "Оплатить",
      paying: "Оплата",
      payError: "Оплата звёздами Telegram не настроена. Подписка не включена.",
      payTelegram: "Счёт можно открыть только внутри Telegram.",
      payOpened: "Счёт открыт в Telegram. Подписка появится после оплаты.",
      fine: "Оплата скоро появится",
    },
    friends: {
      title: "Друзья",
      invited: "Приглашено",
      days: "Бонусные дни",
      rule: "14 дней за каждого, кто оформит тариф по вашему коду.",
      code: "Код",
      copy: "Скопировать",
      copied: "Скопировано",
      share: "Поделиться",
      copyFailed: "Не удалось скопировать.",
      history: "История",
      empty: "Пока никто не оформил тариф по этому коду.",
      shareText: "NEBULA. Код приглашения {code}. 14 дней, если по нему оформят тариф.",
    },
    settings: {
      title: "Настройки",
      theme: "Тема",
      light: "Светлая",
      dark: "Тёмная",
      system: "Система",
      language: "Язык",
      ru: "Русский",
      en: "English",
      help: "Справка",
      support: "Поддержка",
      faq: "Вопросы",
      about: "О проекте",
      privacy: "Конфиденциальность",
      terms: "Условия",
      close: "Закрыть",
      account: "Аккаунт",
      guide: "Как подключить",
      devices: "Устройства",
      reissue: "Перевыпустить ссылку",
      reissueWarn: "Старая ссылка перестанет обновляться. В Happ её нужно добавить заново.",
      reissued: "Новая ссылка готова.",
      local: "Локальный просмотр",
      deviceEmpty: "Happ ещё не запрашивал конфигурацию.",
    },
    guide: {
      title: "Как подключить",
      intro: "NEBULA выдаёт подписку. Happ импортирует её и поднимает туннель.",
      steps: [
        "Оплатите тариф в разделе «Тарифы».",
        "На главной нажмите «Открыть в Happ». Откроется страница импорта.",
        "Если Happ не установлен, поставьте его из магазина или со страницы happ.su и вставьте адрес подписки вручную.",
        "Включите соединение уже в Happ. Этот экран туннель не поднимает.",
        "После переустановки Happ откройте ту же ссылку. Новая нужна только если вы перевыпустили её.",
      ],
    },
    support: {
      title: "Поддержка",
      intro: "Обращение с этого устройства.",
      body: "Если статус на экране расходится с тем, что происходит, отправьте обращение. Чат поддержки к этой сборке не подключён — текст можно скопировать.",
      copy: "Скопировать обращение",
      copied: "Скопировано",
      failed: "Не удалось скопировать.",
    },
    faq: {
      title: "Вопросы",
      intro: "Подписка, Happ и приглашения.",
      items: [
        {
          id: "session",
          q: "Кто поднимает туннель?",
          a: "Happ. NEBULA выдаёт персональную ссылку подписки и открывает импорт. Само приложение туннель не создаёт.",
        },
        {
          id: "node",
          q: "Почему серверы не назначены?",
          a: "Список серверов задаётся на сервере NEBULA. Пока его нет, ссылка открывается, но конфигурация пустая и обновится сама, когда серверы появятся.",
        },
        {
          id: "plans",
          q: "Чем тарифы отличаются?",
          a: "Базовый — одно устройство и 200 ГБ в месяц. На двоих — общая подписка, два устройства и 600 ГБ. Семейный — шесть устройств без месячного лимита. Квартал дешевле месяца на 10%, год — на 20%.",
        },
        {
          id: "bonus",
          q: "Когда приходят бонусные дни?",
          a: "14 дней за человека, который впервые оплатит тариф по вашему коду. Дни добавляются к вашей подписке.",
        },
        {
          id: "storage",
          q: "Что хранится на сервере?",
          a: "Аккаунт Telegram, срок подписки, ссылка доступа и обращения Happ за конфигурацией. Тема и язык остаются на устройстве. Ссылка подписки секретна: по ней отдаются серверы.",
        },
      ],
    },
    about: {
      title: "О проекте",
      intro: "NEBULA выдаёт доступ, Happ его включает.",
      paragraphs: [
        "Тариф и срок живут в NEBULA. После оплаты приложение отдаёт персональную ссылку подписки. Happ забирает её, обновляет по расписанию и поднимает туннель.",
        "Оплата звёздами Telegram и список серверов включаются настройкой сервера. Пока их нет, оплата возвращает отказ, а ссылка не содержит серверов.",
      ],
    },
    privacy: {
      title: "Конфиденциальность",
      intro: "Аккаунт, ссылка и настройки.",
      paragraphs: [
        "Внутри Telegram сервер проверяет подпись initData и хранит идентификатор, имя, срок подписки и ссылку доступа. Без действительной подписи аккаунт не создаётся.",
        "Тема и язык остаются на устройстве. Адрес подписки равносилен ключу: его не стоит пересылать. Happ запрашивает этот адрес, чтобы обновить серверы.",
        "Платёжные реквизиты карты NEBULA не видит. Счёт, если он настроен, выставляет Telegram Stars.",
      ],
    },
    terms: {
      title: "Условия",
      intro: "Как устроены тариф и сессия.",
      paragraphs: [
        "Тариф задаёт число устройств и объём трафика на расчётный период. Месяц, квартал и год отличаются сроком и ценой. Квартал и год дешевле помесячной оплаты.",
        "Подписка на двоих и семейная — общие: устройства делят один срок и один трафик.",
        "Тариф включается после успешной оплаты или ручной выдачи. Бонусные дни начисляются один раз, когда приглашённый впервые оплачивает тариф.",
        "NEBULA не создаёт системный туннель. Подключение, переподключение и маршруты выполняются в Happ.",
      ],
    },
  },
  en: {
    nav: {
      home: "Home",
      pricing: "Plans",
      friends: "Friends",
      settings: "Settings",
      label: "Sections",
    },
    brand: {
      lead: "Private access, without the noise.",
      now: "Now",
    },
    home: {
      eyebrow: "Subscription",
      status: {
        disconnected: "No subscription",
        connecting: "Opening Happ",
        connected: "Subscription active",
        reconnecting: "Checking",
        error: "No access",
      },
      note: {
        disconnected: "Choose a plan first.",
        connecting: "Happ imports the subscription. The tunnel starts there.",
        connected: "The configuration is issued. Happ makes the connection.",
        reconnecting: "Checking the subscription.",
        error: "Access is not ready.",
      },
      action: {
        disconnected: "Choose a plan",
        connecting: "Opening",
        connected: "Open in Happ",
        reconnecting: "Please wait",
        error: "Try again",
      },
      clockLabel: "Days left",
      tariff: "Plan",
      noPlan: "No plan",
      choosePlan: "Choose a plan",
      expires: "Ends",
      devices: "Devices",
      traffic: "Traffic used",
      node: "Node",
      channel: "Channel",
      unassigned: "Unassigned",
      channelOff: "None",
      channelSession: "Session",
      channelCheck: "Check",
      channelError: "No response",
      check: "Check",
      disconnect: "Disconnect",
      gb: "GB",
      days: "days",
      happ: "Happ",
      copyLink: "Copy",
      copied: "Copied",
      copyFailed: "Could not copy.",
      noteNone: "The plan is not paid. A connection appears after payment.",
      noteActive: "The link is ready. Happ refreshes the configuration itself.",
      noteOpening: "Opening the import page. The tunnel starts in Happ.",
      noteExpired: "The term has ended. Renewal keeps the same account.",
      noteServers: "Servers are not assigned yet. The link can be added ahead of time.",
      noteAuth: "Open NEBULA from Telegram to confirm the account.",
      noteRevoked: "The link was revoked. Issue a new one in settings.",
      noteLoading: "Checking the subscription.",
      actionPlans: "Choose a plan",
      actionOpen: "Open in Happ",
      actionRenew: "Renew",
      actionRetry: "Try again",
      actionWait: "Please wait",
    },
    pricing: {
      title: "Plans",
      periodLabel: "Term",
      periods: { month: "Month", quarter: "Quarter", year: "Year" },
      off10: "−10%",
      off20: "−20%",
      due: "Due",
      perMonth: "per month",
      forPeriod: { month: "per month", quarter: "per quarter", year: "per year" },
      indexLabel: "Per month",
      plans: {
        basic: { name: "Basic", line: "One circuit for one device." },
        pair: { name: "For two", line: "A shared plan for two devices." },
        family: { name: "Family", line: "Six devices, no monthly traffic cap." },
      },
      compare: "Compare",
      rows: {
        devices: "Devices",
        traffic: "Traffic, GB",
        shared: "Plan",
        route: "Route",
      },
      sharedNo: "Personal",
      sharedYes: "Shared",
      routeStandard: "Standard",
      routePriority: "Higher",
      unlimited: "No cap",
      promo: "Promo code",
      promoPlaceholder: "Code",
      apply: "Apply",
      applying: "Checking",
      promoEmpty: "Enter a code.",
      promoFormat: "Use 4–16 letters or digits.",
      promoUnconfigured: "Promo codes are not connected to billing.",
      promoUnknown: "That code does not exist.",
      promoApplied: "Code accepted.",
      pay: "Pay",
      paying: "Payment",
      payError: "Telegram Stars are not configured. The subscription was not started.",
      payTelegram: "The invoice can be opened only inside Telegram.",
      payOpened: "The invoice is open in Telegram. The subscription appears after payment.",
      fine: "Payments are coming soon",
    },
    friends: {
      title: "Friends",
      invited: "Invited",
      days: "Bonus days",
      rule: "14 days for each person who subscribes with your code.",
      code: "Code",
      copy: "Copy",
      copied: "Copied",
      share: "Share",
      copyFailed: "Could not copy.",
      history: "History",
      empty: "Nobody has subscribed with this code yet.",
      shareText: "NEBULA. Invite code {code}. 14 days when someone subscribes with it.",
    },
    settings: {
      title: "Settings",
      theme: "Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
      language: "Language",
      ru: "Русский",
      en: "English",
      help: "Help",
      support: "Support",
      faq: "Questions",
      about: "About",
      privacy: "Privacy",
      terms: "Terms",
      close: "Close",
      account: "Account",
      guide: "How to connect",
      devices: "Devices",
      reissue: "Reissue link",
      reissueWarn: "The old link will stop updating. Add it in Happ again.",
      reissued: "The new link is ready.",
      local: "Local preview",
      deviceEmpty: "Happ has not requested the configuration yet.",
    },
    guide: {
      title: "How to connect",
      intro: "NEBULA issues the subscription. Happ imports it and starts the tunnel.",
      steps: [
        "Pay for a plan under Plans.",
        "On Home, press Open in Happ. An import page opens.",
        "If Happ is not installed, install it from a store or from happ.su and paste the subscription address.",
        "Turn the connection on inside Happ. This screen does not start a tunnel.",
        "After reinstalling Happ, open the same link. A new one is needed only after you reissue it.",
      ],
    },
    support: {
      title: "Support",
      intro: "A note from this device.",
      body: "If the status on screen does not match what is happening, send a note. A support chat is not connected to this build — you can copy the text.",
      copy: "Copy note",
      copied: "Copied",
      failed: "Could not copy.",
    },
    faq: {
      title: "Questions",
      intro: "Subscription, Happ, and invites.",
      items: [
        {
          id: "session",
          q: "Who starts the tunnel?",
          a: "Happ does. NEBULA issues a personal subscription link and opens the import. This app does not create a tunnel.",
        },
        {
          id: "node",
          q: "Why are no servers assigned?",
          a: "The server list is set on the NEBULA server. Until then the link opens, but the configuration is empty and fills in on the next Happ refresh.",
        },
        {
          id: "plans",
          q: "How do the plans differ?",
          a: "Basic is one device and 200 GB a month. For two is a shared plan, two devices and 600 GB. Family is six devices with no monthly cap. A quarter is 10% below monthly, a year is 20% below.",
        },
        {
          id: "bonus",
          q: "When do bonus days arrive?",
          a: "14 days when someone pays for the first time with your code. The days are added to your subscription.",
        },
        {
          id: "storage",
          q: "What is stored on the server?",
          a: "The Telegram account, the subscription term, the access link, and Happ's requests for the configuration. Theme and language stay on the device. The subscription link is a secret: it serves the servers.",
        },
      ],
    },
    about: {
      title: "About",
      intro: "NEBULA issues access. Happ turns it on.",
      paragraphs: [
        "The plan and the term live in NEBULA. After payment the app gives a personal subscription link. Happ fetches it, refreshes it on a schedule, and starts the tunnel.",
        "Telegram Stars and the server list are turned on in the server configuration. Until then payment returns a refusal, and the link contains no servers.",
      ],
    },
    privacy: {
      title: "Privacy",
      intro: "Account, link, and settings.",
      paragraphs: [
        "Inside Telegram the server checks the initData signature and stores the identifier, name, subscription term, and access link. An account is not created without a valid signature.",
        "Theme and language stay on the device. The subscription address is a key: do not forward it. Happ requests that address to refresh servers.",
        "NEBULA does not see card details. When configured, the invoice is issued by Telegram Stars.",
      ],
    },
    terms: {
      title: "Terms",
      intro: "How the plan and the session work.",
      paragraphs: [
        "A plan sets the device count and traffic for a billing period. Month, quarter, and year differ in length and price. Quarter and year cost less than paying monthly.",
        "For two and Family are shared: devices use one term and one traffic pool.",
        "A plan starts after a successful payment or a manual grant. Bonus days are added once, when the invited person pays for the first time.",
        "NEBULA does not create a system tunnel. Connecting, reconnecting, and routes happen in Happ.",
      ],
    },
  },
}

export function fill(template: string, code: string) {
  return template.replaceAll("{code}", code)
}
