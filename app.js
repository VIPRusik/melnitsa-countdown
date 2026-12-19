(() => {
  const TARGET_YEAR = 2027;
  // Первыми 2027 год встречают в UTC+14 (31 дек 2026, 10:00:00 UTC)
  const WAVE_START_MS = Date.UTC(TARGET_YEAR - 1, 11, 31, 10, 0, 0);
  // Последними 2027 год встречают в UTC-12 (1 янв 2027, 12:00:00 UTC) — острова Бейкер и Хауленд
  const WORLD_FINAL_MS = Date.UTC(TARGET_YEAR, 0, 1, 12, 0, 0);
  const WAVE_DURATION_MS = WORLD_FINAL_MS - WAVE_START_MS; // 26 часов

  const TIMEZONES = [
    { offset: 14, label: '+14', places: 'Кирибати (о-ва Лайн), Киритимати' },
    { offset: 13, label: '+13', places: 'Тонга, Самоа, Токелау' },
    { offset: 12, label: '+12', places: 'Камчатка, Фиджи, Новая Зеландия (зима)' },
    { offset: 11, label: '+11', places: 'Магадан, Сахалин, Сидней (лето AEDT)' },
    { offset: 10, label: '+10', places: 'Владивосток, Хабаровск, Папуа — Новая Гвинея' },
    { offset: 9, label: '+9', places: 'Якутск, Токио, Сеул' },
    { offset: 8, label: '+8', places: 'Иркутск, Пекин, Сингапур, Перт' },
    { offset: 7, label: '+7', places: 'Красноярск, Новосибирск, Бангкок, Джакарта' },
    { offset: 6, label: '+6', places: 'Омск, Бишкек, Дакка (плюс Индия UTC+5:30 рядом)' },
    { offset: 5, label: '+5', places: 'Екатеринбург, Астана, Ташкент, Карачи' },
    { offset: 4, label: '+4', places: 'Самара, Баку, Тбилиси, Дубай' },
    { offset: 3, label: '+3', places: 'Москва, Санкт-Петербург, Минск, Стамбул, Найроби' },
    { offset: 2, label: '+2', places: 'Калининград, Киев, Вильнюс, Каир, Кейптаун' },
    { offset: 1, label: '+1', places: 'Берлин, Париж, Варшава, Рим, Мадрид' },
    { offset: 0, label: '0', places: 'Лондон, Дублин, Лиссабон, Рейкьявик (UTC)' },
    { offset: -1, label: '-1', places: 'Азорские острова, Кабо-Верде' },
    { offset: -2, label: '-2', places: 'Южная Георгия, Фернанду-ди-Норонья' },
    { offset: -3, label: '-3', places: 'Буэнос-Айрес, Сан-Паулу, Рио-де-Жанейро' },
    { offset: -4, label: '-4', places: 'Атлантическая Канада, Каракас, Ла-Пас' },
    { offset: -5, label: '-5', places: 'Нью-Йорк, Торонто, Майами, Богота, Лима' },
    { offset: -6, label: '-6', places: 'Чикаго, Мехико, Даллас, Гватемала' },
    { offset: -7, label: '-7', places: 'Денвер, Финикс, Эдмонтон' },
    { offset: -8, label: '-8', places: 'Лос-Анджелес, Сан-Франциско, Ванкувер' },
    { offset: -9, label: '-9', places: 'Анкоридж (Аляска), острова Гамбье' },
    { offset: -10, label: '-10', places: 'Гонолулу (Гавайи), Таити' },
    { offset: -11, label: '-11', places: 'Американское Самоа, Ниуэ, Мидуэй' },
    { offset: -12, label: '-12', places: 'Острова Бейкер и Хауленд (финал на Земле!)' },
  ];

  const JULIUS_QUOTES = [
    '«Не смешите мои подковы! Пока в UTC−12 не пробьёт полночь, год ещё официально не сменился!»',
    '«Киев, держи казну! До нового 2027 года осталось совсем чуть-чуть — успеваем достроить фабрики!»',
    '«Я, между прочим, чистокровный стратег: на Кирибати уже празднуют, а мы ещё фокус не доучили!»',
    '«Говорят, на Болоте Шрека тоже ставят ёлку. Главное, чтобы Фаркуад не выслал дивизии!»',
    '«Светлая сторона, Добро, Греховность… В новогоднюю ночь всем положен мирный договор!»',
    '«Князь, я всё рассчитал: к 15:00 по Москве 1 января 2027 года весь мир официально перейдёт в новую эру!»',
  ];

  const $ = (id) => document.getElementById(id);

  // Состояние симуляции для предпросмотра волны
  let simMode = 'live';
  let simOffsetMs = 0; // вычисляется при переключении режима
  let selectedOffset = 3; // по умолчанию Москва UTC+3

  function getNowMs() {
    if (simMode === 'live') return Date.now();
    return Date.now() + simOffsetMs;
  }

  function pluralRu(n, one, few, many) {
    const abs = Math.abs(Math.trunc(n)) % 100;
    const last = abs % 10;
    if (abs >= 11 && abs <= 19) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function formatDuration(ms, compact = false) {
    const safe = Math.max(0, ms);
    const totalSec = Math.floor(safe / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (compact) {
      if (days > 0) return `${days}д ${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
      return `${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
    }
    return { days, hours, mins, secs };
  }

  function tzArrivalMs(offset) {
    // 2027-01-01 00:00:00 в поясе UTC+offset -> в UTC это (0 - offset) часов от 2027-01-01T00:00:00Z
    return Date.UTC(TARGET_YEAR, 0, 1, 0, 0, 0) - offset * 3600 * 1000;
  }

  function formatLocalDateTime(ms, useUtc = false) {
    const opts = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...(useUtc ? { timeZone: 'UTC' } : {}),
    };
    return new Intl.DateTimeFormat('ru-RU', opts).format(new Date(ms));
  }

  function formatClock(ms, useUtc = false) {
    const opts = {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
      ...(useUtc ? { timeZone: 'UTC' } : {}),
    };
    return new Intl.DateTimeFormat('ru-RU', opts).format(new Date(ms));
  }

  // Выводим локальное время финала UTC-12
  $('local-target-text').textContent = `${formatLocalDateTime(WORLD_FINAL_MS, false)} по твоему времени`;

  // Рендерим ленту из 27 часовых поясов
  const tzStrip = $('tz-strip');
  const tzButtons = new Map();
  TIMEZONES.forEach((tz) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tz-cell';
    btn.setAttribute('role', 'listitem');
    btn.title = `UTC${tz.label}: ${tz.places}`;
    btn.innerHTML = `<span class="tz-dot"></span><span>${tz.label}</span>`;
    btn.addEventListener('click', () => {
      selectedOffset = tz.offset;
      updateTzSelection();
      updateUI();
    });
    tzStrip.appendChild(btn);
    tzButtons.set(tz.offset, btn);
  });

  function updateTzSelection() {
    TIMEZONES.forEach((tz) => {
      const btn = tzButtons.get(tz.offset);
      btn.classList.toggle('is-selected', tz.offset === selectedOffset);
    });
  }
  updateTzSelection();

  function updateMilestone(cardId, badgeId, timerId, targetMs, nowMs, isFinal = false) {
    const card = $(cardId);
    const badge = $(badgeId);
    const timer = $(timerId);
    const diff = targetMs - nowMs;
    if (diff <= 0) {
      card.classList.add('is-done');
      badge.className = 'ms-badge is-done';
      badge.textContent = '✓ Уже 2027';
      timer.textContent = 'С Новым годом!';
    } else {
      card.classList.remove('is-done');
      badge.className = isFinal ? 'ms-badge is-final' : 'ms-badge';
      badge.textContent = isFinal ? 'Финал' : 'Ожидание';
      timer.textContent = formatDuration(diff, true);
    }
  }

  let celebrated = false;

  function updateUI() {
    const now = getNowMs();
    const diff = WORLD_FINAL_MS - now;
    const isDone = diff <= 0;

    // Главный таймер
    const panel = $('countdown-panel');
    const dot = $('live-dot');
    const statusLabel = $('hero-status-label');
    const title = $('hero-title');
    const elapsedNote = $('elapsed-note');

    if (!isDone) {
      const { days, hours, mins, secs } = formatDuration(diff);
      $('cd-days').textContent = pad2(days);
      $('cd-hours').textContent = pad2(hours);
      $('cd-minutes').textContent = pad2(mins);
      $('cd-seconds').textContent = pad2(secs);
      $('lbl-days').textContent = pluralRu(days, 'день', 'дня', 'дней');
      $('lbl-hours').textContent = pluralRu(hours, 'час', 'часа', 'часов');
      $('lbl-minutes').textContent = pluralRu(mins, 'минута', 'минуты', 'минут');
      $('lbl-seconds').textContent = pluralRu(secs, 'секунда', 'секунды', 'секунд');

      const secProgress = (1000 - (diff % 1000)) / 10;
      $('subsecond-bar').style.width = `${secProgress.toFixed(1)}%`;

      panel.classList.remove('is-celebrate');
      dot.classList.remove('is-celebrate');
      statusLabel.textContent = simMode === 'live'
        ? 'ЖИВОЙ ОТСЧЁТ • ВСЕЛЕННАЯ «МЕЛЬНИЦЫ»'
        : 'ПРЕДПРОСМОТР ВОЛНЫ • НЕ РЕАЛЬНОЕ ВРЕМЯ';
      title.innerHTML = 'До 1 января 2027 года<br /><span class="gold-text">абсолютно во всём мире</span>';
      elapsedNote.innerHTML = 'Финал волны: <strong>UTC−12</strong>';
      celebrated = false;
    } else {
      const elapsed = Math.abs(diff);
      const { days, hours, mins, secs } = formatDuration(elapsed);
      $('cd-days').textContent = pad2(days);
      $('cd-hours').textContent = pad2(hours);
      $('cd-minutes').textContent = pad2(mins);
      $('cd-seconds').textContent = pad2(secs);
      $('lbl-days').textContent = pluralRu(days, 'день', 'дня', 'дней');
      $('lbl-hours').textContent = pluralRu(hours, 'час', 'часа', 'часов');
      $('lbl-minutes').textContent = pluralRu(mins, 'минута', 'минуты', 'минут');
      $('lbl-seconds').textContent = pluralRu(secs, 'секунда', 'секунды', 'секунд');
      $('subsecond-bar').style.width = '100%';

      panel.classList.add('is-celebrate');
      dot.classList.add('is-celebrate');
      statusLabel.textContent = '🎉 2027 ГОД НАСТАЛ НА ВСЕЙ ПЛАНЕТЕ!';
      title.innerHTML = '1 января 2027 года<br /><span class="gold-text">во всём мире!</span>';
      elapsedNote.innerHTML = 'Прошло с момента <strong>100% Земли</strong>';
      if (!celebrated) {
        celebrated = true;
        spawnBurst();
      }
    }

    $('now-utc').textContent = formatClock(now, true);
    $('now-local').textContent = formatClock(now, false);

    // Вехи
    updateMilestone('ms-first', 'ms-first-badge', 'ms-first-timer', tzArrivalMs(14), now);
    updateMilestone('ms-msk', 'ms-msk-badge', 'ms-msk-timer', tzArrivalMs(3), now);
    updateMilestone('ms-utc', 'ms-utc-badge', 'ms-utc-timer', tzArrivalMs(0), now);
    updateMilestone('ms-last', 'ms-last-badge', 'ms-last-timer', WORLD_FINAL_MS, now, true);

    // Волна по 27 часовым поясам
    let doneCount = 0;
    let nextMarked = false;
    TIMEZONES.forEach((tz) => {
      const btn = tzButtons.get(tz.offset);
      const arrived = now >= tzArrivalMs(tz.offset);
      btn.classList.toggle('is-done', arrived);
      if (arrived) {
        doneCount += 1;
        btn.classList.remove('is-next');
      } else if (!nextMarked) {
        btn.classList.add('is-next');
        nextMarked = true;
      } else {
        btn.classList.remove('is-next');
      }
    });

    const pct = Math.max(0, Math.min(1, (now - WAVE_START_MS) / WAVE_DURATION_MS)) * 100;
    $('zones-done').textContent = String(doneCount);
    $('wave-percent').textContent = `${pct.toFixed(1)}%`;
    $('wave-progress-fill').style.width = `${pct.toFixed(2)}%`;

    if (doneCount === 0) {
      const untilStart = formatDuration(WAVE_START_MS - now, true);
      $('wave-status-text').textContent = `До старта волны на Кирибати (UTC+14): ${untilStart}`;
    } else if (doneCount < TIMEZONES.length) {
      const nextTz = TIMEZONES[doneCount];
      $('wave-status-text').textContent = `Следующим 2027 встретит пояс UTC${nextTz.label} (${nextTz.places.split(',')[0]})`;
    } else {
      $('wave-status-text').textContent = 'Все часовые пояса планеты уже в 2027 году!';
    }

    // Инспектор выбранного часового пояса
    const sel = TIMEZONES.find((t) => t.offset === selectedOffset) || TIMEZONES[11];
    const selMs = tzArrivalMs(sel.offset);
    const selDiff = selMs - now;
    $('tz-insp-offset').textContent = `UTC${sel.label}`;
    $('tz-insp-name').textContent = sel.places;
    $('tz-insp-time').textContent = `Полночь 2027: ${formatLocalDateTime(selMs, true)} UTC (${formatLocalDateTime(selMs, false)} твоего)`;
    $('tz-insp-countdown').textContent = selDiff <= 0 ? '✓ Уже 2027!' : `−${formatDuration(selDiff, true)}`;
    $('tz-insp-countdown').style.color = selDiff <= 0 ? '#79e8b3' : 'var(--gold-bright)';
  }

  // Переключатель предпросмотра
  document.querySelectorAll('.chip[data-sim]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip[data-sim]').forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      simMode = chip.dataset.sim;
      const realNow = Date.now();
      if (simMode === 'live') {
        simOffsetMs = 0;
      } else if (simMode === 'half') {
        simOffsetMs = tzArrivalMs(1) + 45 * 60 * 1000 - realNow;
      } else if (simMode === 'final') {
        simOffsetMs = WORLD_FINAL_MS - 3500 - realNow;
      } else if (simMode === 'celebrate') {
        simOffsetMs = WORLD_FINAL_MS + 12 * 1000 - realNow;
      }
      updateUI();
    });
  });

  // Цитаты коня Юлия
  let quoteIdx = 0;
  $('next-quote-btn').addEventListener('click', () => {
    quoteIdx = (quoteIdx + 1) % JULIUS_QUOTES.length;
    $('julius-quote').textContent = JULIUS_QUOTES[quoteIdx];
  });

  // Лайтбокс карты
  const lightbox = $('map-lightbox');
  $('open-map-btn').addEventListener('click', () => {
    lightbox.hidden = false;
  });
  $('close-map-btn').addEventListener('click', () => {
    lightbox.hidden = true;
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) lightbox.hidden = true;
  });

  // Подсветка шапки при скролле
  const topbar = $('topbar');
  window.addEventListener('scroll', () => {
    topbar.classList.toggle('scrolled', window.scrollY > 36);
  }, { passive: true });

  // Фоновые частицы (мягкий снег + золотые искры + салют в финале)
  const canvas = $('ambient-canvas');
  const ctx = canvas.getContext('2d');
  let cw = 0;
  let ch = 0;
  const flakes = [];
  const sparks = [];

  function resize() {
    cw = canvas.width = window.innerWidth;
    ch = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 62; i++) {
    const isGold = Math.random() < 0.34;
    flakes.push({
      x: Math.random() * cw,
      y: Math.random() * ch,
      r: isGold ? 1.2 + Math.random() * 1.9 : 1.0 + Math.random() * 2.2,
      vy: 0.25 + Math.random() * 0.65,
      vx: -0.25 + Math.random() * 0.5,
      alpha: isGold ? 0.35 + Math.random() * 0.45 : 0.2 + Math.random() * 0.4,
      gold: isGold,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function spawnBurst() {
    const colors = ['#f7dc96', '#e6b85c', '#79e8b3', '#ff8c7a', '#ffffff'];
    for (let b = 0; b < 3; b++) {
      const cx = cw * (0.22 + Math.random() * 0.56);
      const cy = ch * (0.16 + Math.random() * 0.32);
      for (let i = 0; i < 28; i++) {
        const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.15;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, cw, ch);

    for (const f of flakes) {
      f.phase += 0.012;
      f.x += f.vx + Math.sin(f.phase) * 0.22;
      f.y += f.vy;
      if (f.y > ch + 8) {
        f.y = -8;
        f.x = Math.random() * cw;
      }
      if (f.x < -8) f.x = cw + 8;
      if (f.x > cw + 8) f.x = -8;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.gold
        ? `rgba(247, 220, 150, ${f.alpha})`
        : `rgba(243, 237, 224, ${f.alpha})`;
      ctx.fill();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.055;
      s.vx *= 0.985;
      s.life -= 0.014;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.3 * s.life, 0, Math.PI * 2);
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(animate);
  }

  updateUI();
  setInterval(updateUI, 80);
  requestAnimationFrame(animate);
})();
