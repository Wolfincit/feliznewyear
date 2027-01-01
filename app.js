/* ==========================================================================
   CÁPSULA 2026 -> 2027 · 100% Standalone Native HTML5 Prank & Particle FX
   Zero external video dependencies — works offline & directly from file://
   ========================================================================== */

const CONFIG = {
  // Embedded or relative MP4 sources (bundler replaces with base64 -> Blob URL)
  VIDEO1_B64: '__VIDEO1_B64__',
  VIDEO2_B64: '__VIDEO2_B64__',
  VIDEO1_FALLBACK: './vid1_dance.mp4',
  VIDEO2_FALLBACK: './vid2_moe.mp4',

  FLOATING_REACTIONS: [
    '😭 no me esperaba el final',
    '🔥 obra maestra bro',
    '😂 qué buen recuerdo',
    '🥹 el mejor grupo',
    '🥂 feliz año papus',
    '🔊 pónganlo con volumen alto',
    '✨ 10/10 edición'
  ],

  DODGE_QUIPS: [
    'Jaja no se puede saltar, báilalo 🕺',
    'Nop, aguanta mi pana 💀',
    'Casi le das 😂',
    'Todavía falta lo mejor 👀',
    'Ya casi termina (o no) 😈'
  ]
};

// State
const state = {
  phase: 'landing', // 'landing' | 'video1' | 'intermission' | 'video2' | 'finale'
  vid1Url: null,
  vid2Url: null,
  dodgeCount: 0,
  audioCtx: null,
  fireworksLoop: null
};

// DOM Refs
const $ = (id) => document.getElementById(id);
const dom = {
  canvas: $('fx-canvas'),
  reactionStream: $('reaction-stream'),
  statusText: $('status-text'),
  countdownTimer: $('countdown-timer'),
  vaultCard: $('vault-card'),
  cardSpotlight: $('card-spotlight'),
  stageLanding: $('stage-landing'),
  stageCinema: $('stage-cinema'),
  stageFinale: $('stage-finale'),
  stepSealed: $('step-sealed'),
  stepDecrypt: $('step-decrypt'),
  stepReady: $('step-ready'),
  btnUnlock: $('btn-unlock'),
  btnPlayNow: $('btn-play-now'),
  decryptPercent: $('decrypt-percent'),
  decryptLog: $('decrypt-log'),
  progressFill: $('progress-fill'),
  cinemaTag: $('cinema-tag'),
  cinemaHeadline: $('cinema-headline'),
  trollBanner: $('troll-banner'),
  pdot1: $('pdot-1'),
  pdot2: $('pdot-2'),
  pdot3: $('pdot-3'),
  video1: $('prank-video-1'),
  video2: $('prank-video-2'),
  btnUnmuteRescue: $('btn-unmute-rescue'),
  intermissionOverlay: $('intermission-overlay'),
  cinemaProgressBar: $('cinema-progress-bar'),
  btnDodgeSkip: $('btn-dodge-skip'),
  btnManualNext: $('btn-manual-next'),
  btnFireworks: $('btn-fireworks'),
  btnReplay: $('btn-replay'),
  btnShare: $('btn-share'),
  shareToast: $('share-toast')
};

/* ==========================================================================
   0. BASE64 -> BLOB URL DECODER (WITH DATA-URI FALLBACK FOR ANDROID VIEWERS)
   ========================================================================== */
