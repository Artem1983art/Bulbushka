// ============================================================================
// ЧАСТЬ 1 (СТРОКИ 1 - ~300): ПАТТЕРНЫ, КОЛЛЕКЦИОННОСТЬ, ЦЕНА И ПРОВЕРКА
// ============================================================================

const RARITY_TIERS = {
  COLLECTIBLE: {
    id: "collectible",
    title: "Коллекционный",
    badge: "💎",
    minScore: 84,
    priceRange: "~$60 – $180+",
    description: "Высокая визуальная эстетика, редкие символы или симметрия.",
  },
  EPIC: {
    id: "epic",
    title: "Эпический",
    badge: "🟣",
    minScore: 68,
    priceRange: "~$25 – $60",
    description: "Запоминающийся ритм, повторы, цифры или знак _.",
  },
  RARE: {
    id: "rare",
    title: "Редкий",
    badge: "🔵",
    minScore: 52,
    priceRange: "~$10 – $25",
    description: "Аккуратный короткий формат с выразительными знаками.",
  },
  COMMON: {
    id: "common",
    title: "Базовый",
    badge: "⚪",
    minScore: 0,
    priceRange: "~$3 – $10",
    description: "Свободный читаемый вариант для аккаунта, бота или канала.",
  },
};

const SEARCH_MODES = {
  mixed5: {
    id: "mixed5",
    label: "Красивый микс (5)",
    shortLabel: "Микс 5",
    length: 5,
    description: "Выразительные буквы, цифры и подчёркивание.",
  },
  pattern5: {
    id: "pattern5",
    label: "Симметрия и повторы (5)",
    shortLabel: "Симметрия",
    length: 5,
    description: "Зеркальные структуры, двойные и тройные повторы.",
  },
  digits5: {
    id: "digits5",
    label: "Символы, цифры и _ (5)",
    shortLabel: "Цифры / _",
    length: 5,
    description: "Комбинации с цифрами и символом _ в разных местах.",
  },
  aesthetic6: {
    id: "aesthetic6",
    label: "Эстетика 6 символов",
    shortLabel: "Эстетика 6",
    length: 6,
    description: "Чуть длиннее: ритмичные имена с повторами и символами.",
  },
};

const ALPHABET = "abcdefghijklmnopqrstuvwxyz";
const RARE_LETTERS = "qxzvkjwy";
const VOWELS = "aeiouy";
const CONSONANTS = "bcdfghlmnprstvz";
const DIGITS = "0123456789";
const SPECIAL_CHARS = ["_", "x", "z", "q", "v", "7", "9", "0", "8", "1"];

