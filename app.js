(() => {
  const TARGET_MS = Date.UTC(2027, 0, 1, 12, 0, 0);

  const JULIUS_QUOTES = [
    '«Не смешите мои подковы! До релиза считанные дни — успеваем доделать все фокусы!»',
    '«Киев, держи казну! Осталось совсем чуть-чуть — успеваем достроить фабрики к 1 января!»',
    '«Я, между прочим, чистокровный стратег: релиз не за горами, а армия уже в полной боеготовности!»',
    '«Говорят, на Болоте Шрека тоже ждут релиза. Главное, чтобы Фаркуад не выслал дивизии!»',
    '«Светлая сторона, Добро, Греховность… В день релиза каждый выберет свой путь!»',
    '«Князь, я всё рассчитал: к 1 января 2027 года дружина выдвигается в новую эру!»',
  ];

  const $ = (id) => document.getElementById(id);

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

  function splitDuration(ms) {
    const totalSec = Math.floor(Math.max(0, ms) / 1000);
    return {
      days: Math.floor(totalSec / 86400),
      hours: Math.floor((totalSec % 86400) / 3600),
      mins: Math.floor((totalSec % 3600) / 60),
      secs: totalSec % 60,
    };
  }

  let celebrated = false;

  function updateUI() {
    const now = Date.now();
    const diff = TARGET_MS - now;
    const isDone = diff <= 0;

    const panel = $('countdown-panel');
    const dot = $('live-dot');
    const statusLabel = $('hero-status-label');
    const title = $('hero-title');

    const { days, hours, mins, secs } = splitDuration(Math.abs(diff));
    $('cd-days').textContent = pad2(days);
    $('cd-hours').textContent = pad2(hours);
    $('cd-minutes').textContent = pad2(mins);
    $('cd-seconds').textContent = pad2(secs);
    $('lbl-days').textContent = pluralRu(days, 'день', 'дня', 'дней');
    $('lbl-hours').textContent = pluralRu(hours, 'час', 'часа', 'часов');
    $('lbl-minutes').textContent = pluralRu(mins, 'минута', 'минуты', 'минут');
    $('lbl-seconds').textContent = pluralRu(secs, 'секунда', 'секунды', 'секунд');

    if (!isDone) {
      const secProgress = (1000 - (diff % 1000)) / 10;
      $('subsecond-bar').style.width = `${secProgress.toFixed(1)}%`;
      panel.classList.remove('is-celebrate');
      dot.classList.remove('is-celebrate');
      statusLabel.textContent = 'ОТСЧЁТ ДО РЕЛИЗА • ВСЕЛЕННАЯ «МЕЛЬНИЦЫ»';
      title.innerHTML = 'До 1 января 2027 года<br /><span class="gold-text">релиз мода «Мельница»</span>';
      celebrated = false;
    } else {
      $('subsecond-bar').style.width = '100%';
      panel.classList.add('is-celebrate');
      dot.classList.add('is-celebrate');
      statusLabel.textContent = '🎉 РЕЛИЗ СОСТОЯЛСЯ!';
      title.innerHTML = 'Мод «Мельница»<br /><span class="gold-text">уже вышел!</span>';
      if (!celebrated) {
        celebrated = true;
        spawnBurst();
      }
    }
  }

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