function base64ToVideoSrc(b64, mime) {
  try {
    const bin = atob(b64);
    const len = bin.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch (_) {
    return `data:${mime};base64,${b64}`;
  }
}

function prepareVideoSources() {
  if (!state.vid1Url) {
    state.vid1Url = (CONFIG.VIDEO1_B64 && !CONFIG.VIDEO1_B64.startsWith('__'))
      ? base64ToVideoSrc(CONFIG.VIDEO1_B64, 'video/mp4')
      : CONFIG.VIDEO1_FALLBACK;
  }
  if (!state.vid2Url) {
    state.vid2Url = (CONFIG.VIDEO2_B64 && !CONFIG.VIDEO2_B64.startsWith('__'))
      ? base64ToVideoSrc(CONFIG.VIDEO2_B64, 'video/mp4')
      : CONFIG.VIDEO2_FALLBACK;
  }
  if (dom.video1 && dom.video1.src !== state.vid1Url) {
    dom.video1.src = state.vid1Url;
    dom.video1.load();
  }
  if (dom.video2 && dom.video2.src !== state.vid2Url) {
    dom.video2.src = state.vid2Url;
    dom.video2.load();
  }
}

function activeVideo() {
  return state.phase === 'video2' ? dom.video2 : dom.video1;
}

/* ==========================================================================
   1. SYNTHETIC MICRO-SOUND ENGINE (WEB AUDIO API)
   ========================================================================== */
function ensureAudioCtx() {
  if (!state.audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) state.audioCtx = new AC();
  }
  if (state.audioCtx && state.audioCtx.state === 'suspended') {
    state.audioCtx.resume().catch(() => {});
  }
}

function playUiChime(type = 'unlock') {
  try {
    ensureAudioCtx();
    const ctx = state.audioCtx;
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'unlock') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        gain.gain.setValueAtTime(0.001, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.07, now + i * 0.065 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.38);
      });
    } else if (type === 'finale') {
      [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.001, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.09, now + i * 0.07 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 1.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 1.15);
      });
    }
  } catch (_) {}
}

/* ==========================================================================
   2. INTERACTIVE CANVAS ENGINE (CHAMPAGNE BOKEH + MAGNETIC STARDUST + FIREWORKS)
   ========================================================================== */
const fx = (() => {
  const ctx = dom.canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  const pointer = { x: -999, y: -999 };
  const embers = [];
  const bursts = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    dom.canvas.width = w * dpr;
    dom.canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initEmbers() {
    embers.length = 0;
    const count = Math.min(72, Math.max(36, Math.floor(w / 22)));
    for (let i = 0; i < count; i++) {
      embers.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.4 + 0.7,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -(Math.random() * 0.45 + 0.14),
        alpha: Math.random() * 0.65 + 0.2,
        twinkle: Math.random() * Math.PI * 2,
        hue: Math.random() > 0.22 ? 43 : 340
      });
    }
  }

  function spawnFirework(x = Math.random() * w * 0.8 + w * 0.1, y = Math.random() * h * 0.48 + h * 0.12) {
    const palettes = [
      ['#fff4cf', '#f6d57a', '#d9a438'],
      ['#ffe0eb', '#ff5b8f', '#ff9e64'],
      ['#e0faff', '#08f7fe', '#f6d57a']
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 44 + Math.floor(Math.random() * 24);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = Math.random() * 5.2 + 1.8;
      bursts.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: Math.random() * 0.015 + 0.011,
        size: Math.random() * 2.8 + 1.2,
        color: pal[Math.floor(Math.random() * pal.length)],
        gravity: 0.055
      });
    }
  }

  function shockwave(x, y) {
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      const speed = Math.random() * 3.4 + 2.1;
      bursts.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.025,
        size: Math.random() * 2.2 + 1,
        color: '#f6d57a',
        gravity: 0.01
      });
    }
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);

    for (const p of embers) {
      p.twinkle += 0.028;
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 140 && dist > 1) {
        const push = (1 - dist / 140) * 0.45;
        p.x += (dx / dist) * push;
        p.y += (dy / dist) * push;
      }

      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
      if (p.x < -12) p.x = w + 12;
      if (p.x > w + 12) p.x = -12;

      const a = p.alpha * (0.55 + 0.45 * Math.sin(p.twinkle));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 88%, 74%, ${a})`;
      ctx.fill();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.vx *= 0.982;
      b.vy = b.vy * 0.982 + b.gravity;
      b.x += b.vx;
      b.y += b.vy;
      b.life -= b.decay;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size * b.life + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { resize(); initEmbers(); });
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });

  resize();
  initEmbers();
  requestAnimationFrame(frame);

  return { spawnFirework, shockwave };
})();

/* ==========================================================================
   3. 3D TILT CARD, MAGNETIC BUTTONS, COUNTDOWN & FLOATING REACTIONS
   ========================================================================== */
function setupLuxuryMicroInteractions() {
  const card = dom.vaultCard;
  if (card && window.matchMedia('(pointer: fine)').matches) {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -9;
      const ry = ((x / rect.width) - 0.5) * 9;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      dom.cardSpotlight.style.setProperty('--mx', `${x}px`);
      dom.cardSpotlight.style.setProperty('--my', `${y}px`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  document.querySelectorAll('.btn-magnetic').forEach((btn) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });

  function updateCountdown() {
    const now = new Date();
    const nextYear = now.getMonth() === 0 && now.getDate() === 1 ? now.getFullYear() : now.getFullYear() + 1;
    const target = new Date(nextYear, 0, 1, 0, 0, 0);
    const diff = target - now;
    if (diff <= 0) {
      dom.countdownTimer.textContent = '¡FELIZ 2027!';
      return;
    }
    const hrs = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    dom.countdownTimer.textContent = `${hrs}:${mins}:${secs}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  let idx = 0;
  function spawnBubble() {
    if (state.phase !== 'landing') return;
    const el = document.createElement('div');
    el.className = 'reaction-pill';
    el.textContent = CONFIG.FLOATING_REACTIONS[idx % CONFIG.FLOATING_REACTIONS.length];
    idx++;
    const leftSide = idx % 2 === 0;
    const xPct = leftSide ? (4 + Math.random() * 18) : (72 + Math.random() * 18);
    el.style.left = `${xPct}%`;
    el.style.setProperty('--dur', `${8 + Math.random() * 4}s`);
    dom.reactionStream.appendChild(el);
    setTimeout(() => el.remove(), 12500);
  }
  setTimeout(spawnBubble, 900);
  setInterval(spawnBubble, 2600);
}