function randomItem(source) {
  return source[Math.floor(Math.random() * source.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sanitizeUsername(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .replace(/^_+/, (match) => match.slice(0, 1));
}

function isValidTelegramUsername(username, expectedLength = null) {
  if (!username || username.length < 5 || username.length > 32) return false;
  if (expectedLength && username.length !== expectedLength) return false;
  if (!/^[a-z0-9_]+$/.test(username)) return false;
  if (!/[a-z]/.test(username)) return false;
  if (username.startsWith("_") && username.length < 5) return false;
  return true;
}

function buildPattern5Candidate() {
  const a = randomItem(ALPHABET);
  const b = randomItem(ALPHABET);
  const c = randomItem(RARE_LETTERS + ALPHABET);
  const d = randomItem(DIGITS);
  const roll = Math.random();

  if (roll < 0.22) return `${a}${b}${c}${b}${a}`;
  if (roll < 0.42) return `${a}${a}${b}${b}${c}`;
  if (roll < 0.62) return `${a}${b}${b}${b}${a}`;
  if (roll < 0.80) return `${a}_${b}_${a}`;
  return `${a}${d}${a}${d}${b}`;
}

function buildDigits5Candidate() {
  const c1 = randomItem(CONSONANTS);
  const v1 = randomItem(VOWELS);
  const c2 = randomItem(CONSONANTS);
  const d1 = randomItem(DIGITS);
  const d2 = randomItem(DIGITS);
  const roll = Math.random();

  if (roll < 0.25) return `${c1}${v1}${c2}_${d1}`;
  if (roll < 0.50) return `${c1}${v1}${d1}${d1}${c2}`;
  if (roll < 0.72) return `${d1}${c1}${v1}${c2}${d2}`;
  if (roll < 0.88) return `${c1}_${d1}${c2}_${d2}`;
  return `${c1}${v1}_${d1}${d2}`;
}

function buildMixed5Candidate() {
  const sym = randomItem(SPECIAL_CHARS);
  const c1 = Math.random() < 0.4 ? randomItem(RARE_LETTERS) : randomItem(CONSONANTS);
  const v1 = randomItem(VOWELS);
  const c2 = Math.random() < 0.4 ? randomItem(RARE_LETTERS) : randomItem(CONSONANTS);
  const v2 = randomItem(VOWELS);
  const roll = Math.random();

  if (roll < 0.30) return `${c1}${v1}${sym}${c2}${v2}`;
  if (roll < 0.55) return `${c1}${v1}${c2}${v2}${sym}`;
  if (roll < 0.80) return `${sym}${c1}${v1}${c2}${v2}`;
  return `${c1}${sym}${v1}${sym}${c2}`;
}

function buildAesthetic6Candidate() {
  const c1 = randomItem(RARE_LETTERS + CONSONANTS);
  const v1 = randomItem(VOWELS);
  const c2 = randomItem(CONSONANTS);
  const v2 = randomItem(VOWELS);
  const sym = randomItem(SPECIAL_CHARS);
  const d = randomItem(DIGITS);
  const roll = Math.random();

  if (roll < 0.35) return `${c1}${v1}${c2}_${v2}${d}`;
  if (roll < 0.65) return `${c1}${v1}${v1}${c2}${sym}${d}`;
  return `${sym}${c1}${v1}${c2}${v2}${sym}`;
}

function generateCandidateBatch(mode = "mixed5", batchSize = 18) {
  const cfg = SEARCH_MODES[mode] || SEARCH_MODES.mixed5;
  const candidates = new Set();
  let safetyCounter = 0;

  while (candidates.size < batchSize && safetyCounter < batchSize * 12) {
    safetyCounter += 1;
    let raw = "";

    if (cfg.id === "pattern5") {
      raw = buildPattern5Candidate();
    } else if (cfg.id === "digits5") {
      raw = buildDigits5Candidate();
    } else if (cfg.id === "aesthetic6") {
      raw = buildAesthetic6Candidate();
    } else {
      raw = buildMixed5Candidate();
    }

    const clean = sanitizeUsername(raw);
    if (isValidTelegramUsername(clean, cfg.length)) {
      candidates.add(clean);
    }
  }

  return Array.from(candidates);
}

function detectVisualFeatures(username) {
  const features = [];
  let bonus = 0;

  if (username.length === 5) {
    bonus += 14;
    features.push("длина 5 символов");
  } else if (username.length === 6) {
    bonus += 7;
    features.push("длина 6 символов");
  }

  if (username.includes("_")) {
    bonus += 10;
    features.push("разделитель `_`");
  }

  const digitMatches = username.match(/\d/g);
  if (digitMatches && digitMatches.length > 0) {
    bonus += Math.min(digitMatches.length * 5, 12);
    features.push(`цифры (${digitMatches.join("")})`);
  }

  if (/(.)\1\1/.test(username)) {
    bonus += 16;
    features.push("тройной повтор");
  } else if (/(.)\1/.test(username)) {
    bonus += 11;
    features.push("двойной повтор");
  }

  const reversed = username.split("").reverse().join("");
  if (username === reversed) {
    bonus += 18;
    features.push("полный палиндром");
  } else if (username[0] === username[username.length - 1]) {
    bonus += 9;
    features.push("симметрия краёв");
  }

  const rareMatches = username.match(/[qxzvkjwy]/g);
  if (rareMatches && rareMatches.length > 0) {
    bonus += Math.min(rareMatches.length * 6, 14);
    features.push(`редкие буквы (${Array.from(new Set(rareMatches)).join(", ")})`);
  }

  return { bonus, features };
}

function evaluateUsernameCollectibility(username) {
  const baseScore = 40;
  const { bonus, features } = detectVisualFeatures(username);
  const score = Math.max(10, Math.min(99, baseScore + bonus));

  let tier = RARITY_TIERS.COMMON;
  if (score >= RARITY_TIERS.COLLECTIBLE.minScore) {
    tier = RARITY_TIERS.COLLECTIBLE;
  } else if (score >= RARITY_TIERS.EPIC.minScore) {
    tier = RARITY_TIERS.EPIC;
  } else if (score >= RARITY_TIERS.RARE.minScore) {
    tier = RARITY_TIERS.RARE;
  }

  const uniquenessIndex = (score * 1.13 + randomInt(1, 7)).toFixed(1);

  return {
    username,
    score,
    uniquenessIndex,
    tierTitle: tier.title,
    tierBadge: tier.badge,
    priceRange: tier.priceRange,
    tierDescription: tier.description,
    featuresText: features.length ? features.join(" • ") : "аккуратный формат",
  };
}

async function checkTelegramUsernameAvailability(username) {
  const url = `https://t.me/${encodeURIComponent(username)}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept-Language": "ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7",
      },
      redirect: "follow",
    });

    if (response.status === 404) {
      return {
        available: true,
        confidence: "Высокая",
        statusNote: "Публичная страница не найдена (404)",
      };
    }

    const html = await response.text();
    const hasProfileTitle = /class="tgme_page_title"/i.test(html);
    const hasJoinOrChannel =
      /tgme_action_button_new/i.test(html) || /tgme_page_extra/i.test(html);

    if (!hasProfileTitle && !hasJoinOrChannel) {
      return {
        available: true,
        confidence: "Средняя",
        statusNote: "Активный публичный профиль не обнаружен",
      };
    }

    return {
      available: false,
      confidence: "Высокая",
      statusNote: "Юзернейм занят",
    };
  } catch (err) {
    return {
      available: false,
      confidence: "Ошибка сети",
      statusNote: err && err.message ? err.message : "Не удалось проверить",
    };
  }
}

async function findBeautifulFreeUsername(mode = "mixed5") {
  const candidates = generateCandidateBatch(mode, 18);

  for (const candidate of candidates) {
    const check = await checkTelegramUsernameAvailability(candidate);
    if (check.available) {
      const valuation = evaluateUsernameCollectibility(candidate);
      return {
        ...valuation,
        confidence: check.confidence,
        statusNote: check.statusNote,
        link: `https://t.me/${candidate}`,
      };
    }
  }

  return null;
}

