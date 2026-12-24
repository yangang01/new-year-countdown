/**
 * 元旦跨年互动 H5（YG → UU）
 * 保留 christmas-countdown 中的专属时间节点，按访客本地时间实时推进
 */
const NEW_YEAR_CONFIG = {
  herName: "UU",
  myName: "YG",
  dateLabel: "2026年12月 · 岁末迎新",
  milestones: [
    "2025-11-13", // 那天雪还没落，心里已经先有了季节。
    "2026-05-01", // 春风里的回应，让普通日子有了名字。
    "2026-05-23", // 正式出发的日子，认真走向彼此。
    "2026-12-25"  // 一起走过的圣诞夜，暖意留在心底。
  ],
  letterLines: [
    "翻过 2026 年的最后一页，",
    "回头看，最值得被记住的时刻，",
    "几乎都和你的名字有关。",
    "",
    "从 2025 年初冬那一点心动，",
    "到五月春风里的回应与出发，",
    "再到刚刚一起走过的圣诞夜。",
    "",
    "新的一年不急着许太大的愿，",
    "只愿你平安、欢喜、睡得安稳，",
    "而我在你的身边，岁岁年年。"
  ],
  fireworkWishes: [
    "旧年翻篇，烟火升起，新的一页有你。",
    "从 2025 初冬走到今天，每一步都算数。",
    "愿今夜的每一束光，都落在你眼底。",
    "新年快乐，愿我们依然在彼此身边。"
  ],
  fortunes: [
    {
      tag: "I · PEACE · 平安",
      text: "愿新一年的每一阵风都温柔待你，四季顺遂，灯火可亲，所有奔波都有安稳归处。"
    },
    {
      tag: "II · JOY · 欢喜",
      text: "愿你不必赶路，也能遇见好风景；笑得舒展，梦得香甜，所盼之事皆有回响。"
    },
    {
      tag: "III · TOGETHER · 相伴",
      text: "把旧年的故事收好，把新年的空白留给我们。往后的每一个新年，YG 都在。"
    }
  ]
};

// ===== Apply Identity =====
document.getElementById("coverTo").textContent = NEW_YEAR_CONFIG.herName;
document.getElementById("letterTo").textContent = `${NEW_YEAR_CONFIG.herName}：`;
document.getElementById("letterFrom").textContent = `—— ${NEW_YEAR_CONFIG.myName}`;
document.getElementById("letterDate").textContent = NEW_YEAR_CONFIG.dateLabel;

// ===== Helpers =====
const pad2 = (n) => String(Math.floor(Math.max(0, n))).padStart(2, "0");

