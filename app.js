(() => {
  'use strict';

  /* =========================================================
     1. Static Lore & Game Data
  ========================================================= */
  const SCHOOLS = [
    {
      id: 'wolf',
      name: 'Школа Волка',
      short: 'Волк',
      bonus: '+15% к урону мечом и знакам',
      desc: 'Твердыня Каэр Морхена. Баланс фехтования, ведьмачьих знаков и алхимии.',
      svg: `<svg viewBox="0 0 48 48" width="28" height="28" fill="none"><path d="M24 5L14 13L8 9L11 22L5 28L16 34L24 43L32 34L43 28L37 22L40 9L34 13L24 5Z" stroke="currentColor" stroke-width="2.2"/><path d="M17 21L21 24L17 26ZM31 21L27 24L31 26Z" fill="currentColor"/></svg>`
    },
    {
      id: 'cat',
      name: 'Школа Кота',
      short: 'Кот',
      bonus: '+25% к критическому удару',
      desc: 'Молниеносные атаки, лёгкие доспехи и смертоносная точность быстрых ударов.',
      svg: `<svg viewBox="0 0 48 48" width="28" height="28" fill="none"><path d="M12 10L18 18H30L36 10L39 26L24 41L9 26L12 10Z" stroke="currentColor" stroke-width="2.2"/><path d="M18 23L21 26L18 28ZM30 23L27 26L30 28Z" fill="currentColor"/></svg>`
    },
    {
      id: 'griffin',
      name: 'Школа Грифона',
      short: 'Грифон',
      bonus: '+30% к мощи Знаков',
      desc: 'Рыцарская выправка, усиленный Игни и Квен, быстрое восстановление энергии.',
      svg: `<svg viewBox="0 0 48 48" width="28" height="28" fill="none"><path d="M24 6L38 14L34 32L24 42L14 32L10 14L24 6Z" stroke="currentColor" stroke-width="2.2"/><path d="M18 20L24 15L30 20L24 29L18 20Z" stroke="currentColor" stroke-width="2"/></svg>`
    },
    {
      id: 'bear',
      name: 'Школа Медведя',
      short: 'Медведь',
      bonus: '+35% к броне и мощи Квена',
      desc: 'Суровые воины Скеллиге. Тяжёлые доспехи, мощные удары и несгибаемая стойкость.',
      svg: `<svg viewBox="0 0 48 48" width="28" height="28" fill="none"><path d="M14 11C10 11 8 15 10 19L12 33L24 41L36 33L38 19C40 15 38 11 34 11L29 14H19L14 11Z" stroke="currentColor" stroke-width="2.2"/><circle cx="19" cy="23" r="1.8" fill="currentColor"/><circle cx="29" cy="23" r="1.8" fill="currentColor"/></svg>`
    },
    {
      id: 'viper',
      name: 'Школа Змеи',
      short: 'Змея',
      bonus: '+25% к ядам и маслам',
      desc: 'Мастера скрытности и алхимии из Нильфгаарда. Смертельные клинки и токсины.',
      svg: `<svg viewBox="0 0 48 48" width="28" height="28" fill="none"><path d="M24 6L37 18L31 36L24 42L17 36L11 18L24 6Z" stroke="currentColor" stroke-width="2.2"/><path d="M24 14V32M19 20L24 25L29 20" stroke="currentColor" stroke-width="2"/></svg>`
    }
  ];

  const CONTRACTS = [
    {
      id: 'c-leshen',
      title: 'Лихо лесное',
      region: 'Велен',
      danger: 'high',
      dangerLabel: 'Опасность: Высокая',
      reward: 380,
      xp: 220,
      desc: 'Старый Леший не даёт дровосекам войти в чащу у Подлесья. Срубите его тотемы и сожгите корни.'
    },
    {
      id: 'c-griffin',
      title: 'Бестия из Белого Сада',
      region: 'Велен',
      danger: 'medium',
      dangerLabel: 'Опасность: Средняя',
      reward: 240,
      xp: 150,
      desc: 'Крупный королевский грифон разоряет обозы на нильфгаардском тракте. Нужен арбалет и Аард.'
    },
    {
      id: 'c-katakan',
      title: 'Пьяный кровосос Оксенфурта',
      region: 'Новиград',
      danger: 'high',
      dangerLabel: 'Опасность: Высокая',
      reward: 420,
      xp: 260,
      desc: 'Высший вампир катакан охотится на подвыпивших горожан по ночам. Приготовьте «Чёрную кровь».'
    },
    {
      id: 'c-noonwraith',
      title: 'Полуденница у колодца',
      region: 'Новиград',
      danger: 'medium',
      dangerLabel: 'Опасность: Средняя',
      reward: 210,
      xp: 130,
      desc: 'Призрак невесты появляется в полдень близ заброшенной деревни. Без знака Ирден клинок пройдёт сквозь неё.'
    },
    {
      id: 'c-ekhidna',
      title: 'Пропавший жених Скеллиге',
      region: 'Скеллиге',
      danger: 'medium',
      dangerLabel: 'Опасность: Средняя',
      reward: 290,
      xp: 175,
      desc: 'Сирены и эхидны утащили моряка в прибрежные гроты Ард Скеллига. Пригодится рог Хаглара.'
    },
    {
      id: 'c-hunt-hound',
      title: 'Разведчик Дикой Охоты',
      region: 'Каэр Морхен',
      danger: 'high',
      dangerLabel: 'Опасность: Смертельная',
      reward: 520,
      xp: 320,
      desc: 'Ледяной разлом у северного перевала выпустил гончих и всадника Aen Elle. Держите Квен наготове.'
    }
  ];

  const BESTIARY = [
    {
      id: 'b-leshen',
      name: 'Древний Леший',
      category: 'Реликты',
      desc: 'Хозяин вековых пущ. Управляет корнями, призывает волков и воронов.',
      weaknesses: ['Масло от реликтов', 'Знак Игни', 'Двимеритовая бомба']
    },
    {
      id: 'b-wild-hunt',
      name: 'Гончая Дикой Охоты',
      category: 'Дикая Охота',
      desc: 'Ледяной зверь из иного мира, закованный в морозный панцирь.',
      weaknesses: ['Масло от инсектоидов', 'Знак Игни', 'Знак Аксий']
    },
    {
      id: 'b-noonwraith',
      name: 'Полуденница',
      category: 'Проклятые',
      desc: 'Порождение трагической смерти и палящего солнца, ослепляющее жертву.',
      weaknesses: ['Масло против призраков', 'Знак Ирден', 'Лунная пыль']
    },
    {
      id: 'b-griffin',
      name: 'Архигрифон',
      category: 'Гибриды',
      desc: 'Смесь орла и льва, способная сбить всадника одним взмахом крыльев.',
      weaknesses: ['Масло от гибридов', 'Знак Аард', 'Картечь']
    },
    {
      id: 'b-fiend',
      name: 'Бес',
      category: 'Реликты',
      desc: 'Огромный рогатый зверь, способный гипнотизировать добычу третьим глазом.',
      weaknesses: ['Масло от реликтов', 'Сон дракона', 'Чёртов гриб']
    },
    {
      id: 'b-navigator',
      name: 'Воин Aen Elle',
      category: 'Дикая Охота',
      desc: 'Элитный всадник свиты Эредина в костяно-стальной броне.',
      weaknesses: ['Элементальное масло', 'Знак Квен', 'Знак Ирден']
    }
  ];

  /* =========================================================
     2. Pure-JS SHA-256 & Storage Helpers (works on file://)
  ========================================================= */
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;

    let hash = (sha256.h = sha256.h || []);
    let k = (sha256.k = sha256.k || []);
    let primeCounter = k.length;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += '\x80';
    while ((ascii.length % 64) - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      hash = hash.slice(0, 8);

      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function hashPassword(password, salt) {
    const encoded = unescape(encodeURIComponent(`${salt}:${password}:w3_wild_hunt`));
    return sha256(encoded);
  }

  function createSalt() {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(2);
      window.crypto.getRandomValues(arr);
      return `${arr[0].toString(16)}${arr[1].toString(16)}`;
    }
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 8)}`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  /* =========================================================
     3. Persistence, API Client & Sync Queue
  ========================================================= */
  const STORAGE_USERS_KEY = 'w3_guild_users_v1';
  const STORAGE_SESSION_KEY = 'w3_guild_session_v1';
  const STORAGE_TOKEN_KEY = 'w3_guild_token_v1';
  const STORAGE_SYNC_QUEUE_KEY = 'w3_guild_sync_queue_v1';
  const API_BASE = window.location.protocol.startsWith('http') ? '' : 'http://localhost:8080';

  function loadUsers() {
    try {
      const raw = localStorage.getItem(STORAGE_USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {
      // Fallback to seed below
    }

    const demoSalt = 'kaer1272';
    const seed = [
      {
        id: 'u-geralt',
        username: 'geralt',
        displayName: 'Геральт из Ривии',
        email: 'geralt@kaermorhen.net',
        school: 'wolf',
        salt: demoSalt,
        passwordHash: hashPassword('witcher3', demoSalt),
        crowns: 1450,
        xp: 1150,
        accent: 'gold',
        activeContracts: ['c-hunt-hound'],
        completedContracts: [
          {
            id: 'c-griffin',
            title: 'Бестия из Белого Сада',
            reward: 240,
            xp: 150,
            completedAt: '1272-05-14'
          }
        ],
        savedBestiary: ['b-leshen', 'b-wild-hunt']
      }
    ];
    saveUsers(seed);
    return seed;
  }

  function saveUsers(list) {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(list));
  }

  function upsertLocalUser(serverUser) {
    if (!serverUser || !serverUser.id) return;
    const idx = users.findIndex((u) => u.id === serverUser.id);
    const merged = {
      ...(idx >= 0 ? users[idx] : {}),
      ...serverUser,
      activeContracts: Array.isArray(serverUser.activeContracts) ? serverUser.activeContracts : [],
      completedContracts: Array.isArray(serverUser.completedContracts) ? serverUser.completedContracts : [],
      savedBestiary: Array.isArray(serverUser.savedBestiary) ? serverUser.savedBestiary : []
    };
    if (idx >= 0) users[idx] = merged;
    else users.push(merged);
    saveUsers(users);
  }

  function getSessionUserId() {
    return (
      localStorage.getItem(STORAGE_SESSION_KEY) ||
      sessionStorage.getItem(STORAGE_SESSION_KEY) ||
      null
    );
  }

  function getSessionToken() {
    return (
      localStorage.getItem(STORAGE_TOKEN_KEY) ||
      sessionStorage.getItem(STORAGE_TOKEN_KEY) ||
      null
    );
  }

  function getSessionRemember() {
    return Boolean(localStorage.getItem(STORAGE_SESSION_KEY) || localStorage.getItem(STORAGE_TOKEN_KEY));
  }

  function setSession(userId, remember, token) {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    sessionStorage.removeItem(STORAGE_SESSION_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    sessionStorage.removeItem(STORAGE_TOKEN_KEY);

    if (userId) {
      const store = remember ? localStorage : sessionStorage;
      store.setItem(STORAGE_SESSION_KEY, userId);
      if (token) store.setItem(STORAGE_TOKEN_KEY, token);
    }
  }

  function loadSyncQueue() {
    try {
      const raw = localStorage.getItem(STORAGE_SYNC_QUEUE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveSyncQueue(queue) {
    localStorage.setItem(STORAGE_SYNC_QUEUE_KEY, JSON.stringify(queue));
  }

  async function apiFetch(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const headers = { ...(options.headers || {}) };
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json; charset=utf-8';
    }
    const token = getSessionToken();
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
        signal: controller.signal
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (_) {
        data = {};
      }
      return { ok: res.ok, status: res.status, data, networkError: false };
    } catch (_) {
      return { ok: false, status: 0, data: {}, networkError: true };
    } finally {
      clearTimeout(timer);
    }
  }

  /* =========================================================
     4. Application State & DB Synchronization
  ========================================================= */
  let users = loadUsers();
  let currentUserId = getSessionUserId();
  let contractRegionFilter = 'all';
  let bestiaryCategoryFilter = 'all';
  let activeCabinetTab = 'active-contracts';
  let dbOnline = false;
  let syncState = 'offline';
  let lastSyncedAt = null;
  let isSyncing = false;

  function getCurrentUser() {
    if (!currentUserId) return null;
    return users.find((u) => u.id === currentUserId) || null;
  }

  function updateCurrentUser(mutator) {
    const idx = users.findIndex((u) => u.id === currentUserId);
    if (idx === -1) return null;
    mutator(users[idx]);
    saveUsers(users);
    return users[idx];
  }

  function formatTime(ts) {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  function updateSyncUi() {
    const pill = document.getElementById('db-sync-pill');
    const label = document.getElementById('db-sync-label');
    const cabinetMeta = document.getElementById('cabinet-sync-meta');
    const pendingCount = currentUserId
      ? loadSyncQueue().filter((q) => q.userId === currentUserId).length
      : 0;

    if (pill && label) {
      pill.classList.remove('online', 'syncing', 'offline');
      if (syncState === 'syncing') {
        pill.classList.add('syncing');
        label.textContent = 'Синхронизация с БД...';
      } else if (dbOnline) {
        pill.classList.add('online');
        label.textContent = pendingCount > 0 ? `БД: в очереди (${pendingCount})` : 'БД: SQLite онлайн';
      } else {
        pill.classList.add('offline');
        label.textContent = pendingCount > 0 ? `Офлайн • в очереди: ${pendingCount}` : 'Локальный режим';
      }
    }

    if (cabinetMeta) {
      if (syncState === 'syncing') {
        cabinetMeta.textContent = 'Синхронизация с SQLite...';
      } else if (dbOnline && lastSyncedAt) {
        cabinetMeta.textContent = `Синхронизировано с БД в ${formatTime(lastSyncedAt)}`;
      } else if (dbOnline) {
        cabinetMeta.textContent = 'БД SQLite подключена';
      } else if (pendingCount > 0) {
        cabinetMeta.textContent = `Офлайн • изменений в очереди: ${pendingCount}`;
      } else {
        cabinetMeta.textContent = 'Локальный кэш (запустите server.exe для БД)';
      }
    }
  }

  function enqueueOperation(op) {
    if (!currentUserId) return;
    const queue = loadSyncQueue();
    queue.push({
      ...op,
      userId: currentUserId,
      opId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    });
    saveSyncQueue(queue);
    updateSyncUi();
    syncWithServer({ manual: false });
  }

  async function syncWithServer({ manual = false } = {}) {
    if (isSyncing) return;
    isSyncing = true;
    syncState = 'syncing';
    updateSyncUi();

    try {
      const token = getSessionToken();
      const user = getCurrentUser();

      if (!token || !user) {
        const health = await apiFetch('/api/health');
        dbOnline = health.ok;
        syncState = dbOnline ? 'online' : 'offline';
        updateSyncUi();
        if (manual) {
          showToast(
            dbOnline
              ? 'База данных SQLite подключена и готова к работе.'
              : 'Сервер БД недоступен. Запустите start.bat или server.exe.',
            !dbOnline
          );
        }
        return;
      }

      const fullQueue = loadSyncQueue();
      const userOps = fullQueue.filter((item) => item.userId === user.id);

      let res;
      if (userOps.length > 0) {
        res = await apiFetch('/api/sync', {
          method: 'POST',
          body: JSON.stringify({ operations: userOps })
        });
      } else {
        res = await apiFetch('/api/me', { method: 'GET' });
      }

      if (res.networkError) {
        dbOnline = false;
        syncState = 'offline';
        updateSyncUi();
        if (manual) {
          showToast('Сервер БД не отвечает. Изменения сохранены в очередь синхронизации.', true);
        }
        return;
      }

      if (res.status === 401) {
        dbOnline = true;
        syncState = 'online';
        setSession(null, false, null);
        currentUserId = null;
        renderAll();
        showToast('Сессия в базе данных истекла. Войдите снова.', true);
        return;
      }

      if (res.ok && res.data && res.data.user) {
        if (userOps.length > 0) {
          const syncedIds = new Set(userOps.map((o) => o.opId));
          const remaining = loadSyncQueue().filter((item) => !syncedIds.has(item.opId));
          saveSyncQueue(remaining);
        }

        const prevSnapshot = JSON.stringify(getCurrentUser());
        upsertLocalUser(res.data.user);
        dbOnline = true;
        syncState = 'online';
        lastSyncedAt = res.data.syncedAt || Date.now();

        if (JSON.stringify(getCurrentUser()) !== prevSnapshot) {
          renderAll();
        } else {
          updateSyncUi();
        }

        if (manual) {
          showToast('Данные успешно синхронизированы с базой SQLite.');
        }
      }
    } finally {
      isSyncing = false;
      if (syncState === 'syncing') {
        syncState = dbOnline ? 'online' : 'offline';
      }
      updateSyncUi();
    }
  }

  function getSchool(schoolId) {
    return SCHOOLS.find((s) => s.id === schoolId) || SCHOOLS[0];
  }

  function getRankInfo(xp) {
    const level = Math.floor(xp / 500) + 1;
    const progress = xp % 500;
    let rank = 'Ученик Каэр Морхена';
    if (level >= 5) rank = 'Гроссмейстер Школы';
    else if (level === 4) rank = 'Мастер клинка';
    else if (level === 3) rank = 'Опытный охотник';
    else if (level === 2) rank = 'Следопыт';
    return { level, progress, pct: Math.min(100, Math.round((progress / 500) * 100)), rank };
  }

  /* =========================================================
     5. DOM References
  ========================================================= */
  const headerAuthControls = document.getElementById('header-auth-controls');
  const mobileAuthControls = document.getElementById('mobile-auth-controls');
  const heroPrimaryBtn = document.getElementById('hero-primary-btn');
  const cabinetSection = document.getElementById('witcher-cabinet');

  const authModal = document.getElementById('auth-modal');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const loginError = document.getElementById('login-error');
  const registerError = document.getElementById('register-error');

  const profileModal = document.getElementById('profile-modal');
  const profileForm = document.getElementById('profile-form');
  const profileFeedback = document.getElementById('profile-feedback');

  const toastStack = document.getElementById('toast-stack');

  /* =========================================================
     6. UI Helpers (Toasts, Modals, School Pickers)
  ========================================================= */
  function showToast(message, isError = false) {
    const el = document.createElement('div');
    el.className = `toast${isError ? ' error' : ''}`;
    el.textContent = message;
    toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function setAlert(el, message, isSuccess = false) {
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      el.classList.remove('success');
      return;
    }
    el.hidden = false;
    el.textContent = message;
    el.classList.toggle('success', isSuccess);
  }

  function openAuthModal(mode = 'login', hint = '') {
    switchAuthMode(mode);
    setAlert(loginError, '');
    setAlert(registerError, '');
    if (hint) {
      setAlert(mode === 'login' ? loginError : registerError, hint, false);
    }
    authModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const input = mode === 'login'
        ? document.getElementById('login-identifier')
        : document.getElementById('reg-username');
      if (input) input.focus();
    }, 60);
  }

  function closeAuthModal() {
    authModal.hidden = true;
    document.body.style.overflow = '';
  }

  function switchAuthMode(mode) {
    const isLogin = mode === 'login';
    document.querySelectorAll('.auth-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.authMode === mode);
    });
    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
    document.getElementById('auth-modal-title').textContent = isLogin
      ? 'Врата Каэр Морхена'
      : 'Испытание Травами';
    document.getElementById('auth-subtitle').textContent = isLogin
      ? 'Войдите в гильдию, чтобы управлять заказами и бестиарием'
      : 'Создайте личное дело ведьмака и выберите свою Школу';
  }

  function renderSchoolPicker(containerId, hiddenInputId, selectedId) {
    const container = document.getElementById(containerId);
    const hiddenInput = document.getElementById(hiddenInputId);
    hiddenInput.value = selectedId;

    container.innerHTML = SCHOOLS.map(
      (s) => `
      <button
        type="button"
        class="school-option ${s.id === selectedId ? 'selected' : ''}"
        data-school-pick="${s.id}"
      >
        ${s.svg}
        <span>${s.short}</span>
      </button>
    `
    ).join('');

    container.querySelectorAll('[data-school-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.schoolPick;
        hiddenInput.value = picked;
        container.querySelectorAll('.school-option').forEach((o) => {
          o.classList.toggle('selected', o.dataset.schoolPick === picked);
        });
      });
    });
  }

  function applyAccent(accent) {
    const valid = ['gold', 'frost', 'igni', 'axii'].includes(accent) ? accent : 'gold';
    document.body.setAttribute('data-accent', valid);
    document.querySelectorAll('[data-set-accent]').forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.setAccent === valid);
    });
  }

  /* =========================================================
     7. Render Functions
  ========================================================= */
  function renderHeaderAuth() {
    const user = getCurrentUser();

    if (!user) {
      const guestMarkup = `
        <button class="btn btn-outline btn-sm" data-open-auth="login">Войти</button>
        <button class="btn btn-primary btn-sm" data-open-auth="register">Регистрация</button>
      `;
      headerAuthControls.innerHTML = guestMarkup;
      mobileAuthControls.innerHTML = guestMarkup;
      heroPrimaryBtn.textContent = 'Принять посвящение';
    } else {
      const school = getSchool(user.school);
      const desktopMarkup = `
        <button class="user-pill" id="scroll-to-cabinet-btn" title="Открыть кабинет ведьмака">
          <span class="user-pill-icon">${school.svg}</span>
          <span class="user-pill-meta">
            <span class="user-pill-name">${escapeHtml(user.displayName)}</span>
            <span class="user-pill-sub">${user.crowns} крон • ${school.short}</span>
          </span>
        </button>
        <button class="btn btn-outline btn-sm" id="header-logout-btn">Выйти</button>
      `;
      const mobileMarkup = `
        <a href="#witcher-cabinet" class="btn btn-primary btn-sm" id="mobile-cabinet-link">Кабинет (${escapeHtml(user.displayName)})</a>
        <button class="btn btn-danger btn-sm" id="mobile-logout-btn">Выйти</button>
      `;
      headerAuthControls.innerHTML = desktopMarkup;
      mobileAuthControls.innerHTML = mobileMarkup;
      heroPrimaryBtn.textContent = 'Открыть кабинет ведьмака';
    }

    document.querySelectorAll('[data-open-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeMobileMenu();
        openAuthModal(btn.dataset.openAuth);
      });
    });

    const scrollBtn = document.getElementById('scroll-to-cabinet-btn');
    if (scrollBtn) {
      scrollBtn.addEventListener('click', () => {
        cabinetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const headerLogout = document.getElementById('header-logout-btn');
    if (headerLogout) headerLogout.addEventListener('click', handleLogout);

    const mobileLogout = document.getElementById('mobile-logout-btn');
    if (mobileLogout) mobileLogout.addEventListener('click', handleLogout);

    const mobileCabinet = document.getElementById('mobile-cabinet-link');
    if (mobileCabinet) mobileCabinet.addEventListener('click', closeMobileMenu);
  }

  function renderCabinet() {
    const user = getCurrentUser();
    if (!user) {
      cabinetSection.hidden = true;
      applyAccent('gold');
      return;
    }

    cabinetSection.hidden = false;
    applyAccent(user.accent || 'gold');

    const school = getSchool(user.school);
    const rankInfo = getRankInfo(user.xp);

    document.getElementById('cabinet-school-icon').innerHTML = school.svg;
    document.getElementById('cabinet-username').textContent = user.displayName;
    document.getElementById('cabinet-school-name').textContent = school.name;
    document.getElementById('cabinet-rank').textContent = rankInfo.rank;
    document.getElementById('cabinet-crowns').textContent = user.crowns;
    document.getElementById('cabinet-level').textContent = rankInfo.level;
    document.getElementById('cabinet-xp-text').textContent = `${rankInfo.progress} / 500 опыта`;
    document.getElementById('cabinet-xp-fill').style.width = `${rankInfo.pct}%`;

    document.getElementById('tab-active-count').textContent = user.activeContracts.length;
    document.getElementById('tab-saved-count').textContent = user.savedBestiary.length;
    document.getElementById('tab-completed-count').textContent = user.completedContracts.length;

    const panel = document.getElementById('cabinet-tab-content');

    if (activeCabinetTab === 'active-contracts') {
      if (user.activeContracts.length === 0) {
        panel.innerHTML = `
          <div class="cabinet-empty">
            У вас нет активных заказов. Спуститесь к <a href="#contracts" class="link-btn">доске объявлений</a>, чтобы взять контракт.
          </div>
        `;
      } else {
        panel.innerHTML = user.activeContracts
          .map((cid) => CONTRACTS.find((c) => c.id === cid))
          .filter(Boolean)
          .map(
            (c) => `
            <div class="cabinet-item">
              <div>
                <div class="region-tag" style="display:inline-block;margin-bottom:8px;">${c.region}</div>
                <h4>${escapeHtml(c.title)}</h4>
                <p style="font-size:0.84rem;color:var(--text-muted);margin-top:6px;">Награда: ${c.reward} крон • +${c.xp} опыта</p>
              </div>
              <div class="cabinet-item-actions">
                <button class="btn btn-primary btn-sm" data-complete-contract="${c.id}">Сдать заказ</button>
                <button class="btn btn-outline btn-sm" data-abandon-contract="${c.id}">Отказаться</button>
              </div>
            </div>
          `
          )
          .join('');
      }
    } else if (activeCabinetTab === 'saved-bestiary') {
      if (user.savedBestiary.length === 0) {
        panel.innerHTML = `
          <div class="cabinet-empty">
            Избранный бестиарий пуст. Отметьте чудовищ в разделе <a href="#bestiary" class="link-btn">Бестиарий</a>.
          </div>
        `;
      } else {
        panel.innerHTML = user.savedBestiary
          .map((bid) => BESTIARY.find((b) => b.id === bid))
          .filter(Boolean)
          .map(
            (b) => `
            <div class="cabinet-item">
              <div>
                <div class="monster-cat">${b.category}</div>
                <h4>${escapeHtml(b.name)}</h4>
                <div class="weakness-list" style="margin-top:8px;">
                  ${b.weaknesses.map((w) => `<span class="weakness-chip">${w}</span>`).join('')}
                </div>
              </div>
              <div class="cabinet-item-actions">
                <button class="btn btn-outline btn-sm" data-toggle-bookmark="${b.id}">Убрать из журнала</button>
              </div>
            </div>
          `
          )
          .join('');
      }
    } else {
      if (user.completedContracts.length === 0) {
        panel.innerHTML = `
          <div class="cabinet-empty">
            Летопись побед пока пуста. Выполните первый контракт с доски объявлений!
          </div>
        `;
      } else {
        panel.innerHTML = user.completedContracts
          .slice()
          .reverse()
          .map(
            (entry) => `
            <div class="cabinet-item">
              <div>
                <div class="meta-tag" style="display:inline-block;margin-bottom:8px;">Выполнено • ${escapeHtml(entry.completedAt)}</div>
                <h4>${escapeHtml(entry.title)}</h4>
                <p style="font-size:0.84rem;color:var(--accent-strong);margin-top:6px;">Получено: +${entry.reward} крон, +${entry.xp} опыта</p>
              </div>
            </div>
          `
          )
          .join('');
      }
    }

    panel.querySelectorAll('[data-complete-contract]').forEach((btn) => {
      btn.addEventListener('click', () => completeContract(btn.dataset.completeContract));
    });
    panel.querySelectorAll('[data-abandon-contract]').forEach((btn) => {
      btn.addEventListener('click', () => abandonContract(btn.dataset.abandonContract));
    });
    panel.querySelectorAll('[data-toggle-bookmark]').forEach((btn) => {
      btn.addEventListener('click', () => toggleBookmark(btn.dataset.toggleBookmark));
    });
  }

  function renderContracts() {
    const user = getCurrentUser();
    const list =
      contractRegionFilter === 'all'
        ? CONTRACTS
        : CONTRACTS.filter((c) => c.region === contractRegionFilter);

    const grid = document.getElementById('contracts-grid');
    grid.innerHTML = list
      .map((c) => {
        const isActive = user && user.activeContracts.includes(c.id);
        const isDone = user && user.completedContracts.some((done) => done.id === c.id);

        let actionHtml = `<button class="btn btn-primary btn-sm" data-accept-contract="${c.id}">Взять заказ</button>`;
        if (isActive) {
          actionHtml = `<button class="btn btn-outline btn-sm" data-complete-contract="${c.id}">Сдать заказ</button>`;
        } else if (isDone) {
          actionHtml = `<button class="btn btn-outline btn-sm" data-accept-contract="${c.id}">Взять повторно</button>`;
        }

        return `
        <article class="contract-card">
          <div>
            <div class="contract-top">
              <span class="region-tag">${c.region}</span>
              <span class="danger-badge ${c.danger === 'high' ? 'danger-high' : 'danger-medium'}">${c.dangerLabel}</span>
            </div>
            <h3 class="contract-title">${c.title}</h3>
            <p class="contract-desc">${c.desc}</p>
          </div>

          <div class="contract-footer">
            <div class="contract-reward">
              <strong>${c.reward} крон</strong>
              <span>+${c.xp} опыта гильдии</span>
            </div>
            ${actionHtml}
          </div>
        </article>
      `;
      })
      .join('');

    grid.querySelectorAll('[data-accept-contract]').forEach((btn) => {
      btn.addEventListener('click', () => acceptContract(btn.dataset.acceptContract));
    });
    grid.querySelectorAll('[data-complete-contract]').forEach((btn) => {
      btn.addEventListener('click', () => completeContract(btn.dataset.completeContract));
    });
  }

  function renderBestiary() {
    const user = getCurrentUser();
    const list =
      bestiaryCategoryFilter === 'all'
        ? BESTIARY
        : BESTIARY.filter((b) => b.category === bestiaryCategoryFilter);

    const grid = document.getElementById('bestiary-grid');
    grid.innerHTML = list
      .map((b) => {
        const isSaved = user && user.savedBestiary.includes(b.id);
        return `
        <article class="monster-card">
          <div>
            <div class="monster-cat">${b.category}</div>
            <h3>${b.name}</h3>
            <p>${b.desc}</p>
          </div>
          <div>
            <div class="weakness-list" style="margin-bottom:12px;">
              ${b.weaknesses.map((w) => `<span class="weakness-chip">${w}</span>`).join('')}
            </div>
            <button class="btn ${isSaved ? 'btn-primary' : 'btn-outline'} btn-sm btn-full" data-toggle-bookmark="${b.id}">
              ${isSaved ? 'В личном бестиарии ✓' : 'Сохранить в бестиарий'}
            </button>
          </div>
        </article>
      `;
      })
      .join('');

    grid.querySelectorAll('[data-toggle-bookmark]').forEach((btn) => {
      btn.addEventListener('click', () => toggleBookmark(btn.dataset.toggleBookmark));
    });
  }

  function renderSchools() {
    const grid = document.getElementById('schools-grid');
    grid.innerHTML = SCHOOLS.map(
      (s) => `
      <article class="school-card">
        <div class="school-icon-box">${s.svg}</div>
        <h3>${s.name}</h3>
        <span class="school-bonus">${s.bonus}</span>
        <p>${s.desc}</p>
      </article>
    `
    ).join('');
  }

  function renderAll() {
    renderHeaderAuth();
    renderCabinet();
    renderContracts();
    renderBestiary();
    updateSyncUi();
  }

  /* =========================================================
     8. Auth & Gameplay Actions
  ========================================================= */
  function acceptContract(contractId) {
    const user = getCurrentUser();
    if (!user) {
      openAuthModal('login', 'Войдите или зарегистрируйтесь, чтобы брать ведьмачьи заказы.');
      return;
    }
    if (user.activeContracts.includes(contractId)) {
      showToast('Этот заказ уже у вас в журнале.');
      return;
    }
    const contract = CONTRACTS.find((c) => c.id === contractId);
    if (!contract) return;

    updateCurrentUser((u) => {
      u.activeContracts.push(contractId);
    });
    showToast(`Принят заказ: «${contract.title}»`);
    renderAll();
    enqueueOperation({ type: 'accept_contract', contractId });
  }

  function completeContract(contractId) {
    const contract = CONTRACTS.find((c) => c.id === contractId);
    if (!contract) return;

    updateCurrentUser((u) => {
      u.activeContracts = u.activeContracts.filter((id) => id !== contractId);
      u.crowns += contract.reward;
      u.xp += contract.xp;
      u.completedContracts.push({
        id: contract.id,
        title: contract.title,
        reward: contract.reward,
        xp: contract.xp,
        completedAt: new Date().toISOString().slice(0, 10)
      });
    });

    showToast(`Заказ выполнен! +${contract.reward} крон и +${contract.xp} опыта`);
    renderAll();
    enqueueOperation({ type: 'complete_contract', contractId });
  }

  function abandonContract(contractId) {
    updateCurrentUser((u) => {
      u.activeContracts = u.activeContracts.filter((id) => id !== contractId);
    });
    showToast('Вы отказались от заказа.');
    renderAll();
    enqueueOperation({ type: 'abandon_contract', contractId });
  }

  function toggleBookmark(monsterId) {
    const user = getCurrentUser();
    if (!user) {
      openAuthModal('login', 'Войдите, чтобы сохранять записи бестиария в личный журнал.');
      return;
    }

    const monster = BESTIARY.find((b) => b.id === monsterId);
    let added = false;
    updateCurrentUser((u) => {
      if (u.savedBestiary.includes(monsterId)) {
        u.savedBestiary = u.savedBestiary.filter((id) => id !== monsterId);
      } else {
        u.savedBestiary.push(monsterId);
        added = true;
      }
    });

    if (monster) {
      showToast(
        added
          ? `«${monster.name}» добавлен в ваш бестиарий`
          : `«${monster.name}» убран из избранного`
      );
    }
    renderAll();
    enqueueOperation({ type: 'toggle_bestiary', monsterId, saved: added });
  }

  async function handleLogout() {
    const token = getSessionToken();
    if (token) {
      apiFetch('/api/auth/logout', { method: 'POST' });
    }
    setSession(null, false, null);
    currentUserId = null;
    closeMobileMenu();
    showToast('Вы покинули гильдию. Удачи на Пути!');
    renderAll();
  }

  function loginAsUser(user, remember, token = null) {
    upsertLocalUser(user);
    currentUserId = user.id;
    setSession(user.id, remember, token);
    closeAuthModal();
    renderAll();
    showToast(`Добро пожаловать на Путь, ${user.displayName}!`);
    if (token) {
      syncWithServer({ manual: false });
    }
  }

  /* =========================================================
     9. Form Handlers (Login, Register, Profile)
  ========================================================= */
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert(loginError, '');

    const rawIdentifier = document.getElementById('login-identifier').value.trim();
    const identifier = rawIdentifier.toLowerCase();
    const password = document.getElementById('login-password').value;
    const remember = document.getElementById('login-remember').checked;

    if (!identifier || !password) {
      setAlert(loginError, 'Введите имя ведьмака (или email) и пароль.');
      return;
    }

    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: rawIdentifier, password })
    });

    if (!res.networkError) {
      dbOnline = true;
      syncState = 'online';
      if (!res.ok) {
        setAlert(loginError, res.data.error || 'Не удалось выполнить вход.');
        updateSyncUi();
        return;
      }
      lastSyncedAt = res.data.syncedAt || Date.now();
      loginAsUser(res.data.user, remember, res.data.token);
      return;
    }

    // Offline fallback when server.exe is not running
    dbOnline = false;
    syncState = 'offline';
    const user = users.find(
      (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
    );
    if (!user) {
      setAlert(loginError, 'Ведьмак с таким именем или почтой не найден в локальном кэше.');
      updateSyncUi();
      return;
    }

    const candidateHash = hashPassword(password, user.salt);
    if (candidateHash !== user.passwordHash) {
      setAlert(loginError, 'Неверный пароль. Проверьте раскладку и повторите попытку.');
      updateSyncUi();
      return;
    }

    loginAsUser(user, remember, null);
  });

  document.getElementById('demo-login-btn').addEventListener('click', async () => {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier: 'geralt', password: 'witcher3' })
    });

    if (!res.networkError && res.ok) {
      dbOnline = true;
      syncState = 'online';
      lastSyncedAt = res.data.syncedAt || Date.now();
      loginAsUser(res.data.user, true, res.data.token);
      return;
    }

    const demo = users.find((u) => u.id === 'u-geralt') || users[0];
    if (demo) loginAsUser(demo, true, null);
  });

  // Password strength meter
  const regPasswordInput = document.getElementById('reg-password');
  regPasswordInput.addEventListener('input', () => {
    const val = regPasswordInput.value;
    const bar = document.querySelector('#password-strength .strength-bar span');
    const label = document.getElementById('strength-label');

    let score = 0;
    if (val.length >= 6) score += 1;
    if (val.length >= 10) score += 1;
    if (/[A-ZА-Я0-9]/.test(val)) score += 1;
    if (/[^A-Za-zА-Яа-я0-9]/.test(val)) score += 1;

    const states = [
      { w: '0%', color: 'transparent', text: 'Надёжность: —' },
      { w: '28%', color: '#d14d4d', text: 'Надёжность: Слабый' },
      { w: '55%', color: '#c9a252', text: 'Надёжность: Средний' },
      { w: '80%', color: '#6ec4e8', text: 'Надёжность: Надёжный' },
      { w: '100%', color: '#52b788', text: 'Надёжность: Мастерский' }
    ];
    const state = val.length === 0 ? states[0] : states[Math.max(1, score)];
    bar.style.width = state.w;
    bar.style.background = state.color;
    label.textContent = state.text;
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setAlert(registerError, '');

    const rawUsername = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const school = document.getElementById('reg-school').value;
    const password = document.getElementById('reg-password').value;
    const passwordConfirm = document.getElementById('reg-password-confirm').value;
    const codexAccepted = document.getElementById('reg-codex').checked;

    if (rawUsername.length < 3 || rawUsername.length > 24) {
      setAlert(registerError, 'Имя ведьмака должно содержать от 3 до 24 символов.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAlert(registerError, 'Укажите корректный адрес электронной почты.');
      return;
    }

    if (password.length < 6) {
      setAlert(registerError, 'Пароль должен быть не короче 6 символов.');
      return;
    }

    if (password !== passwordConfirm) {
      setAlert(registerError, 'Пароли не совпадают.');
      return;
    }

    if (!codexAccepted) {
      setAlert(registerError, 'Необходимо принять Кодекс Ведьмака.');
      return;
    }

    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username: rawUsername, email, school, password })
    });

    if (!res.networkError) {
      dbOnline = true;
      syncState = 'online';
      if (!res.ok) {
        setAlert(registerError, res.data.error || 'Не удалось завершить регистрацию.');
        updateSyncUi();
        return;
      }
      lastSyncedAt = res.data.syncedAt || Date.now();
      registerForm.reset();
      renderSchoolPicker('reg-school-picker', 'reg-school', 'wolf');
      loginAsUser(res.data.user, true, res.data.token);
      cabinetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // Offline fallback
    dbOnline = false;
    syncState = 'offline';
    const usernameExists = users.some(
      (u) => u.username.toLowerCase() === rawUsername.toLowerCase()
    );
    if (usernameExists) {
      setAlert(registerError, 'Это имя ведьмака уже занято. Выберите другое.');
      return;
    }

    const emailExists = users.some((u) => u.email.toLowerCase() === email);
    if (emailExists) {
      setAlert(registerError, 'Эта почта уже зарегистрирована в гильдии.');
      return;
    }

    const salt = createSalt();
    const newUser = {
      id: `u-${Date.now().toString(36)}`,
      username: rawUsername,
      displayName: rawUsername,
      email,
      school: school || 'wolf',
      salt,
      passwordHash: hashPassword(password, salt),
      crowns: 250,
      xp: 0,
      accent: 'gold',
      activeContracts: [],
      completedContracts: [],
      savedBestiary: []
    };

    users.push(newUser);
    saveUsers(users);
    registerForm.reset();
    renderSchoolPicker('reg-school-picker', 'reg-school', 'wolf');
    loginAsUser(newUser, true, null);
    cabinetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Profile Settings Modal
  document.getElementById('edit-profile-btn').addEventListener('click', () => {
    const user = getCurrentUser();
    if (!user) return;
    setAlert(profileFeedback, '');
    document.getElementById('prof-displayname').value = user.displayName;
    document.getElementById('prof-new-password').value = '';
    renderSchoolPicker('prof-school-picker', 'prof-school', user.school);
    profileModal.hidden = false;
    document.body.style.overflow = 'hidden';
  });

  document.getElementById('close-profile-modal').addEventListener('click', () => {
    profileModal.hidden = true;
    document.body.style.overflow = '';
  });

  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    setAlert(profileFeedback, '');

    const displayName = document.getElementById('prof-displayname').value.trim();
    const school = document.getElementById('prof-school').value;
    const newPassword = document.getElementById('prof-new-password').value;

    if (displayName.length < 3 || displayName.length > 32) {
      setAlert(profileFeedback, 'Отображаемое имя должно быть от 3 до 32 символов.');
      return;
    }

    if (newPassword && newPassword.length < 6) {
      setAlert(profileFeedback, 'Новый пароль должен содержать минимум 6 символов.');
      return;
    }

    updateCurrentUser((u) => {
      u.displayName = displayName;
      u.school = school;
      if (newPassword) {
        const newSalt = createSalt();
        u.salt = newSalt;
        u.passwordHash = hashPassword(newPassword, newSalt);
      }
    });

    profileModal.hidden = true;
    document.body.style.overflow = '';
    renderAll();
    showToast('Профиль ведьмака обновлён.');
    enqueueOperation({ type: 'update_profile', displayName, school, newPassword });
  });

  /* =========================================================
     10. Event Bindings & Ambient Particles
  ========================================================= */
  document.querySelectorAll('.auth-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchAuthMode(tab.dataset.authMode));
  });

  document.getElementById('close-auth-modal').addEventListener('click', closeAuthModal);
  authModal.addEventListener('click', (e) => {
    if (e.target === authModal) closeAuthModal();
  });
  profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) {
      profileModal.hidden = true;
      document.body.style.overflow = '';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!authModal.hidden) closeAuthModal();
      if (!profileModal.hidden) {
        profileModal.hidden = true;
        document.body.style.overflow = '';
      }
    }
  });

  // Toggle password visibility
  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const show = target.type === 'password';
      target.type = show ? 'text' : 'password';
      btn.textContent = show ? '🙈' : '👁';
    });
  });

  heroPrimaryBtn.addEventListener('click', () => {
    if (getCurrentUser()) {
      cabinetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      openAuthModal('register');
    }
  });

  document.getElementById('footer-auth-link').addEventListener('click', () => {
    openAuthModal(getCurrentUser() ? 'login' : 'register');
  });

  document.getElementById('logout-btn').addEventListener('click', handleLogout);
  document.getElementById('sync-now-btn').addEventListener('click', () => {
    syncWithServer({ manual: true });
  });
  document.getElementById('db-sync-pill').addEventListener('click', () => {
    syncWithServer({ manual: true });
  });

  // Accent Switcher
  document.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const accent = btn.dataset.setAccent;
      applyAccent(accent);
      if (getCurrentUser()) {
        updateCurrentUser((u) => {
          u.accent = accent;
        });
        enqueueOperation({ type: 'set_accent', accent });
      }
    });
  });

  // Cabinet Tabs
  document.querySelectorAll('[data-cabinet-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCabinetTab = tab.dataset.cabinetTab;
      document.querySelectorAll('[data-cabinet-tab]').forEach((t) => {
        t.classList.toggle('active', t === tab);
      });
      renderCabinet();
    });
  });

  // Contract Region Filters
  document.querySelectorAll('#contract-filters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      contractRegionFilter = pill.dataset.region;
      document.querySelectorAll('#contract-filters .filter-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      renderContracts();
    });
  });

  // Bestiary Category Filters
  document.querySelectorAll('#bestiary-filters .filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      bestiaryCategoryFilter = pill.dataset.category;
      document.querySelectorAll('#bestiary-filters .filter-pill').forEach((p) => {
        p.classList.toggle('active', p === pill);
      });
      renderBestiary();
    });
  });

  // Mobile Menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  function closeMobileMenu() {
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }
  mobileMenuBtn.addEventListener('click', () => {
    const next = mobileNav.hidden;
    mobileNav.hidden = !next;
    mobileMenuBtn.setAttribute('aria-expanded', String(next));
  });
  mobileNav.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });

  // Ambient floating embers/frost sparks
  function initAmbientParticles() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('ambient-canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.9 + 0.6,
      vy: -(Math.random() * 0.35 + 0.15),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.55 + 0.2
    }));

    function getAccentRgb() {
      const accent = document.body.getAttribute('data-accent');
      if (accent === 'frost') return '126, 200, 227';
      if (accent === 'igni') return '246, 141, 92';
      if (accent === 'axii') return '100, 203, 154';
      return '227, 188, 105';
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      const rgb = getAccentRgb();
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* =========================================================
     11. Initialize & Background Sync
  ========================================================= */
  document.getElementById('stat-contracts-count').textContent = CONTRACTS.length;
  document.getElementById('stat-bestiary-count').textContent = BESTIARY.length;
  renderSchoolPicker('reg-school-picker', 'reg-school', 'wolf');
  renderSchools();
  renderAll();
  initAmbientParticles();
  syncWithServer({ manual: false });

  window.addEventListener('online', () => syncWithServer({ manual: false }));
  window.addEventListener('focus', () => syncWithServer({ manual: false }));
  setInterval(() => {
    if (!document.hidden) {
      syncWithServer({ manual: false });
    }
  }, 10000);
})();