/* ==========================================================================
   4. DUAL NATIVE HTML5 VIDEO EVENTS (iOS SAFARI & ANDROID AUTOPLAY SAFE)
   ========================================================================== */
dom.video1.addEventListener('timeupdate', () => {
  if (state.phase !== 'video1') return;
  const dur = dom.video1.duration || 18;
  const pct = Math.min(100, (dom.video1.currentTime / dur) * 100);
  dom.cinemaProgressBar.style.width = `${pct * 0.5}%`;
});

dom.video2.addEventListener('timeupdate', () => {
  if (state.phase !== 'video2') return;
  const dur = dom.video2.duration || 15;
  const pct = Math.min(100, (dom.video2.currentTime / dur) * 100);
  dom.cinemaProgressBar.style.width = `${50 + pct * 0.5}%`;
});

dom.video1.addEventListener('ended', () => {
  if (state.phase === 'video1') transitionToVideo2();
});

dom.video2.addEventListener('ended', () => {
  if (state.phase === 'video2') transitionToFinale();
});

// Auto-fallback to data URI if a strict mobile HTML viewer rejects Blob URLs
dom.video1.addEventListener('error', () => {
  if (dom.video1.src.startsWith('blob:') && CONFIG.VIDEO1_B64 && !CONFIG.VIDEO1_B64.startsWith('__')) {
    state.vid1Url = `data:video/mp4;base64,${CONFIG.VIDEO1_B64}`;
    dom.video1.src = state.vid1Url;
    if (state.phase === 'video1') playVideoSafely(dom.video1);
  } else {
    dom.btnManualNext.classList.remove('hidden');
  }
});

dom.video2.addEventListener('error', () => {
  if (dom.video2.src.startsWith('blob:') && CONFIG.VIDEO2_B64 && !CONFIG.VIDEO2_B64.startsWith('__')) {
    state.vid2Url = `data:video/mp4;base64,${CONFIG.VIDEO2_B64}`;
    dom.video2.src = state.vid2Url;
    if (state.phase === 'video2') playVideoSafely(dom.video2);
  } else {
    dom.btnManualNext.classList.remove('hidden');
  }
});

/* ==========================================================================
   5. STAGE FLOW ORCHESTRATION (VAULT -> DECRYPT -> V1 -> V2 -> FINALE GIF)
   ========================================================================== */
function switchStage(targetStage) {
  [dom.stageLanding, dom.stageCinema, dom.stageFinale].forEach((s) => {
    s.classList.remove('stage-active');
  });
  targetStage.classList.add('stage-active');
}