function parseLocalMidnight(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function getNewYearStatus(now) {
  const year = now.getFullYear();
  if (now.getMonth() === 0 && now.getDate() === 1) {
    return { isNewYear: true, year, fromYear: year - 1, toYear: year };
  }
  const target = new Date(year + 1, 0, 1, 0, 0, 0, 0);
  const secondsLeft = Math.max(0, Math.ceil((target - now) / 1000));
  return {
    isNewYear: false,
    year: target.getFullYear(),
    fromYear: year,
    toYear: year + 1,
    days: Math.floor(secondsLeft / 86400),
    hours: Math.floor(secondsLeft / 3600) % 24,
    minutes: Math.floor(secondsLeft / 60) % 60,
    seconds: secondsLeft % 60
  };
}

// ===== Live Clocks & Auto Year Rollover =====
let newYearBurstDone = false;

function updateLiveClocks(now, status) {

  const angle = (now.getSeconds()/59 - .5) * 2.56;
  document.getElementById("secondHand").setAttribute("transform",
    `translate(${146*Math.sin(angle)} ${146*(1-Math.cos(angle))})`);
  // Elapsed since 2025-11-13
  const start = parseLocalMidnight(NEW_YEAR_CONFIG.milestones[0]);
  const totalSec = Math.floor(Math.max(0, now - start) / 1000);
  const elDays = Math.floor(totalSec / 86400);
  const elHours = Math.floor((totalSec % 86400) / 3600);
  const elMinutes = Math.floor((totalSec % 3600) / 60);
  const elSeconds = totalSec % 60;

  // Scene 0 hero
  const heroYear = document.getElementById("heroYear");
  const heroTitle = document.getElementById("heroTitle");
  const heroCountdown = document.getElementById("heroCountdown");
  const heroCountdownLabel = document.getElementById("heroCountdownLabel");
  const coverEyebrow = document.getElementById("coverEyebrow");
  const headerOccasion = document.getElementById("headerOccasion");
  const coverLiveText = document.getElementById("coverLiveText");
  const nyLiveLine = document.getElementById("nyLiveLine");
  const tlTargetDate = document.getElementById("tlTargetDate");
  const tlCount4 = document.getElementById("tlCount4");
  const tkFromYear = document.getElementById("tkFromYear");
  const tkToYear = document.getElementById("tkToYear");

  if (heroYear) heroYear.textContent = String(status.toYear);
  if (headerOccasion) headerOccasion.textContent = `${status.fromYear} → ${status.toYear}`;
  if (tkFromYear) tkFromYear.textContent = String(status.fromYear);
  if (tkToYear) tkToYear.textContent = String(status.toYear);
  if (tlTargetDate) tlTargetDate.textContent = `${status.toYear} · 01 · 01 — ∞`;
  if (coverLiveText) coverLiveText.textContent = `SINCE 2025.11.13 · DAY ${elDays}`;

  if (status.isNewYear) {
    if (coverEyebrow) coverEyebrow.textContent = `HAPPY NEW YEAR · ${status.year}`;
    if (heroTitle && !heroTitle.textContent.includes("快乐")) heroTitle.innerHTML = `元旦<em>快乐</em>`;
    if (heroCountdown) heroCountdown.hidden = true;
    if (heroCountdownLabel) heroCountdownLabel.textContent = `${status.year} 新年第一天 · 愿岁岁平安`;
    if (nyLiveLine) nyLiveLine.textContent = `元旦快乐 ${NEW_YEAR_CONFIG.herName} · 往后岁岁年年`;
    if (tlCount4) tlCount4.textContent = "已抵达";
    if (!newYearBurstDone) {
      newYearBurstDone = true;
      launchFireworkBurst(4);
    }
  } else {
    if (coverEyebrow) coverEyebrow.textContent = `Y & U · COUNTDOWN`;
    if (heroTitle && !heroTitle.textContent.includes("跨向")) heroTitle.innerHTML = `跨向新的<em>一年</em>`;
    if (heroCountdown) heroCountdown.hidden = false;
    if (heroCountdownLabel) heroCountdownLabel.textContent = `距离 ${status.toYear} 新年零点还有`;
    document.getElementById("cdDays").textContent = pad2(status.days);
    document.getElementById("cdHours").textContent = pad2(status.hours);
    document.getElementById("cdMinutes").textContent = pad2(status.minutes);
    document.getElementById("cdSeconds").textContent = pad2(status.seconds);
    if (nyLiveLine) {
      nyLiveLine.textContent = `距 ${status.toYear} 元旦 · ${status.days} 天 ${pad2(status.hours)}:${pad2(status.minutes)}:${pad2(status.seconds)}`;
    }
    if (tlCount4) tlCount4.textContent = status.days === 0 ? "今夜抵达" : `还有 ${status.days} 天`;
  }

  // Scene 2 elapsed clock
  document.getElementById("elDays").textContent = String(elDays);
  document.getElementById("elHours").textContent = pad2(elHours);
  document.getElementById("elMinutes").textContent = pad2(elMinutes);
  document.getElementById("elSeconds").textContent = pad2(elSeconds);

  // Scene 5 ticket
  const ticketDays = document.getElementById("ticketDays");
  if (ticketDays) ticketDays.textContent = `${elDays} DAYS`;

  // Milestones count
  NEW_YEAR_CONFIG.milestones.forEach((m, idx) => {
    const el = document.getElementById(`tlCount${idx}`);
    if (!el) return;
    const d = Math.floor((now - parseLocalMidnight(m)) / 86400000);
    if (d === 0) el.textContent = "就是今天";
    else el.textContent = d > 0 ? `已过 ${d} 天` : `还有 ${Math.abs(d)} 天`;
  });
}



// ===== Gentle Web Audio Chime Synth (Zero external assets) =====
const soundEngine = (() => {
  const btn = document.getElementById("musicBtn");
  const label = btn.querySelector(".music-label");
  let ctx = null;
  let timer = null;
  let isPlaying = false;
  let step = 0;

  // Warm pentatonic music-box melody
  const melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 659.25, 783.99, 1046.5,
    880.00, 783.99, 659.25, 587.33,
    523.25, 587.33, 659.25, 523.25
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  function playNote(freq, gainLevel = 0.045, duration = 1.6) {
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  function playSparkChime() {
    if (!isPlaying) return;
    ensureCtx();
    const notes = [783.99, 1046.5, 1318.5];
    playNote(notes[Math.floor(Math.random() * notes.length)], 0.03, 0.9);
  }

  function playCountdownTick() {
    if (!isPlaying) return;
    ensureCtx();
    playNote(880, 0.055, 0.28);
  }

  function playMidnightChord() {
    if (!isPlaying) return;
    ensureCtx();
    [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((freq, i) => {
      setTimeout(() => playNote(freq, 0.05, 2.8), i * 55);
    });
  }

  function start() {
    ensureCtx();
    if (!ctx || isPlaying) return;
    isPlaying = true;
    btn.classList.add("playing");
    label.textContent = "ON";
    timer = setInterval(() => {
      if (document.hidden) return;
      playNote(melody[step % melody.length], 0.038, 1.45);
      step++;
    }, 640);
  }

  function stop() {
    isPlaying = false;
    clearInterval(timer);
    btn.classList.remove("playing");
    label.textContent = "SOUND";
  }

  btn.addEventListener("click", () => (isPlaying ? stop() : start()));
  return { start, stop, playSparkChime, playCountdownTick, playMidnightChord };
})();

// ===== Scene Navigation =====
const scenes = Array.from(document.querySelectorAll(".scene"));
const railDots = Array.from(document.querySelectorAll(".rail-dot"));
let currentScene = 0;

function goToScene(index) {
  if (index < 0 || index >= scenes.length || index === currentScene) return;
  if (index === 0) {
    holdVal = 0;
    stopHold();
    fwCount = 0;
    document.getElementById("fwHint").innerHTML = initialHint;
    skyReticle.classList.remove("hidden");
    floatingWish.classList.remove("show");
    drawnSlips.clear();
    slipButtons.forEach((b) => {
      b.classList.remove("drawn", "seen");
      b.querySelector(".slip-action").textContent = "轻启";
    });
    slipProgress.textContent = "已收下（0/3）";
  }
  currentScene = index;
  document.body.dataset.scene = String(index);
  scenes.forEach((s, i) => {
    s.inert = i !== index;
    s.classList.toggle("active", i === index);
  });
  railDots.forEach((d, i) => d.classList.toggle("active", i === index));
  if (index === 1) launchFireworkBurst(2);
  if (index === 5) launchFireworkBurst(3);
}

railDots.forEach((d) => d.addEventListener("click", () => goToScene(Number(d.dataset.step))));
document.querySelectorAll(".next-btn").forEach((b) => b.addEventListener("click", () => goToScene(Number(b.dataset.next))));
document.getElementById("replayBtn").addEventListener("click", () => goToScene(0));

scenes.forEach((s,i) => s.inert = i !== 0);
let touchStartY = 0;
let touchStartX = 0;
document.getElementById("app").addEventListener("touchstart", (e) => {
  touchStartY = e.touches[0].clientY;
  touchStartX = e.touches[0].clientX;
}, { passive: true });
document.getElementById("app").addEventListener("touchend", (e) => {
  const scene = scenes[currentScene];
  if (scene.scrollHeight > scene.clientHeight + 1 || e.target.closest(".letter-inner,input,button")) return;
  const dy = touchStartY - e.changedTouches[0].clientY;
  const dx = Math.abs(touchStartX - e.changedTouches[0].clientX);
  if (dx > 60 || Math.abs(dy) < 64 || currentScene === 0) return;
  if (dy > 64 && currentScene < scenes.length - 1) goToScene(currentScene + 1);
  if (dy < -64 && currentScene > 0) goToScene(currentScene - 1);
}, { passive: true });

// ===== Toast Helper =====
const skyToast = document.getElementById("skyToast");
let toastTimer = null;
function showToast(text) {
  if (!skyToast) return;
  skyToast.textContent = text;
  skyToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => skyToast.classList.remove("show"), 2200);
}

// ===== Fullscreen Sky Canvas: Stars, Rising Lantern Embers, Fireworks =====
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const skyCanvas = document.getElementById("skyCanvas");
const skyCtx = skyCanvas.getContext("2d");
let W = 0;
let H = 0;
const stars = [];
const embers = [];
const fireworks = [];

function resizeSky() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  skyCanvas.width = W * dpr;
  skyCanvas.height = H * dpr;
  skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeSky();
window.addEventListener("resize", resizeSky);

for (let i = 0; i < 110; i++) {
  stars.push({
    x: Math.random(),
    y: Math.random() * 0.9,
    r: Math.random() * 1.2 + 0.3,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.015 + 0.005
  });
}

for (let i = 0; i < 34; i++) {
  embers.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 2.1 + 0.8,
    vy: 0.25 + Math.random() * 0.55,
    sway: Math.random() * Math.PI * 2,
    alpha: 0.16 + Math.random() * 0.38,
    warm: Math.random() < 0.72
  });
}

