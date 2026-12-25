/**
 * 第 662 帧 · 跨年放映室（YG → UU）
 * 定时邮件场景原创重构：35mm 胶片显影 · 滚动片尾字幕 · 9:16 竖版电影海报
 */
const REEL_CONFIG = {
  herName: "UU",
  myName: "YG",
  firstSeen: "2025-03-10",
  defaultSubtitle: "愿新的一年平安顺遂，等我回来，再一起看下一场烟火。",
  // 如后续想放入真实照片，填写相对路径即可（如 "./photos/01.jpg"），留空则显示定制 SVG 插画
  framePhotos: [
    "", // 配额用尽待补绘，暂用定制 SVG 插画
    "./photos/02.jpg",
    "./photos/03.jpg",
    "", // 配额用尽待补绘，暂用定制 SVG 插画
    "", // 配额用尽待补绘，暂用定制 SVG 插画
    "./photos/06.jpg"
  ]
};

// ===== Optional Real Photo Slot Loader =====
REEL_CONFIG.framePhotos.forEach((src, idx) => {
  if (!src) return;
  const box = document.querySelector(`.film-frame[data-frame="${idx}"] .frame-photo`);
  if (!box) return;
  const img = document.createElement("img");
  img.src = src;
  img.alt = `第 ${idx + 1} 帧记忆`;
  img.className = "real-photo";
  img.onload = () => {
    const svg = box.querySelector("svg.frame-svg");
    if (svg) svg.remove();
  };
  box.prepend(img);
});

const pad2 = (n) => String(Math.floor(Math.max(0, n))).padStart(2, "0");

function parseLocalMidnight(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * 1 月 1 日 ～ 1 月 7 日都保持在新年庆祝窗口，避免定时邮件延迟打开时跳去下一年倒计时
 */
function getReelYearState(now) {
  const year = now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() <= 7) {
    return {
      isNewYearWindow: true,
      displayYear: year,
      dayOfYear: now.getDate(),
      target: new Date(year, 0, 1, 0, 0, 0, 0)
    };
  }
  const target = new Date(year + 1, 0, 1, 0, 0, 0, 0);
  const secondsLeft = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    isNewYearWindow: false,
    displayYear: target.getFullYear(),
    target,
    days: Math.floor(secondsLeft / 86400),
    hours: Math.floor(secondsLeft / 3600) % 24,
    minutes: Math.floor(secondsLeft / 60) % 60,
    seconds: secondsLeft % 60
  };
}

function getDaysSinceFirstSeen(now) {
  const start = parseLocalMidnight(REEL_CONFIG.firstSeen);
  return Math.max(1, Math.floor((now - start) / 86400000) + 1);
}

// ===== Gentle Web Audio Synth: Projector Click, Shutter, Soft Piano & Chime =====
const audioEngine = (() => {
  const btn = document.getElementById("soundBtn");
  const label = document.getElementById("soundLabel");
  let ctx = null;
  let timer = null;
  let enabled = false;
  let step = 0;

  const melody = [
    392.0, 493.88, 587.33, 493.88,
    440.0, 523.25, 659.25, 587.33,
    392.0, 493.88, 587.33, 783.99,
    659.25, 587.33, 523.25, 493.88
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  function tone(freq, gainLevel = 0.035, dur = 1.6, type = "sine") {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainLevel, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  function playShutter() {
    if (!enabled) return;
    ensureCtx();
    tone(180, 0.04, 0.06, "triangle");
    setTimeout(() => tone(920, 0.018, 0.09, "sine"), 35);
  }

  function playTick(high = false) {
    if (!enabled) return;
    ensureCtx();
    tone(high ? 880 : 620, 0.048, 0.22, "sine");
  }

  function playWarmChord() {
    if (!enabled) return;
    ensureCtx();
    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
      setTimeout(() => tone(f, 0.04, 2.8, "sine"), i * 65);
    });
  }

  function start() {
    ensureCtx();
    if (!ctx || enabled) return;
    enabled = true;
    btn.classList.add("on");
    label.textContent = "有声";
    timer = setInterval(() => {
      if (document.hidden) return;
      tone(melody[step % melody.length], 0.028, 1.7, "sine");
      step++;
    }, 820);
  }

  function stop() {
    enabled = false;
    clearInterval(timer);
    btn.classList.remove("on");
    label.textContent = "静音";
  }

  btn.addEventListener("click", () => (enabled ? stop() : start()));
  return { start, stop, playShutter, playTick, playWarmChord };
})();

