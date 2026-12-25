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

/* Confetti & Petal Canvas Engine (matching sister's birthday popper) */
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");
let particles = [];
let confettiFrame = null;

const COLORS = [
  "#B91C68",
  "#D97724",
  "#E59A38",
  "#F4C063",
  "#FFFDF9",
  "#2E5A44",
  "#E85D9E"
];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function spawnConfetti({
  count = 95,
  originX = window.innerWidth * 0.5,
  originY = window.innerHeight * 0.3
} = {}) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8;
    particles.push({
      x: originX + (Math.random() - 0.5) * 60,
      y: originY + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.5,
      size: 5 + Math.random() * 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      shape: Math.random() > 0.35 ? "rect" : "petal",
      alpha: 1,
      gravity: 0.16 + Math.random() * 0.08,
      drag: 0.985
    });
  }
  if (!confettiFrame) {
    animateParticles();
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles = particles.filter(
    (p) => p.alpha > 0.02 && p.y < confettiCanvas.height + 40
  );

  for (const p of particles) {
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.vRot;
    if (p.y > confettiCanvas.height * 0.72) {
      p.alpha -= 0.018;
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;

    if (p.shape === "petal") {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 0.75, p.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
    }

    ctx.restore();
  }

  if (particles.length > 0) {
    confettiFrame = requestAnimationFrame(animateParticles);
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
  spawnConfetti({
    count: 95,
    originX: window.innerWidth * 0.5,
    originY: window.innerHeight * 0.3
  });

  if (birthdaySong) {
    birthdaySong.currentTime = 0;
    birthdaySong
      .play()
      .then(() => updateSongButton(true))
      .catch(() => updateSongButton(false));
  }
});

document.getElementById("celebrateBtn").addEventListener("click", () => {
  spawnConfetti({
    count: 115,
    originX: window.innerWidth * 0.5,
    originY: window.innerHeight * 0.3
  });
});

syncChrome(true);
lastTick = performance.now();
requestAnimationFrame(tick);