function spawnFirework(x, y, palette) {
  const colors = palette || ["#fff2d6", "#e9c47f", "#f08a6c", "#d94b43", "#ffd88a"];
  if (fireworks.length > 700 || reducedMotion.matches) return;
  const count = 56;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
    const speed = Math.random() * 3.8 + 0.9;
    fireworks.push({
      x, y,
      px: x, py: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: Math.random() * 0.012 + 0.009,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 2.1 + 0.9
    });
  }
}

function launchFireworkBurst(times = 2) {
  for (let i = 0; i < times; i++) {
    setTimeout(() => {
      spawnFirework(W * (0.18 + Math.random() * 0.64), H * (0.16 + Math.random() * 0.32));
    }, i * 320);
  }
}

function drawSky() {
  skyCtx.clearRect(0, 0, W, H);

  for (const s of stars) {
    s.phase += s.speed;
    const a = 0.15 + 0.62 * (0.5 + 0.5 * Math.sin(s.phase));
    skyCtx.beginPath();
    skyCtx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
    skyCtx.fillStyle = `rgba(250, 236, 208, ${a})`;
    skyCtx.fill();
  }

  // Rising lantern embers
  for (const e of embers) {
    e.sway += 0.012;
    e.y -= e.vy;
    e.x += Math.sin(e.sway) * 0.28;
    if (e.y < -12) {
      e.y = H + 12;
      e.x = Math.random() * W;
    }
    skyCtx.beginPath();
    skyCtx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    skyCtx.fillStyle = e.warm
      ? `rgba(243, 210, 140, ${e.alpha})`
      : `rgba(240, 138, 108, ${e.alpha * 0.85})`;
    skyCtx.fill();
  }

  // Fireworks with crisp glowing trails
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const p = fireworks[i];
    p.px = p.x;
    p.py = p.y;
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.heart ? .008 : .036;
    p.vx *= 0.985;
    p.life -= p.decay;
    if (p.life <= 0) {
      fireworks.splice(i, 1);
      continue;
    }
    skyCtx.globalAlpha = Math.max(p.life, 0);
    skyCtx.strokeStyle = p.color;
    skyCtx.lineWidth = p.size * 0.9;
    skyCtx.beginPath();
    skyCtx.moveTo(p.px, p.py);
    skyCtx.lineTo(p.x, p.y);
    skyCtx.stroke();

    skyCtx.beginPath();
    skyCtx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
    skyCtx.fillStyle = p.color;
    skyCtx.fill();
  }
  skyCtx.globalAlpha = 1;

  // Occasional ambient sky firework
  if (Math.random() < 0.004 && fireworks.length < 180) {
    spawnFirework(W * (0.16 + Math.random() * 0.68), H * (0.14 + Math.random() * 0.3));
  }

  if (!reducedMotion.matches) requestAnimationFrame(drawSky);
}
drawSky();
reducedMotion.addEventListener("change", () => { if (!reducedMotion.matches) drawSky(); });