// ===== Ambient Projection Dust & Warm Sparks Canvas =====
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const dustCanvas = document.getElementById("dustCanvas");
const dustCtx = dustCanvas.getContext("2d");
let W = 0;
let H = 0;
const motes = [];
const sparks = [];

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  dustCanvas.width = W * dpr;
  dustCanvas.height = H * dpr;
  dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

for (let i = 0; i < 42; i++) {
  motes.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.8 + 0.5,
    vx: (Math.random() - 0.5) * 0.22,
    vy: -0.1 - Math.random() * 0.24,
    alpha: 0.1 + Math.random() * 0.34,
    phase: Math.random() * Math.PI * 2
  });
}

function spawnWarmBurst(x, y, count = 42) {
  if (reducedMotion.matches) return;
  const palette = ["#fff2d2", "#e5b869", "#df7768", "#f7dfb3"];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const sp = Math.random() * 3.2 + 0.7;
    sparks.push({
      x, y,
      px: x, py: y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 1,
      decay: 0.011 + Math.random() * 0.01,
      size: 1 + Math.random() * 1.8,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

function drawDust() {
  dustCtx.clearRect(0, 0, W, H);
  for (const m of motes) {
    m.phase += 0.012;
    m.x += m.vx + Math.sin(m.phase) * 0.14;
    m.y += m.vy;
    if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
    if (m.x < -10) m.x = W + 10;
    if (m.x > W + 10) m.x = -10;
    dustCtx.beginPath();
    dustCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    dustCtx.fillStyle = `rgba(245, 223, 176, ${m.alpha})`;
    dustCtx.fill();
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.px = s.x;
    s.py = s.y;
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.025;
    s.vx *= 0.986;
    s.life -= s.decay;
    if (s.life <= 0) { sparks.splice(i, 1); continue; }
    dustCtx.globalAlpha = Math.max(s.life, 0);
    dustCtx.strokeStyle = s.color;
    dustCtx.lineWidth = s.size;
    dustCtx.beginPath();
    dustCtx.moveTo(s.px, s.py);
    dustCtx.lineTo(s.x, s.y);
    dustCtx.stroke();
  }
  dustCtx.globalAlpha = 1;
  if (!reducedMotion.matches) requestAnimationFrame(drawDust);
}
drawDust();

// ===== Visual FX Helpers =====
const shutterFlash = document.getElementById("shutterFlash");
const lightLeak = document.getElementById("lightLeak");
const reelToast = document.getElementById("reelToast");
let toastTimer = null;

function flashShutter() {
  if (reducedMotion.matches) return;
  shutterFlash.classList.add("flash");
  setTimeout(() => shutterFlash.classList.remove("flash"), 90);
}

function pulseLightLeak(ms = 1800) {
  lightLeak.classList.add("show");
  setTimeout(() => lightLeak.classList.remove("show"), ms);
}

function showToast(text) {
  reelToast.textContent = text;
  reelToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => reelToast.classList.remove("show"), 2300);
}

// ===== Act Navigation =====
const acts = Array.from(document.querySelectorAll(".act"));
const actTabs = Array.from(document.querySelectorAll(".act-tab"));
let currentAct = 0;

function goToAct(index) {
  if (index < 0 || index >= acts.length) return;
  currentAct = index;
  document.body.dataset.act = String(index);
  acts.forEach((a, i) => {
    a.classList.toggle("active", i === index);
    a.inert = i !== index;
  });
  actTabs.forEach((t, i) => t.classList.toggle("active", i === index));
  if (index === 2) startCreditsAutoScroll(true);
  else stopCreditsAutoScroll();
}

acts.forEach((a, i) => { a.inert = i !== 0; });
actTabs.forEach((t) => t.addEventListener("click", () => goToAct(Number(t.dataset.act))));
document.querySelectorAll(".go-act").forEach((b) => b.addEventListener("click", () => goToAct(Number(b.dataset.target))));

// ===== ACT 0: Film Leader 3-2-1 Entrance =====
const leaderOverlay = document.getElementById("leaderOverlay");
const leaderNum = document.getElementById("leaderNum");
let leaderRunning = false;

function runFilmLeader(withSound) {
  if (leaderRunning) return;
  leaderRunning = true;
  if (withSound) audioEngine.start();
  else audioEngine.stop();

  if (reducedMotion.matches) {
    leaderRunning = false;
    goToAct(1);
    return;
  }

  let count = 3;
  leaderNum.textContent = String(count);
  leaderOverlay.hidden = false;
  audioEngine.playTick(false);

  const stepTimer = setInterval(() => {
    count--;
    if (count > 0) {
      leaderNum.textContent = String(count);
      audioEngine.playTick(false);
    } else {
      clearInterval(stepTimer);
      leaderOverlay.hidden = true;
      flashShutter();
      pulseLightLeak(1400);
      audioEngine.playShutter();
      leaderRunning = false;
      goToAct(1);
    }
  }, 580);
}

document.getElementById("startSealBtn").addEventListener("click", () => runFilmLeader(true));
document.getElementById("quietStartBtn").addEventListener("click", () => runFilmLeader(false));

// ===== ACT 1: 35mm Film Strip & Darkroom Develop =====
const filmFrames = Array.from(document.querySelectorAll(".film-frame"));
const meterDots = Array.from(document.querySelectorAll("#meterDots i"));
const developCount = document.getElementById("developCount");
const easterEgg = document.getElementById("easterEgg");
const developedSet = new Set();

function developFrame(frame) {
  const idx = Number(frame.dataset.frame);
  const wasNew = !developedSet.has(idx);
  developedSet.add(idx);
  frame.classList.add("developed");
  flashShutter();
  audioEngine.playShutter();

  const rect = frame.getBoundingClientRect();
  spawnWarmBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, wasNew ? 28 : 14);

  const total = developedSet.size;
  developCount.textContent = `已显影 ${total} / ${filmFrames.length}`;
  meterDots.forEach((d, i) => d.classList.toggle("lit", developedSet.has(i)));

  if (wasNew && total === filmFrames.length) {
    pulseLightLeak(2600);
    audioEngine.playWarmChord();
    easterEgg.textContent = "六帧全部显影 · 从 2025.03.10 到今天，每帧都算数 ✦";
    showToast("胶片已全部显影 · 片尾字幕已就绪");
  }
}

filmFrames.forEach((frame) => {
  frame.addEventListener("click", () => {
    frame.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    developFrame(frame);
  });
  frame.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      developFrame(frame);
    }
  });
});