dom.btnUnlock.addEventListener('click', () => {
  ensureAudioCtx();
  playUiChime('unlock');
  const rect = dom.btnUnlock.getBoundingClientRect();
  fx.shockwave(rect.left + rect.width / 2, rect.top + rect.height / 2);

  dom.stepSealed.classList.remove('step-visible');
  dom.stepDecrypt.classList.add('step-visible');

  // Decode embedded MP4 blobs during the decryption animation
  setTimeout(prepareVideoSources, 60);

  const logItems = dom.decryptLog.querySelectorAll('li');
  let pct = 0;
  const tick = setInterval(() => {
    pct = Math.min(100, pct + Math.floor(Math.random() * 14 + 9));
    dom.decryptPercent.textContent = `${pct}%`;
    dom.progressFill.style.width = `${pct}%`;

    if (pct >= 28) logItems[0].classList.add('done');
    if (pct >= 64) logItems[1].classList.add('done');
    if (pct >= 94) logItems[2].classList.add('done');

    if (pct >= 100) {
      clearInterval(tick);
      setTimeout(() => {
        dom.stepDecrypt.classList.remove('step-visible');
        dom.stepReady.classList.add('step-visible');
      }, 360);
    }
  }, 115);
});

dom.btnPlayNow.addEventListener('click', () => {
  ensureAudioCtx();
  prepareVideoSources();
  // Prime Video 2 inside the user gesture so iOS Safari keeps audio unlocked for Act 2!
  try {
    dom.video2.muted = true;
    const prime = dom.video2.play();
    if (prime && typeof prime.then === 'function') {
      prime.then(() => {
        dom.video2.pause();
        dom.video2.currentTime = 0;
        dom.video2.muted = false;
      }).catch(() => {});
    }
  } catch (_) {}
  startAct1Video1();
});

function playVideoSafely(videoEl) {
  videoEl.muted = false;
  videoEl.volume = 1.0;
  const p = videoEl.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => {
      videoEl.muted = true;
      videoEl.play().catch(() => {});
      dom.btnUnmuteRescue.classList.remove('hidden');
    });
  }
}

function startAct1Video1() {
  state.phase = 'video1';
  state.dodgeCount = 0;
  document.body.classList.remove('mode-finale');
  document.body.classList.add('mode-troll');
  dom.reactionStream.innerHTML = '';

  dom.statusText.textContent = '🚨 ALERTA · TROLEO ACTIVADO';
  dom.cinemaTag.textContent = 'TROLEADO';
  dom.cinemaHeadline.textContent = '🕺 ¡CAÍSTE PAPU! EL BAILE DEL TROLEO';
  dom.trollBanner.classList.add('troll-shake');
  setTimeout(() => dom.trollBanner.classList.remove('troll-shake'), 600);

  dom.pdot1.className = 'p-dot active';
  dom.pdot2.className = 'p-dot';
  dom.pdot3.className = 'p-dot';
  dom.intermissionOverlay.classList.add('hidden');
  dom.btnManualNext.classList.add('hidden');
  dom.btnUnmuteRescue.classList.add('hidden');
  dom.btnDodgeSkip.textContent = 'Saltar troleo ⏭️';
  dom.btnDodgeSkip.style.transform = 'translate(0, 0)';
  dom.cinemaProgressBar.style.width = '0%';

  dom.video2.pause();
  dom.video2.classList.add('hidden');
  dom.video1.classList.remove('hidden');

  switchStage(dom.stageCinema);

  if (dom.video1.src !== state.vid1Url) {
    dom.video1.src = state.vid1Url;
  }
  dom.video1.currentTime = 0;
  playVideoSafely(dom.video1);
}