function heartBurst() {
  if (reducedMotion.matches) return;
  const scale = Math.min(W, H * .65) / 1550;
  for (let i = 0; i < 120; i++) {
    const t = i * Math.PI / 60;
    const vx = 16 * Math.sin(t)**3 * scale;
    const vy = -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)) * scale;
    fireworks.push({x:W/2,y:H*.34,vx,vy,life:1,decay:.009,
      color:i%2 ? "#ffd99c" : "#ff827b",size:1.8,heart:true});
  }
}

// ===== Scene 0: Hold-to-Ignite Opening Ritual =====
const igniteBtn = document.getElementById("igniteBtn");
const ringFill = document.getElementById("ringFill");
const holdCaption = document.getElementById("holdCaption");
const CIRC = 326.73;
let holdVal = 0;
let holdTimer = null;

function completeOpening() {
  clearInterval(holdTimer);
  igniteBtn.classList.remove("holding");
  soundEngine.start();
  navigator.vibrate?.([20, 30, 50]);
  launchFireworkBurst(3);
  holdCaption.textContent = "新年烟火已点燃";
  setTimeout(() => goToScene(1), 360);
}

function startHold(e) {
  e.preventDefault();
  if (holdVal >= 100 || e.repeat) return;
  igniteBtn.classList.add("holding");
  clearInterval(holdTimer);
  holdTimer = setInterval(() => {
    holdVal = Math.min(100, holdVal + 4);
    ringFill.style.strokeDashoffset = String(CIRC * (1 - holdVal / 100));
    holdCaption.textContent = `引信点燃中 · ${holdVal}%`;
    if (holdVal >= 100) completeOpening();
  }, 24);
}

