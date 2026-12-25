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

/* Falling Rose Petals celebration */
const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");
let petals = [];
let petalFrame = null;

const PETAL_COLORS = [
  { main: "#e85d75", highlight: "#f99bb0" },
  { main: "#d94162", highlight: "#f07a95" },
  { main: "#f28aa0", highlight: "#fbc4d0" },
  { main: "#f7b2c1", highlight: "#fde0e7" },
  { main: "#c93658", highlight: "#eb708c" },
  { main: "#f4978e", highlight: "#fcc8c2" }
];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function launchRosePetals(count = 45) {
  const width = window.innerWidth;

  for (let i = 0; i < count; i++) {
    const palette = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
    petals.push({
      x: Math.random() * width,
      y: -30 - Math.random() * 240,
      size: 11 + Math.random() * 12,
      vy: 1.4 + Math.random() * 1.9,
      swayAmp: 0.7 + Math.random() * 1.5,
      swayFreq: 0.015 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.045,
      flipSpeed: 0.02 + Math.random() * 0.035,
      flipPhase: Math.random() * Math.PI * 2,
      color: palette.main,
      highlight: palette.highlight,
      opacity: 0.86 + Math.random() * 0.14
    });
  }

  if (!petalFrame) {
    animatePetals();
  }
}

function drawPetal(p) {
  const s = p.size;
  const flipScale = 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase));

  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, flipScale);

  const grad = ctx.createRadialGradient(-s * 0.18, -s * 0.25, s * 0.08, 0, 0, s);
  grad.addColorStop(0, p.highlight);
  grad.addColorStop(1, p.color);
  ctx.fillStyle = grad;

  // Soft curved rose petal silhouette
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.9);
  ctx.bezierCurveTo(s * 0.75, -s * 0.85, s * 0.95, s * 0.15, 0, s * 0.95);
  ctx.bezierCurveTo(-s * 0.95, s * 0.15, -s * 0.75, -s * 0.85, 0, -s * 0.9);
  ctx.closePath();
  ctx.fill();

  // Subtle center crease
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.55);
  ctx.quadraticCurveTo(s * 0.08, 0, 0, s * 0.6);
  ctx.stroke();

  ctx.restore();
}

function animatePetals() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  petals = petals.filter((p) => {
    p.phase += p.swayFreq;
    p.flipPhase += p.flipSpeed;
    p.x += Math.sin(p.phase) * p.swayAmp;
    p.y += p.vy;
    p.rotation += p.rotSpeed;

    if (p.y > confettiCanvas.height - 90) {
      p.opacity -= 0.014;
    }

    if (p.opacity <= 0 || p.y > confettiCanvas.height + 60) {
      return false;
    }

    drawPetal(p);
    return true;
  });

  if (petals.length > 0) {
    petalFrame = requestAnimationFrame(animatePetals);
  } else {
    petalFrame = null;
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
  launchRosePetals(52);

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
  .addEventListener("click", () => launchRosePetals(42));

syncChrome(true);
lastTick = performance.now();
requestAnimationFrame(tick);
