/* =========================================
   Lakshanya's 5th Birthday — Arched Fan Show
   ========================================= */

const SLIDES = [
  {
    src: "selected/IMG-20261223-WA0010.jpg.jpeg",
    caption: "Making bubble magic",
    pos: "center 16%"
  },
  {
    src: "selected/IMG-20230204-WA0012.jpg.jpeg",
    caption: "Tiny beginnings, big love",
    pos: "center 18%"
  },
  {
    src: "selected/IMG-20230505-WA0000.jpg.jpeg",
    caption: "Safe in warm cuddles",
    pos: "center 22%"
  },
  {
    src: "selected/IMG-20261223-WA0012.jpg.jpeg",
    caption: "Curious little explorer",
    pos: "center 18%"
  },
  {
    src: "selected/IMG-20261223-WA0013.jpg.jpeg",
    caption: "Strawberry pigtails afternoon",
    pos: "center 20%"
  },
  {
    src: "selected/IMG-20261223-WA0023.jpg.jpeg",
    caption: "Festive pattu pavadai cutie",
    pos: "center 40%"
  },
  {
    src: "selected/Snapchat-276056204.jpg.jpeg",
    caption: "That cheeky little grin",
    pos: "center 18%"
  },
  {
    src: "selected/Snapchat-922241916.jpg.jpeg",
    caption: "Sparkling eyes & giggles",
    pos: "center 18%"
  },
  {
    src: "selected/WhatsApp Image 2026-09-21 at 8.40.30 AM.jpeg",
    caption: "Blooming in golden yellow",
    pos: "46% 24%"
  },
  {
    src: "selected/WhatsApp Image 2026-12-25 at 6.01.34 PM.jpeg",
    caption: "Window seat adventurer",
    pos: "center 26%"
  },
  {
    src: "assets/lakshanya-chocolate-garden.jpg",
    caption: "Sweetest treat in the garden",
    pos: "54% 25%"
  },
  {
    src: "selected/Snapchat-473230815.jpg.jpeg",
    caption: "Coolest duo ever",
    pos: "center 32%"
  }
];

const SLIDE_DURATION = 4200;

let currentIndex = 0;
let surpriseOpened = false;
let elapsed = 0;
let lastTick = performance.now();

const surpriseGate = document.getElementById("surpriseGate");
const openSurpriseBtn = document.getElementById("openSurpriseBtn");
const stageShell = document.getElementById("stageShell");
const archWindow = document.getElementById("archWindow");
const progressFill = document.getElementById("progressFill");
const slideCaption = document.getElementById("slideCaption");
const slideCount = document.getElementById("slideCount");
const prevPeekImg = document.getElementById("prevPeekImg");
const nextPeekImg = document.getElementById("nextPeekImg");
const dotsRow = document.getElementById("dotsRow");

/* Build slides inside the arch window */
const slideEls = SLIDES.map((slide, idx) => {
  const el = document.createElement("div");
  el.className = `slide${idx === 0 ? " is-active" : ""}`;
  el.style.setProperty("--pos", slide.pos);
  el.innerHTML = `<img src="${slide.src}" alt="${slide.caption}" />`;
  archWindow.insertBefore(el, archWindow.firstChild);
  return el;
});

/* Build minimal dots */
const dotEls = SLIDES.map((slide, idx) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `dot-btn${idx === 0 ? " is-active" : ""}`;
  btn.setAttribute("role", "tab");
  btn.setAttribute("aria-selected", idx === 0 ? "true" : "false");
  btn.setAttribute("aria-label", `Photo ${idx + 1}: ${slide.caption}`);
  btn.addEventListener("click", () => goToSlide(idx));
  dotsRow.appendChild(btn);
  return btn;
});