function stopHold() {
  clearInterval(holdTimer);
  igniteBtn.classList.remove("holding");
  if (holdVal < 100) {
    holdVal = 0;
    ringFill.style.strokeDashoffset = String(CIRC);
    holdCaption.textContent = "长按点燃第一束跨年烟火";
  }
}

igniteBtn.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") startHold(e);
});
igniteBtn.addEventListener("keyup", stopHold);
igniteBtn.addEventListener("blur", stopHold);
igniteBtn.addEventListener("pointerdown", startHold);
igniteBtn.addEventListener("pointerup", stopHold);
igniteBtn.addEventListener("pointerleave", stopHold);
igniteBtn.addEventListener("pointercancel", stopHold);
igniteBtn.addEventListener("contextmenu", (e) => e.preventDefault());
document.getElementById("quickEnterBtn").addEventListener("click", () => {
  soundEngine.stop();
  goToScene(1);
});

// ===== Scene 1: Interactive Midnight Fireworks =====
const fireworkStage = document.getElementById("fireworkStage");
const skyReticle = document.getElementById("skyReticle");
const floatingWish = document.getElementById("floatingWish");
const initialHint = document.getElementById("fwHint").innerHTML;
let fwCount = 0;
let wishTimer = null;

function igniteSkyAt(x, y) {
  spawnFirework(x, y);
  soundEngine.playSparkChime();
  navigator.vibrate?.(14);
  skyReticle?.classList.add("hidden");
  fwCount++;
  if (fwCount < 3) document.getElementById("fwCount").textContent = fwCount;
  if (fwCount === 3) {
    document.getElementById("fwHint").textContent = "三束烟火已点亮 · YG ♡ UU";
    heartBurst();
  }

  const line = NEW_YEAR_CONFIG.fireworkWishes[(fwCount - 1) % NEW_YEAR_CONFIG.fireworkWishes.length];
  floatingWish.textContent = fwCount === 3 ? "UU，第三束烟火，是我的心愿。" : line;
  floatingWish.classList.add("show");
  clearTimeout(wishTimer);
  wishTimer = setTimeout(() => floatingWish.classList.remove("show"), 2600);
}

fireworkStage.addEventListener("click", (e) => {
  igniteSkyAt(e.clientX, e.clientY);
});
fireworkStage.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    igniteSkyAt(W * 0.5, H * 0.42);
  }
});

// ===== Scene 3: Red-Gold Folded Letter =====
const nyEnvelope = document.getElementById("nyEnvelope");
const letterBody = document.getElementById("letterBody");
const envelopeTip = document.getElementById("envelopeTip");
let letterOpened = false;
let openingBusy = false;
let typeTimer = null;