function transitionToVideo2() {
  if (state.phase !== 'video1') return;
  state.phase = 'intermission';
  dom.video1.pause();

  dom.intermissionOverlay.classList.remove('hidden');
  dom.pdot1.className = 'p-dot done';
  dom.pdot2.className = 'p-dot active';

  setTimeout(() => {
    if (state.phase !== 'intermission') return;
    state.phase = 'video2';
    dom.intermissionOverlay.classList.add('hidden');
    dom.cinemaTag.textContent = 'BAR DE MOE';
    dom.cinemaHeadline.textContent = '📞 SONÓ SONÓ... ME LLAMAN EN EL BAR DE MOE 💀';
    dom.trollBanner.classList.add('troll-shake');
    setTimeout(() => dom.trollBanner.classList.remove('troll-shake'), 600);
    dom.btnDodgeSkip.textContent = 'Baja el volumen rápido 😂';
    dom.btnDodgeSkip.style.transform = 'translate(0, 0)';

    dom.video1.classList.add('hidden');
    dom.video2.classList.remove('hidden');
    if (dom.video2.src !== state.vid2Url) {
      dom.video2.src = state.vid2Url;
    }
    dom.video2.currentTime = 0;
    playVideoSafely(dom.video2);
  }, 1150);
}

function transitionToFinale() {
  if (state.phase === 'finale') return;
  state.phase = 'finale';
  dom.video1.pause();
  dom.video2.pause();

  document.body.classList.remove('mode-troll');
  document.body.classList.add('mode-finale');
  dom.statusText.textContent = '🥂 FELIZ AÑO 2027 · PAPUS';
  dom.pdot2.className = 'p-dot done';
  dom.pdot3.className = 'p-dot active';

  switchStage(dom.stageFinale);
  playUiChime('finale');

  for (let i = 0; i < 6; i++) {
    setTimeout(() => fx.spawnFirework(), i * 260);
  }
  clearInterval(state.fireworksLoop);
  state.fireworksLoop = setInterval(() => {
    if (state.phase === 'finale') {
      fx.spawnFirework();
    }
  }, 1650);
}

/* ==========================================================================
   6. PLAYFUL CONTROLS, UNMUTE RESCUE & FINALE ACTIONS
   ========================================================================== */
function dodgeSkipButton() {
  const quip = CONFIG.DODGE_QUIPS[state.dodgeCount % CONFIG.DODGE_QUIPS.length];
  state.dodgeCount++;
  dom.btnDodgeSkip.textContent = quip;
  // Keep button strictly inside viewport width on mobile screens
  const row = dom.btnDodgeSkip.parentElement;
  const maxShift = Math.max(20, (row ? row.clientWidth : window.innerWidth) - dom.btnDodgeSkip.offsetWidth - 16);
  const offsetX = Math.floor(Math.random() * Math.min(maxShift, 180));
  dom.btnDodgeSkip.style.transform = `translate(${offsetX}px, 0px)`;
}

dom.btnDodgeSkip.addEventListener('mouseenter', () => {
  if (window.matchMedia('(pointer: fine)').matches) dodgeSkipButton();
});
dom.btnDodgeSkip.addEventListener('click', dodgeSkipButton);

dom.btnUnmuteRescue.addEventListener('click', () => {
  const v = activeVideo();
  v.muted = false;
  v.volume = 1.0;
  v.play().catch(() => {});
  dom.btnUnmuteRescue.classList.add('hidden');
});

dom.btnManualNext.addEventListener('click', () => {
  dom.btnManualNext.classList.add('hidden');
  if (state.phase === 'video1') transitionToVideo2();
  else if (state.phase === 'video2') transitionToFinale();
});

dom.stageFinale.addEventListener('click', (e) => {
  if (e.target.closest('button, a')) return;
  fx.spawnFirework(e.clientX, e.clientY);
});

dom.btnFireworks.addEventListener('click', () => {
  playUiChime('unlock');
  for (let i = 0; i < 4; i++) {
    setTimeout(() => fx.spawnFirework(), i * 160);
  }
});

dom.btnReplay.addEventListener('click', () => {
  clearInterval(state.fireworksLoop);
  startAct1Video1();
});

dom.btnShare.addEventListener('click', async () => {
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    dom.shareToast.textContent = '✅ ¡Link copiado! Mándalo al grupo para que caigan otros papus 😈';
  } catch (_) {
    dom.shareToast.textContent = '📋 Comparte el archivo feliznewyear.html en el grupo 😈';
  }
  setTimeout(() => { dom.shareToast.textContent = ''; }, 4000);
});

setupLuxuryMicroInteractions();