function syncChrome(immediate = false) {
  const prevIdx = (currentIndex - 1 + SLIDES.length) % SLIDES.length;
  const nextIdx = (currentIndex + 1) % SLIDES.length;

  prevPeekImg.src = SLIDES[prevIdx].src;
  prevPeekImg.style.objectPosition = SLIDES[prevIdx].pos;
  nextPeekImg.src = SLIDES[nextIdx].src;
  nextPeekImg.style.objectPosition = SLIDES[nextIdx].pos;
  slideCount.textContent = `${currentIndex + 1} / ${SLIDES.length}`;

  if (immediate) {
    slideCaption.textContent = SLIDES[currentIndex].caption;
    return;
  }

  slideCaption.classList.add("is-changing");
  setTimeout(() => {
    slideCaption.textContent = SLIDES[currentIndex].caption;
    slideCaption.classList.remove("is-changing");
  }, 170);
}

function goToSlide(targetIdx) {
  const nextIdx = (targetIdx + SLIDES.length) % SLIDES.length;
  if (nextIdx === currentIndex) {
    elapsed = 0;
    progressFill.style.width = "0%";
    return;
  }

  slideEls[currentIndex].classList.remove("is-active");
  slideEls[nextIdx].classList.add("is-active");

  dotEls[currentIndex].classList.remove("is-active");
  dotEls[currentIndex].setAttribute("aria-selected", "false");
  dotEls[nextIdx].classList.add("is-active");
  dotEls[nextIdx].setAttribute("aria-selected", "true");

  currentIndex = nextIdx;
  elapsed = 0;
  progressFill.style.width = "0%";
  syncChrome(false);
}

function nextSlide() {
  goToSlide(currentIndex + 1);
}

function prevSlide() {
  goToSlide(currentIndex - 1);
}

document.getElementById("nextBtn").addEventListener("click", nextSlide);
document.getElementById("prevBtn").addEventListener("click", prevSlide);
document.getElementById("nextPeek").addEventListener("click", nextSlide);
document.getElementById("prevPeek").addEventListener("click", prevSlide);

document.addEventListener("keydown", (e) => {
  if (!surpriseOpened) return;
  if (e.key === "ArrowRight") nextSlide();
  if (e.key === "ArrowLeft") prevSlide();
});

/* Touch swipe */
let touchStartX = 0;
archWindow.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.changedTouches[0].screenX;
  },
  { passive: true }
);
archWindow.addEventListener(
  "touchend",
  (e) => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
  },
  { passive: true }
);

/* Smooth autoplay loop */
function tick(now) {
  const delta = now - lastTick;
  lastTick = now;

  if (surpriseOpened && !document.hidden) {
    elapsed += delta;
    const pct = Math.min(100, (elapsed / SLIDE_DURATION) * 100);
    progressFill.style.width = `${pct}%`;

    if (elapsed >= SLIDE_DURATION) {
      nextSlide();
    }
  }

  requestAnimationFrame(tick);
}

/* Dual Party Popper Confetti Celebration */
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiFrame = null;

const CONFETTI_COLORS = [
  "#f2ae35", // marigold gold
  "#e46c5c", // warm coral
  "#4ea58b", // sage mint
  "#ff6b9d", // festive pink
  "#ffd95c", // bright yellow
  "#9b72f2", // lavender pop
  "#ff9b71", // peach burst
  "#ffffff"  // shimmer white
];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function spawnBurst(originX, originY, baseAngle, spread, count, minSpeed, maxSpeed) {
  for (let i = 0; i < count; i++) {
    const angle = baseAngle + (Math.random() - 0.5) * spread;
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
    const shapeRoll = Math.random();
    const shape =
      shapeRoll < 0.45 ? "rect" :
      shapeRoll < 0.68 ? "ribbon" :
      shapeRoll < 0.85 ? "circle" : "star";

    confettiPieces.push({
      x: originX + (Math.random() - 0.5) * 18,
      y: originY + (Math.random() - 0.5) * 18,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: shape === "ribbon" ? 12 + Math.random() * 10 : 6 + Math.random() * 7,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.24,
      tiltPhase: Math.random() * Math.PI * 2,
      tiltSpeed: 0.09 + Math.random() * 0.14,
      drag: 0.968 + Math.random() * 0.016,
      gravity: 0.24 + Math.random() * 0.14,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.04 + Math.random() * 0.04,
      opacity: 1,
      shape
    });
  }
}