function typeLetter(text) {
  clearTimeout(typeTimer);
  document.querySelector(".letter-inner").scrollTop = 0;
  letterBody.textContent = "";
  let i = 0;
  function next() {
    if (!letterOpened) return;
    if (i < text.length) {
      letterBody.textContent += text[i];
      i++;
      typeTimer = setTimeout(next, text[i - 1] === "\n" ? 190 : 40);
    } else {
      typeTimer = null;
      envelopeTip.textContent = "上下滑动读信 · 轻点收起";
    }
  }
  next();
}

function toggleEnvelope() {
  if (openingBusy) return;
  if (typeTimer) {
    clearTimeout(typeTimer);
    typeTimer = null;
    letterBody.textContent = NEW_YEAR_CONFIG.letterLines.join("\n");
    envelopeTip.textContent = "上下滑动读信 · 轻点收起";
    return;
  }
  if (!letterOpened) {
    openingBusy = true;
    letterOpened = true;
    navigator.vibrate?.([16, 24, 36]);
    nyEnvelope.classList.add("flap-open");
    envelopeTip.textContent = "朱砂已启 · 信笺展开中";
    setTimeout(() => {
      nyEnvelope.classList.add("letter-out");
      envelopeTip.textContent = "轻点显示全文 · 上下滑动读信";
      launchFireworkBurst(1);
      setTimeout(() => {
        typeLetter(NEW_YEAR_CONFIG.letterLines.join("\n"));
        openingBusy = false;
      }, 340);
    }, 460);
  } else {
    clearTimeout(typeTimer);
    letterOpened = false;
    nyEnvelope.classList.remove("letter-out");
    setTimeout(() => {
      nyEnvelope.classList.remove("flap-open");
      envelopeTip.textContent = "轻点朱砂封缄 · 展开给 UU 的新年信";
    }, 360);
  }
}

nyEnvelope.addEventListener("click", toggleEnvelope);
nyEnvelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") toggleEnvelope();
});

// ===== Scene 4: Three Fortune Slips =====
const slipReadingTag = document.getElementById("slipReadingTag");
const slipReadingText = document.getElementById("slipReadingText");
const slipProgress = document.getElementById("slipProgress");
const slipButtons = Array.from(document.querySelectorAll(".fortune-slip"));
const drawnSlips = new Set();

slipButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.slip);
    const data = NEW_YEAR_CONFIG.fortunes[idx];
    if (!data) return;
    drawnSlips.add(idx);
    slipButtons.forEach((b, i) => {
      b.classList.toggle("drawn", i === idx);
      if (drawnSlips.has(i)) {
        b.classList.add("seen");
        b.querySelector(".slip-action").textContent = i === idx ? "已启" : "已阅";
      }
    });
    slipReadingTag.textContent = data.tag;
    slipReadingText.textContent = data.text;
    const count = drawnSlips.size;
    slipProgress.textContent = count === slipButtons.length
      ? "三支上上签已集齐 · 愿新年全都实现 ✦"
      : `已收下（${count}/${slipButtons.length}）· 其余竹签也能轻启`;
    const rect = btn.getBoundingClientRect();
    spawnFirework(rect.left + rect.width / 2, rect.top + 36, ["#fff2d6", "#e9c47f", "#f08a6c"]);
    soundEngine.playSparkChime();
    navigator.vibrate?.(16);
  });
});

// ===== Scene 5: New Year Boarding Pass & HD Export =====
const wishInput = document.getElementById("wishInput");
const sendWishBtn = document.getElementById("sendWishBtn");
const ticketWishText = document.getElementById("ticketWishText");
const saveTicketBtn = document.getElementById("saveTicketBtn");
const fireworkBtn = document.getElementById("fireworkBtn");
const ticketCard = document.getElementById("ticketCard");
const wishKey = () => `yu_new_year_${getNewYearStatus(new Date()).toYear}_wish`;

const defaultWish = ticketWishText.textContent;
function loadWish() {
  ticketWishText.textContent = defaultWish;
  try {
    ticketWishText.textContent = localStorage.getItem(wishKey()) || defaultWish;
  } catch { /* Storage may be blocked by the browser. */ }
}
wishInput.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.isComposing) sendWishBtn.click();
});