// ===== ACT 2: Rolling End Credits (Hold to Pause, Scroll Freely) =====
const creditsMask = document.getElementById("creditsMask");
const toggleScrollBtn = document.getElementById("toggleScrollBtn");
let creditsTimer = null;
let creditsPaused = false;
let creditsHolding = false;

function startCreditsAutoScroll(reset = false) {
  if (reset) creditsMask.scrollTop = 0;
  creditsPaused = false;
  toggleScrollBtn.textContent = "暂停字幕";
  clearInterval(creditsTimer);
  if (reducedMotion.matches) return;
  creditsTimer = setInterval(() => {
    if (creditsPaused || creditsHolding || currentAct !== 2) return;
    if (creditsMask.scrollTop + creditsMask.clientHeight >= creditsMask.scrollHeight - 2) {
      stopCreditsAutoScroll();
      toggleScrollBtn.textContent = "重新滚动";
      return;
    }
    creditsMask.scrollTop += 0.8;
  }, 24);
}

function stopCreditsAutoScroll() {
  clearInterval(creditsTimer);
}

toggleScrollBtn.addEventListener("click", () => {
  if (creditsMask.scrollTop + creditsMask.clientHeight >= creditsMask.scrollHeight - 4) {
    startCreditsAutoScroll(true);
    return;
  }
  creditsPaused = !creditsPaused;
  toggleScrollBtn.textContent = creditsPaused ? "继续滚动" : "暂停字幕";
});