function buildResultMessage(item, mode = "mixed5") {
  const modeInfo = SEARCH_MODES[mode] || SEARCH_MODES.mixed5;

  return (
    `✅ *Найден свободный юзернейм!*\n\n` +
    `👤 *Имя пользователя:* \`@${item.username}\`\n` +
    `🔗 *Ссылка:* ${item.link}\n` +
    `${item.tierBadge} *Коллекционность:* *${item.tierTitle}* (${item.score}/100)\n` +
    `💰 *Примерная ценность:* ${item.priceRange}\n` +
    `📊 *Индекс эстетики:* ${item.uniquenessIndex}\n` +
    `✨ *Символы и фишки:* ${item.featuresText}\n` +
    `🎛 *Режим:* ${modeInfo.label}\n` +
    `🛡 *Проверка:* ${item.confidence} (${item.statusNote})\n\n` +
    `_Оценка стоимости ориентировочная и служит для сравнения коллекционности._`
  );
                                             }
// ============================================================================
// ЧАСТЬ 2 (СТРОКИ ~301 - КОНЕЦ): МЕНЮ, КНОПКИ, КОМАНДЫ И WORKER FETCH
// ============================================================================

const FALLBACK_BOT_TOKEN = "9249147642:AAH8yoOaZRtJ1yvTDg43ny0xdElQmPkfYPI";

const CALLBACK_PREFIX = {
  FIND: "find:",
  MENU: "menu:main",
  MODES: "menu:modes",
  RARITY: "info:rarity",
  HELP: "info:help",
};

function resolveBotToken(env) {
  if (env && typeof env.BOT_TOKEN === "string" && env.BOT_TOKEN.trim().length > 0) {
    return env.BOT_TOKEN.trim();
  }
  return FALLBACK_BOT_TOKEN;
}

function getMainMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: "🔎 Найти имя пользователя",
          callback_data: `${CALLBACK_PREFIX.FIND}mixed5`,
        },
      ],
      [
        {
          text: "✨ Симметрия",
          callback_data: `${CALLBACK_PREFIX.FIND}pattern5`,
        },
        {
          text: "🔢 Цифры и _",
          callback_data: `${CALLBACK_PREFIX.FIND}digits5`,
        },
      ],
      [
        {
          text: "🎛 Все режимы",
          callback_data: CALLBACK_PREFIX.MODES,
        },
        {
          text: "💎 Коллекционность",
          callback_data: CALLBACK_PREFIX.RARITY,
        },
      ],
      [
        {
          text: "ℹ️ Как работает бот",
          callback_data: CALLBACK_PREFIX.HELP,
        },
      ],
    ],
  };
}

function getModesKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: "🔎 Микс (5 символов)",
          callback_data: `${CALLBACK_PREFIX.FIND}mixed5`,
        },
      ],
      [
        {
          text: "✨ Симметрия и повторы (5)",
          callback_data: `${CALLBACK_PREFIX.FIND}pattern5`,
        },
      ],
      [
        {
          text: "🔢 Символы, цифры и _ (5)",
          callback_data: `${CALLBACK_PREFIX.FIND}digits5`,
        },
      ],
      [
        {
          text: "🌟 Эстетика (6 символов)",
          callback_data: `${CALLBACK_PREFIX.FIND}aesthetic6`,
        },
      ],
      [
        {
          text: "⬅️ Назад в меню",
          callback_data: CALLBACK_PREFIX.MENU,
        },
      ],
    ],
  };
}

function getResultKeyboard(activeMode) {
  const safeMode = SEARCH_MODES[activeMode] ? activeMode : "mixed5";
  const alternateMode = safeMode === "pattern5" ? "digits5" : "pattern5";

  return {
    inline_keyboard: [
      [
        {
          text: "🔎 Найти имя пользователя",
          callback_data: `${CALLBACK_PREFIX.FIND}${safeMode}`,
        },
      ],
      [
        {
          text: `⚡ Другой стиль (${SEARCH_MODES[alternateMode].shortLabel})`,
          callback_data: `${CALLBACK_PREFIX.FIND}${alternateMode}`,
        },
      ],
      [
        {
          text: "🎛 Выбрать режим",
          callback_data: CALLBACK_PREFIX.MODES,
        },
        {
          text: "⬅️ В меню",
          callback_data: CALLBACK_PREFIX.MENU,
        },
      ],
    ],
  };
}

function getBackToMenuKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: "🔎 Найти имя пользователя",
          callback_data: `${CALLBACK_PREFIX.FIND}mixed5`,
        },
      ],
      [
        {
          text: "⬅️ В главное меню",
          callback_data: CALLBACK_PREFIX.MENU,
        },
      ],
    ],
  };
}

async function callTelegramMethod(token, method, body) {
  const endpoint = `https://api.telegram.org/bot${token}/${method}`;
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  try {
    return await resp.json();
  } catch {
    return { ok: false };
  }
}

async function sendStartMenu(token, chatId) {
  const welcomeText =
    "👋 *Привет!*\n\n" +
    "Это бесплатный бот для поиска красивых и свободных юзернеймов в Telegram с оценкой коллекционности, символов и примерной ценности — *без рекламы и платных тарифов*.\n\n" +
    "Нажми *«Найти имя пользователя»*, чтобы подобрать вариант:";

  await callTelegramMethod(token, "sendMessage", {
    chat_id: chatId,
    text: welcomeText,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
    reply_markup: getMainMenuKeyboard(),
  });
}

async function editToMainMenu(token, chatId, messageId) {
  const text =
    "📋 *Главное меню*\n\n" +
    "Выбери действие:\n" +
    "• *Найти имя пользователя* — быстрый подбор красивого свободного имени\n" +
    "• *Все режимы* — поиск по симметрии, цифрам, `_` или длине\n" +
    "• *Коллекционность* — шкала редкости и примерной ценности";

  await callTelegramMethod(token, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
    reply_markup: getMainMenuKeyboard(),
  });
}

async function editToModesMenu(token, chatId, messageId) {
  const lines = Object.values(SEARCH_MODES).map(
    (m) => `• *${m.label}* — ${m.description}`
  );

  const text =
    "🎛 *Выбор режима поиска*\n\n" +
    lines.join("\n") +
    "\n\nНажми на нужный режим, чтобы сразу запустить поиск:";

  await callTelegramMethod(token, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
    reply_markup: getModesKeyboard(),
  });
}

async function editToRarityInfo(token, chatId, messageId) {
  const tierLines = Object.values(RARITY_TIERS).map(
    (t) =>
      `${t.badge} *${t.title}* (от ${t.minScore} баллов, ${t.priceRange})\n_${t.description}_`
  );

  const text =
    "💎 *Как считается коллекционность и ценность*\n\n" +
    tierLines.join("\n\n") +
    "\n\n*На что влияет балл:*\n" +
    "• длина (5 символов ценится выше)\n" +
    "• символы `_`, цифры, редкие буквы (`q`, `x`, `z`, `v`, `k`, `j`, `w`, `y`)\n" +
    "• повторы символов, палиндромы и симметрия";

  await callTelegramMethod(token, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
    reply_markup: getBackToMenuKeyboard(),
  });
}