function sealWish(val, { silentToast = false } = {}) {
  let saved = true;
  try { localStorage.setItem(wishKey(), val); } catch { saved = false; }
  wishInput.blur();
  ticketWishText.textContent = val;
  wishInput.value = "";
  if (!silentToast) {
    showToast(saved ? "新年心愿已封存入车票" : "本机存储不可用，请保存车票图片");
    navigator.vibrate?.([18, 28, 38]);
    launchFireworkBurst(3);
  }
}

sendWishBtn.addEventListener("click", () => {
  const val = wishInput.value.trim();
  if (!val) {
    wishInput.focus();
    return;
  }
  sealWish(val);
});

fireworkBtn.addEventListener("click", () => {
  navigator.vibrate?.(20);
  launchFireworkBurst(3);
});

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = "";
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = ch;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

saveTicketBtn.addEventListener("click", () => {
  const pendingWish = wishInput.value.trim();
  if (pendingWish) sealWish(pendingWish, { silentToast: true });
  const status = getNewYearStatus(new Date());
  const c = document.createElement("canvas");
  c.width = 1920;
  c.height = 1200;
  const ctx = c.getContext("2d");

  ctx.scale(2, 2);
  const bg = ctx.createLinearGradient(0, 0, 960, 600);
  bg.addColorStop(0, "#1b1535");
  bg.addColorStop(0.55, "#110d24");
  bg.addColorStop(1, "#2a1220");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 960, 600);

  ctx.strokeStyle = "rgba(233, 196, 127, 0.62)";
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 900, 540);
  ctx.strokeStyle = "rgba(233, 196, 127, 0.24)";
  ctx.strokeRect(42, 42, 876, 516);

  ctx.fillStyle = "#e9c47f";
  ctx.font = "500 18px sans-serif";
  ctx.fillText("NEW YEAR EXPRESS · FIRST CLASS", 78, 108);

  ctx.fillStyle = "rgba(247, 241, 230, 0.72)";
  ctx.font = "400 72px Georgia, serif";
  ctx.fillText(String(status.fromYear), 78, 196);

  ctx.fillStyle = "#e9c47f";
  ctx.font = "400 40px Georgia, serif";
  ctx.fillText("— ✦ —", 286, 186);

  ctx.fillStyle = "#fae8c2";
  ctx.font = "400 72px Georgia, serif";
  ctx.fillText(String(status.toYear), 432, 196);

  ctx.strokeStyle = "rgba(233, 196, 127, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(696, 84, 186, 78);
  ctx.fillStyle = "#e9c47f";
  ctx.font = "500 14px sans-serif";
  ctx.fillText("ADMIT TWO", 724, 114);
  ctx.fillStyle = "#fae8c2";
  ctx.font = "700 24px Georgia, serif";
  ctx.fillText("Y & U", 748, 146);

  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "rgba(233, 196, 127, 0.4)";
  ctx.beginPath();
  ctx.moveTo(42, 250);
  ctx.lineTo(918, 250);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#e9c47f";
  ctx.font = "500 16px sans-serif";
  ctx.fillText(`${status.toYear} WISH`, 78, 314);

  ctx.fillStyle = "#fae8c2";
  ctx.font = "400 32px Georgia, serif";
  const wish = ticketWishText.textContent || "愿新的一年平安顺遂，烟火落满人间，我们依然在彼此身边。";
  wrapText(ctx, wish, 78, 372, 800, 48);

  ctx.strokeStyle = "rgba(233, 196, 127, 0.28)";
  ctx.beginPath();
  ctx.moveTo(78, 466);
  ctx.lineTo(882, 466);
  ctx.stroke();

  const daysText = document.getElementById("ticketDays").textContent;
  ctx.fillStyle = "rgba(247, 241, 230, 0.56)";
  ctx.font = "500 14px sans-serif";
  ctx.fillText("SINCE", 78, 500);
  ctx.fillText("ELAPSED", 380, 500);
  ctx.fillText("PASSENGER", 690, 500);

  ctx.fillStyle = "#f7f1e6";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("2025.11.13", 78, 532);
  ctx.fillText(daysText, 380, 532);
  ctx.fillText("YG → UU", 690, 532);

  const link = document.getElementById("downloadPass");
  link.download = `Y-and-U-NewYear-${status.toYear}.png`;
  link.href = c.toDataURL("image/png");
  document.getElementById("passImage").src = link.href;
  document.getElementById("passPreview").showModal();
});