creditsMask.addEventListener("pointerdown", () => { creditsHolding = true; });
creditsMask.addEventListener("pointerup", () => { creditsHolding = false; });
creditsMask.addEventListener("pointercancel", () => { creditsHolding = false; });

// ===== ACT 3: Vertical Movie Poster Studio (9:16 PNG) =====
const posterCard = document.getElementById("posterCard");
const posterYear = document.getElementById("posterYear");
const posterSubtitle = document.getElementById("posterSubtitle");
const posterDayLine = document.getElementById("posterDayLine");
const subtitleInput = document.getElementById("subtitleInput");
const toneButtons = Array.from(document.querySelectorAll(".tone-btn"));
const posterDialog = document.getElementById("posterDialog");
let currentTone = "amber";

const tonePalettes = {
  amber: { bg1: "#1b1510", bg2: "#0d0a08", glow: "rgba(229, 184, 105, 0.28)", border: "rgba(229, 184, 105, 0.55)", accent: "#f5dfb0", sub: "#e5b869" },
  midnight: { bg1: "#101528", bg2: "#070812", glow: "rgba(122, 152, 224, 0.28)", border: "rgba(168, 192, 240, 0.48)", accent: "#eef3ff", sub: "#9ab4e8" },
  vermilion: { bg1: "#281010", bg2: "#110808", glow: "rgba(217, 75, 67, 0.34)", border: "rgba(228, 134, 118, 0.52)", accent: "#ffe9e2", sub: "#df7768" }
};

function getSubStorageKey() {
  return `yu_reel_${getReelYearState(new Date()).displayYear}_subtitle`;
}

function loadSavedSubtitle() {
  try {
    const saved = localStorage.getItem(getSubStorageKey());
    if (saved) posterSubtitle.textContent = saved;
  } catch { /* ignore storage errors */ }
}

function saveSubtitle(text, { silent = false } = {}) {
  posterSubtitle.textContent = text;
  subtitleInput.value = "";
  subtitleInput.blur();
  let ok = true;
  try { localStorage.setItem(getSubStorageKey(), text); } catch { ok = false; }
  if (!silent) {
    showToast(ok ? "已写入 2027 海报副标题" : "本机存储不可用，请直接保存海报");
    audioEngine.playShutter();
  }
}

document.getElementById("saveSubBtn").addEventListener("click", () => {
  const val = subtitleInput.value.trim();
  if (!val) { subtitleInput.focus(); return; }
  saveSubtitle(val);
});
subtitleInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.isComposing) document.getElementById("saveSubBtn").click();
});

toneButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentTone = btn.dataset.tone;
    toneButtons.forEach((b) => b.classList.toggle("active", b === btn));
    posterCard.className = `poster-card theme-${currentTone}`;
    audioEngine.playShutter();
  });
});

function wrapCenteredText(ctx, text, cx, startY, maxWidth, lineHeight) {
  const lines = [];
  let line = "";
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, startY + i * lineHeight));
}