function launchPartyPoppers() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  // Bottom-left party cannon firing up-right
  spawnBurst(w * 0.04, h * 0.92, -Math.PI * 0.32, 0.58, 70, 14, 26);

  // Bottom-right party cannon firing up-left
  spawnBurst(w * 0.96, h * 0.92, -Math.PI * 0.68, 0.58, 70, 14, 26);

  // Soft mid-air popper flash burst
  spawnBurst(w * 0.5, h * 0.42, -Math.PI * 0.5, Math.PI * 1.4, 38, 6, 15);

  if (!confettiFrame) {
    animateConfetti();
  }
}

function drawStar(size) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    const ox = Math.cos(outerAngle) * size;
    const oy = Math.sin(outerAngle) * size;
    const ix = Math.cos(innerAngle) * (size * 0.45);
    const iy = Math.sin(innerAngle) * (size * 0.45);
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
}

function drawPiece(p) {
  const flip = Math.cos(p.tiltPhase);
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;

  if (p.shape === "rect") {
    ctx.scale(1, Math.max(0.22, Math.abs(flip)));
    ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
  } else if (p.shape === "ribbon") {
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-p.size * 0.5, 0);
    ctx.quadraticCurveTo(0, p.size * 0.45 * flip, p.size * 0.5, 0);
    ctx.stroke();
  } else if (p.shape === "star") {
    drawStar(p.size * 0.72);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiPieces = confettiPieces.filter((p) => {
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.vy += p.gravity;
    p.sway += p.swaySpeed;
    p.x += p.vx + Math.sin(p.sway) * 0.9;
    p.y += p.vy;
    p.rotation += p.rotSpeed;
    p.tiltPhase += p.tiltSpeed;

    if (p.y > confettiCanvas.height * 0.78) {
      p.opacity -= 0.018;
    }

    if (p.opacity <= 0 || p.y > confettiCanvas.height + 50) {
      return false;
    }

    drawPiece(p);
    return true;
  });

  if (confettiPieces.length > 0) {
    confettiFrame = requestAnimationFrame(animateConfetti);
  } else {
    confettiFrame = null;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

const birthdaySong = document.getElementById("birthdaySong");
const songToggleBtn = document.getElementById("songToggleBtn");
const songIcon = document.getElementById("songIcon");
const songLabel = document.getElementById("songLabel");

function updateSongButton(playing) {
  songIcon.textContent = playing ? "⏸" : "▶";
  songLabel.textContent = playing ? "Pause Song" : "Play Song";
  songToggleBtn.setAttribute("aria-label", playing ? "Pause song" : "Play song");
}

songToggleBtn.addEventListener("click", () => {
  if (birthdaySong.paused) {
    birthdaySong
      .play()
      .then(() => updateSongButton(true))
      .catch(() => updateSongButton(false));
  } else {
    birthdaySong.pause();
    updateSongButton(false);
  }
});

openSurpriseBtn.addEventListener("click", () => {
  surpriseOpened = true;
  elapsed = 0;
  lastTick = performance.now();
  surpriseGate.classList.add("is-open");
  stageShell.classList.add("is-revealed");
  launchPartyPoppers();

  if (birthdaySong) {
    birthdaySong.currentTime = 0;
    birthdaySong
      .play()
      .then(() => updateSongButton(true))
      .catch(() => updateSongButton(false));
  }
});

document
  .getElementById("celebrateBtn")
  .addEventListener("click", launchPartyPoppers);

syncChrome(true);
lastTick = performance.now();
requestAnimationFrame(tick);