// ===== Subtle 3D Foil Tilt for Ticket & Hero =====
function applyTilt(nx, ny) {
  if (ticketCard) {
    const rx = (-ny * 9).toFixed(2);
    const ry = (nx * 12).toFixed(2);
    ticketCard.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    ticketCard.style.setProperty("--sheen-x", `${50 + nx * 46}%`);
    ticketCard.style.setProperty("--sheen-y", `${40 + ny * 40}%`);
  }
}

window.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const nx = (e.clientX / window.innerWidth - 0.5) * 2;
  const ny = (e.clientY / window.innerHeight - 0.5) * 2;
  applyTilt(nx * 0.75, ny * 0.75);
}, { passive: true });

// Preview uses its own deadline. The real countdown always takes priority.
const midnight = document.getElementById("midnight");
const passPreview = document.getElementById("passPreview");
document.getElementById("closePass").onclick = () => passPreview.close();

let previewEnd = 0;
let dismissedYear = 0;
let displayedYear = 0;
let liveMoment = false;
let lastSecond = -1;
let midnightOpen = false;
let lastTickSound = -1;

function openMidnight() {
  if (midnightOpen) return;
  midnightOpen = true;
  midnight.hidden = false;
  document.body.classList.add("midnight-open");
}

function closeMidnight({ dismiss = false } = {}) {
  if (!midnightOpen) return;
  midnightOpen = false;
  midnight.hidden = true;
  midnight.classList.remove("arrived");
  document.body.classList.remove("midnight-open");
  if (dismiss && liveMoment) dismissedYear = displayedYear;
  previewEnd = 0;
  lastTickSound = -1;
}

document.getElementById("exitMoment").onclick = () => closeMidnight({ dismiss: true });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && midnightOpen) closeMidnight({ dismiss: true });
});
document.getElementById("preview").onclick = () => {
  previewEnd = Math.floor(Date.now()/1000)*1000 + 10000;
  lastSecond = -1;
  lastTickSound = -1;
  tick();
};

function tick() {
  const now = new Date();
  const second = Math.floor(now.getTime()/1000);
  if (second === lastSecond) return;
  lastSecond = second;
  const status = getNewYearStatus(now);
  if (displayedYear !== status.toYear) {
    displayedYear = status.toYear;
    loadWish();
    document.title = `Happy New Year ${displayedYear} · Y & U`;
    document.querySelector(".ticket-label").textContent = `${displayedYear} WISH`;
    document.querySelector('.scene[data-scene="2"] .eyebrow').textContent = `02 · 2025.11.13 — ${displayedYear}`;
  }
  updateLiveClocks(now, status);
  const remaining = Math.ceil((new Date(displayedYear, 0, 1) - now)/1000);
  liveMoment = remaining <= 10 && remaining > -6 && dismissedYear !== displayedYear;
  if (liveMoment) previewEnd = 0;
  const left = liveMoment ? remaining : Math.ceil((previewEnd - now)/1000);
  if (left <= -6) {
    closeMidnight();
    return;
  }
  openMidnight();
  const arrived = left <= 0;
  if (!arrived && left <= 3 && left > 0 && lastTickSound !== left) {
    lastTickSound = left;
    soundEngine.playCountdownTick();
  }
  if (arrived && !midnight.classList.contains("arrived")) {
    heartBurst();
    soundEngine.playMidnightChord();
    if (!liveMoment) launchFireworkBurst(4);
  }
  midnight.classList.toggle("arrived", arrived);
  document.getElementById("momentLabel").textContent = liveMoment ? "Y & U · MIDNIGHT" : "零点十秒 · Y & U";
  document.getElementById("momentNumber").textContent = arrived ? displayedYear : left;
  document.getElementById("momentLine").textContent = arrived
    ? `新年快乐，${NEW_YEAR_CONFIG.herName}。今年也牵紧我的手。`
    : "和我一起，数到新年";
}

tick();
setInterval(tick, 200);
document.addEventListener("visibilitychange", tick);