async function editToHelpInfo(token, chatId, messageId) {
  const text =
    "ℹ️ *Как работает бот*\n\n" +
    "1. Бот генерирует набор красивых кандидатов под выбранный стиль.\n" +
    "2. Проверяет доступность через открытую страницу `t.me/username`.\n" +
    "3. Оценивает визуальную привлекательность, редкость и примерную ценность.\n\n" +
    "Бот работает на *Cloudflare Workers* (бесплатный план), не вставляет стороннюю рекламу и не требует оплат.";

  await callTelegramMethod(token, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
    reply_markup: getBackToMenuKeyboard(),
  });
}

async function runUsernameSearchFlow(token, chatId, messageId, mode) {
  const validMode = SEARCH_MODES[mode] ? mode : "mixed5";

  await callTelegramMethod(token, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text:
      `⏳ *Подбираю свободный юзернейм...*\n` +
      `Режим: *${SEARCH_MODES[validMode].label}*`,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
  });

  const found = await findBeautifulFreeUsername(validMode);

  if (!found) {
    await callTelegramMethod(token, "editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text:
        "😕 *Свободный вариант в этой пачке не попался.*\n\n" +
        "Попробуй ещё раз или переключи режим поиска.",
      parse_mode: "Markdown",
      disable_web_page_preview: true,
      reply_markup: getResultKeyboard(validMode),
    });
    return;
  }

  const cardText = buildResultMessage(found, validMode);

  await callTelegramMethod(token, "editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text: cardText,
    parse_mode: "Markdown",
    disable_web_page_preview: true,
    reply_markup: getResultKeyboard(validMode),
  });
}

async function handleIncomingMessage(token, message) {
  if (!message || !message.chat) return;
  const chatId = message.chat.id;
  const text = typeof message.text === "string" ? message.text.trim() : "";

  if (text === "/start" || text === "/menu" || text.startsWith("/start ")) {
    await sendStartMenu(token, chatId);
    return;
  }

  if (text === "/find" || text === "/search") {
    const loading = await callTelegramMethod(token, "sendMessage", {
      chat_id: chatId,
      text: "⏳ *Запускаю поиск красивого юзернейма...*",
      parse_mode: "Markdown",
    });
    if (loading && loading.ok && loading.result) {
      await runUsernameSearchFlow(token, chatId, loading.result.message_id, "mixed5");
    }
    return;
  }

  await callTelegramMethod(token, "sendMessage", {
    chat_id: chatId,
    text: "Используй меню ниже, чтобы найти красивый свободный юзернейм:",
    reply_markup: getMainMenuKeyboard(),
  });
}

async function handleIncomingCallback(token, callbackQuery) {
  if (!callbackQuery || !callbackQuery.message) return;

  const queryId = callbackQuery.id;
  const chatId = callbackQuery.message.chat.id;
  const messageId = callbackQuery.message.message_id;
  const data = typeof callbackQuery.data === "string" ? callbackQuery.data : "";

  await callTelegramMethod(token, "answerCallbackQuery", {
    callback_query_id: queryId,
  });

  if (data === CALLBACK_PREFIX.MENU) {
    await editToMainMenu(token, chatId, messageId);
  } else if (data === CALLBACK_PREFIX.MODES) {
    await editToModesMenu(token, chatId, messageId);
  } else if (data === CALLBACK_PREFIX.RARITY) {
    await editToRarityInfo(token, chatId, messageId);
  } else if (data === CALLBACK_PREFIX.HELP) {
    await editToHelpInfo(token, chatId, messageId);
  } else if (data.startsWith(CALLBACK_PREFIX.FIND)) {
    const mode = data.slice(CALLBACK_PREFIX.FIND.length);
    await runUsernameSearchFlow(token, chatId, messageId, mode);
  } else {
    await editToMainMenu(token, chatId, messageId);
  }
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "GET") {
      return new Response("Telegram Username Finder Worker is online.", {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response("Invalid JSON body", { status: 400 });
    }

    const token = resolveBotToken(env);

    const task = (async () => {
      if (update.message) {
        await handleIncomingMessage(token, update.message);
      } else if (update.callback_query) {
        await handleIncomingCallback(token, update.callback_query);
      }
    })();

    if (ctx && typeof ctx.waitUntil === "function") {
      ctx.waitUntil(task);
    } else {
      await task;
    }

    return new Response("OK", { status: 200 });
  },
};