document.getElementById("exportPosterBtn").addEventListener("click", () => {
  const pending = subtitleInput.value.trim();
  if (pending) saveSubtitle(pending, { silent: true });

  const state = getReelYearState(new Date());
  const days = getDaysSinceFirstSeen(new Date());
  const pal = tonePalettes[currentTone] || tonePalettes.amber;

  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const ctx = c.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(1, pal.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  const glow = ctx.createRadialGradient(540, 480, 40, 540, 480, 620);
  glow.addColorStop(0, pal.glow);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1080, 1920);

  // Outer & inner hairline film frame
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(64, 64, 952, 1792);
  ctx.strokeStyle = "rgba(245, 223, 176, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(86, 86, 908, 1748);

  // Top label
  ctx.textAlign = "center";
  ctx.fillStyle = pal.sub;
  ctx.font = "500 24px monospace";
  ctx.fillText("Y & U · A NEW YEAR SHORT FILM", 540, 210);

  // Film sprocket motif dots
  ctx.fillStyle = "rgba(243, 236, 224, 0.16)";
  for (let x = 140; x <= 940; x += 80) {
    ctx.fillRect(x - 16, 118, 32, 18);
    ctx.fillRect(x - 16, 1784, 32, 18);
  }

  // Hero Year
  ctx.fillStyle = pal.accent;
  ctx.font = "400 240px Georgia, serif";
  ctx.fillText(String(state.displayYear), 540, 820);

  // Divider rule
  ctx.strokeStyle = pal.sub;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(450, 896);
  ctx.lineTo(630, 896);
  ctx.stroke();

  // Subtitle / Wish
  ctx.fillStyle = "#f3ece0";
  ctx.font = "400 44px Georgia, serif";
  wrapCenteredText(ctx, posterSubtitle.textContent || REEL_CONFIG.defaultSubtitle, 540, 1000, 760, 72);

  // Bottom movie credits
  ctx.fillStyle = "rgba(243, 236, 224, 0.56)";
  ctx.font = "500 22px monospace";
  ctx.fillText("CAST · YG & UU", 540, 1520);
  ctx.fillText("FIRST SEEN · 2025.03.10", 540, 1572);
  ctx.fillText(`FRAME ${days} · TO BE CONTINUED`, 540, 1624);

  const url = c.toDataURL("image/png");
  const dl = document.getElementById("downloadPosterLink");
  dl.href = url;
  dl.download = `Y-and-U-${state.displayYear}-Poster.png`;
  document.getElementById("posterPreviewImg").src = url;
  posterDialog.showModal();
  flashShutter();
  audioEngine.playShutter();
});

document.getElementById("closePosterDialog").addEventListener("click", () => posterDialog.close());

document.getElementById("replayReelBtn").addEventListener("click", () => {
  developedSet.clear();
  filmFrames.forEach((f) => f.classList.remove("developed"));
  meterDots.forEach((d) => d.classList.remove("lit"));
  developCount.textContent = `已显影 0 / ${filmFrames.length}`;
  easterEgg.textContent = "左右滑动切换底片 · 轻点画面显影";
  goToAct(0);
});

// ===== Clocks, 1/1~1/7 Window & Midnight 10s Overlay =====
const midnightOverlay = document.getElementById("midnightOverlay");
const midnightLabel = document.getElementById("midnightLabel");
const midnightNumber = document.getElementById("midnightNumber");
const midnightLine = document.getElementById("midnightLine");
let previewDeadline = 0;
let dismissedYear = 0;
let midnightOpen = false;
let liveMidnight = false;
let lastTickBeep = -1;
let lastYear = 0;
let lastSec = -1;

function openMidnight() {
  if (midnightOpen) return;
  midnightOpen = true;
  midnightOverlay.hidden = false;
  document.body.classList.add("midnight-open");
}

function closeMidnight(dismiss = false) {
  if (!midnightOpen) return;
  midnightOpen = false;
  midnightOverlay.hidden = true;
  midnightOverlay.classList.remove("arrived");
  document.body.classList.remove("midnight-open");
  if (dismiss && liveMidnight) dismissedYear = lastYear;
  previewDeadline = 0;
  lastTickBeep = -1;
}

document.getElementById("exitMidnightBtn").addEventListener("click", () => closeMidnight(true));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && midnightOpen) closeMidnight(true);
});
document.getElementById("previewMidnightBtn").addEventListener("click", () => {
  previewDeadline = Math.floor(Date.now() / 1000) * 1000 + 10000;
  lastSec = -1;
  lastTickBeep = -1;
  tick();
});

function tick() {
  const now = new Date();
  const sec = Math.floor(now.getTime() / 1000);
  if (sec === lastSec) return;
  lastSec = sec;

  const state = getReelYearState(now);
  const days = getDaysSinceFirstSeen(now);

  if (lastYear !== state.displayYear) {
    lastYear = state.displayYear;
    loadSavedSubtitle();
    posterYear.textContent = String(state.displayYear);
    document.getElementById("frame6Year").textContent = String(state.displayYear);
    document.getElementById("frame6Date").textContent = `${state.displayYear} · 01 · 01`;
    const stamp = document.getElementById("frame6Stamp");
    if (stamp) stamp.textContent = `'${String(state.displayYear).slice(-2)} 01 01`;
  }

  document.getElementById("headerCounter").textContent = `DAY ${days}`;
  document.getElementById("heroFrameNum").textContent = String(days);
  document.getElementById("frame6Gap").textContent = `第 ${days} 天`;
  posterDayLine.textContent = `FRAME ${days} · TO BE CONTINUED`;

  const clockLabel = document.getElementById("clockLabel");
  const clockValue = document.getElementById("clockValue");
  const introStatus = document.getElementById("introStatus");

  if (state.isNewYearWindow) {
    introStatus.textContent = `HAPPY NEW YEAR ${state.displayYear} · DAY ${state.dayOfYear}`;
    clockLabel.textContent = `${state.displayYear} 新年快乐`;
    clockValue.textContent = `新年的第 ${state.dayOfYear} 天`;
  } else {
    introStatus.textContent = `SCHEDULED REEL · 2025.03.10 — ${state.displayYear}.01.01`;
    clockLabel.textContent = `距 ${state.displayYear} 新年零点`;
    clockValue.textContent = `${state.days}天 ${pad2(state.hours)}:${pad2(state.minutes)}:${pad2(state.seconds)}`;
  }

  // Real midnight countdown (12/31 23:59:50 ~ 01/01 00:00:06)
  const nextJan1 = new Date(state.displayYear, 0, 1, 0, 0, 0, 0);
  const remaining = Math.ceil((nextJan1 - now) / 1000);
  liveMidnight = !state.isNewYearWindow && remaining <= 10 && remaining > -6 && dismissedYear !== state.displayYear;
  if (liveMidnight) previewDeadline = 0;

  const left = liveMidnight ? remaining : Math.ceil((previewDeadline - now) / 1000);
  if (left <= -6) {
    closeMidnight(false);
    return;
  }

  openMidnight();
  const arrived = left <= 0;
  if (!arrived && left <= 3 && left > 0 && lastTickBeep !== left) {
    lastTickBeep = left;
    audioEngine.playTick(true);
  }
  if (arrived && !midnightOverlay.classList.contains("arrived")) {
    pulseLightLeak(2800);
    audioEngine.playWarmChord();
    spawnWarmBurst(W * 0.5, H * 0.36, 72);
    setTimeout(() => spawnWarmBurst(W * 0.28, H * 0.44, 48), 320);
    setTimeout(() => spawnWarmBurst(W * 0.72, H * 0.44, 48), 640);
  }
  midnightOverlay.classList.toggle("arrived", arrived);
  midnightLabel.textContent = liveMidnight ? "Y & U · MIDNIGHT" : "零点十秒 · Y & U";
  midnightNumber.textContent = arrived ? state.displayYear : left;
  midnightLine.textContent = arrived
    ? `新年快乐，${REEL_CONFIG.herName}。等我回来，继续拍下一帧。`
    : "和我一起，数到新年";
}

tick();
setInterval(tick, 200);
document.addEventListener("visibilitychange", tick);
