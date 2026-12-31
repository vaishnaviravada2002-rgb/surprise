/* ================= SCENE 1: PETAL "SAIRAM" ================= */
const canvas = document.getElementById('petalCanvas');
const ctx = canvas.getContext('2d');

const NAME_TEXT = 'Sairam';
const PETAL_COLORS = [
  '#f9b8c8',
  '#f48fb1',
  '#f06292',
  '#e84c82',
  '#ffd1dc',
  '#d84b7a',
  '#fce4ec',
  '#ff94b3'
];

let petals = [];
let animationStartTime = null;
const HOLD_SCATTER_MS = 450;
const ASSEMBLE_DURATION_MS = 1650;

function resizeCanvas() {
  const wrapper = canvas.parentElement;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = wrapper.clientWidth;
  const height = wrapper.clientHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  return { width, height };
}

function sampleTextTargets(width, height) {
  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const offCtx = offscreen.getContext('2d');

  const fontSize = Math.min(width * 0.255, height * 0.82);
  offCtx.font = `800 ${fontSize}px Outfit, sans-serif`;
  offCtx.textAlign = 'center';
  offCtx.textBaseline = 'middle';
  offCtx.fillStyle = '#ffffff';
  offCtx.fillText(NAME_TEXT, width / 2, height / 2 + 6);

  const imageData = offCtx.getImageData(0, 0, width, height).data;
  const targets = [];

  const step = width < 480 ? 4 : 5;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = imageData[(y * width + x) * 4 + 3];
      if (alpha > 150) {
        targets.push({
          x: x + (Math.random() - 0.5) * 2.2,
          y: y + (Math.random() - 0.5) * 2.2
        });
      }
    }
  }
  return targets;
}

function createPetals(width, height) {
  const targets = sampleTextTargets(width, height);
  petals = targets.map((target) => {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * (width * 0.42);
    const startX = width / 2 + Math.cos(angle) * radius;
    const startY = height * 0.35 + (Math.random() - 0.5) * (height * 1.45);

    return {
      startX,
      startY,
      targetX: target.x,
      targetY: target.y,
      x: startX,
      y: startY,
      size: 2.8 + Math.random() * 2.6,
      rotation: Math.random() * Math.PI * 2,
      targetRotation: (Math.random() - 0.5) * Math.PI,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      delay: Math.random() * 350,
      shimmerOffset: Math.random() * Math.PI * 2
    };
  });
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function drawPetal(p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  const scale = 1 + Math.sin(time * 0.002 + p.shimmerOffset) * 0.06;
  ctx.scale(scale, scale);

  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function animate(timestamp) {
  if (!animationStartTime) animationStartTime = timestamp;
  const elapsed = timestamp - animationStartTime;

  const { width, height } = canvas.getBoundingClientRect();
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < petals.length; i++) {
    const p = petals[i];
    const localTime = elapsed - HOLD_SCATTER_MS - p.delay;

    if (localTime <= 0) {
      p.x = p.startX + Math.sin(timestamp * 0.002 + p.shimmerOffset) * 4;
      p.y = p.startY + Math.cos(timestamp * 0.0018 + p.shimmerOffset) * 4;
    } else {
      const progress = Math.min(localTime / ASSEMBLE_DURATION_MS, 1);
      const eased = easeOutCubic(progress);
      p.x = p.startX + (p.targetX - p.startX) * eased;
      p.y = p.startY + (p.targetY - p.startY) * eased;
      p.rotation += (p.targetRotation - p.rotation) * 0.08;
    }

    drawPetal(p, timestamp);
  }

  requestAnimationFrame(animate);
}

function revealText() {
  document.querySelectorAll('.reveal-item').forEach((el) => el.classList.add('visible'));
}

/* ================= WATERCOLOR ROSE CURTAIN ================= */
const WC_PALETTES = [
  { outer: '#eab0be', mid: '#df8399', inner: '#cf647f', shadow: '#b44865', highlight: '#f7d6de' },
  { outer: '#dfa07e', mid: '#ce7f57', inner: '#b86842', shadow: '#994e2c', highlight: '#efd0bd' },
  { outer: '#f4f2ea', mid: '#e5e2d5', inner: '#d5d1c0', shadow: '#bab5a0', highlight: '#ffffff' }
];

function createWatercolorRoseSVG(palette, size, rot) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);

  const gMain = document.createElementNS(ns, 'g');
  gMain.setAttribute('transform', `rotate(${rot} 60 60)`);

  const base = document.createElementNS(ns, 'circle');
  base.setAttribute('cx', 60);
  base.setAttribute('cy', 60);
  base.setAttribute('r', 52);
  base.setAttribute('fill', palette.outer);
  gMain.appendChild(base);

  const rings = [
    { rx: 32, ry: 23, dist: 28, count: 7, fill: palette.outer, stroke: palette.highlight, sw: 1.5 },
    { rx: 27, ry: 19, dist: 21, count: 6, fill: palette.mid, stroke: palette.outer, sw: 1.2 },
    { rx: 21, ry: 15, dist: 14, count: 5, fill: palette.inner, stroke: palette.mid, sw: 1 },
    { rx: 14, ry: 11, dist: 8, count: 5, fill: palette.shadow, stroke: palette.inner, sw: 0.8 }
  ];

  rings.forEach((ring, idx) => {
    for (let i = 0; i < ring.count; i++) {
      const a = (i / ring.count) * Math.PI * 2 + idx * 0.62;
      const cx = 60 + Math.cos(a) * ring.dist;
      const cy = 60 + Math.sin(a) * ring.dist;
      const deg = (a * 180) / Math.PI + 90;

      const el = document.createElementNS(ns, 'ellipse');
      el.setAttribute('cx', cx);
      el.setAttribute('cy', cy);
      el.setAttribute('rx', ring.rx);
      el.setAttribute('ry', ring.ry);
      el.setAttribute('fill', ring.fill);
      el.setAttribute('stroke', ring.stroke);
      el.setAttribute('stroke-width', ring.sw);
      el.setAttribute('stroke-opacity', '0.55');
      el.setAttribute('transform', `rotate(${deg} ${cx} ${cy})`);
      gMain.appendChild(el);
    }
  });

  const centerSwirl1 = document.createElementNS(ns, 'path');
  centerSwirl1.setAttribute(
    'd',
    'M60 52 C68 52 71 63 62 67 C53 71 48 60 55 52 C62 44 76 51 74 65 C72 77 55 81 46 72'
  );
  centerSwirl1.setAttribute('fill', 'none');
  centerSwirl1.setAttribute('stroke', palette.shadow);
  centerSwirl1.setAttribute('stroke-width', '3.5');
  centerSwirl1.setAttribute('stroke-linecap', 'round');
  gMain.appendChild(centerSwirl1);

  const centerSwirl2 = document.createElementNS(ns, 'path');
  centerSwirl2.setAttribute('d', 'M57 57 C62 55 66 60 61 63 C57 65 55 60 58 57');
  centerSwirl2.setAttribute('fill', 'none');
  centerSwirl2.setAttribute('stroke', palette.highlight);
  centerSwirl2.setAttribute('stroke-width', '1.8');
  centerSwirl2.setAttribute('stroke-linecap', 'round');
  centerSwirl2.setAttribute('stroke-opacity', '0.7');
  gMain.appendChild(centerSwirl2);

  svg.appendChild(gMain);
  return svg;
}

function populateCurtainHalf(container) {
  container.innerHTML = '';

  const cols = 7;
  const rows = 8;

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const bloom = document.createElement('div');
      bloom.className = 'wc-rose';

      const offsetX = r % 2 === 0 ? 0 : 7;
      const x = (c / (cols - 1)) * 100 + offsetX + (Math.random() - 0.5) * 10;
      const y = (r / (rows - 1)) * 100 + (Math.random() - 0.5) * 8;
      const size = Math.round(115 + Math.random() * 55);
      const rot = Math.round(Math.random() * 360);
      const palette = WC_PALETTES[Math.floor(Math.random() * WC_PALETTES.length)];
      const delay = Math.random() * 0.18;

      bloom.style.left = `${x}%`;
      bloom.style.top = `${y}%`;
      bloom.style.transitionDelay = `${delay}s`;
      bloom.style.zIndex = Math.floor(Math.random() * 10);

      bloom.appendChild(createWatercolorRoseSVG(palette, size, rot));
      container.appendChild(bloom);
    }
  }

  for (let i = 0; i < 24; i++) {
    const bloom = document.createElement('div');
    bloom.className = 'wc-rose';

    const x = Math.random() * 104 - 2;
    const y = Math.random() * 104 - 2;
    const size = Math.round(105 + Math.random() * 65);
    const rot = Math.round(Math.random() * 360);
    const palette = WC_PALETTES[Math.floor(Math.random() * WC_PALETTES.length)];
    const delay = 0.08 + Math.random() * 0.2;

    bloom.style.left = `${x}%`;
    bloom.style.top = `${y}%`;
    bloom.style.transitionDelay = `${delay}s`;
    bloom.style.zIndex = 12 + Math.floor(Math.random() * 8);

    bloom.appendChild(createWatercolorRoseSVG(palette, size, rot));
    container.appendChild(bloom);
  }
}

/* ================= INIT & SCENE 1 -> SCENE 2 ================= */
function initScene1() {
  const { width, height } = resizeCanvas();
  createPetals(width, height);
  animationStartTime = null;
  requestAnimationFrame(animate);
  setTimeout(revealText, HOLD_SCATTER_MS + 950);
}

window.addEventListener('load', initScene1);

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const { width, height } = resizeCanvas();
    createPetals(width, height);
  }, 200);
});

const soundToggle = document.getElementById('soundToggle');
const soundIconOn = document.getElementById('soundIconOn');
const soundIconOff = document.getElementById('soundIconOff');
const soundLabel = document.getElementById('soundLabel');
const bgMusic = document.getElementById('bgMusic');
let soundEnabled = true;

soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  soundIconOn.classList.toggle('hidden', !soundEnabled);
  soundIconOff.classList.toggle('hidden', soundEnabled);
  soundLabel.textContent = soundEnabled ? 'Sound on' : 'Sound off';

  if (bgMusic.src) {
    soundEnabled ? bgMusic.play().catch(() => {}) : bgMusic.pause();
  }
});

const openGiftBtn = document.getElementById('openGiftBtn');
const scene1 = document.getElementById('scene-1');
const heroContent = document.getElementById('heroContent');
const flowerCurtain = document.getElementById('flowerCurtain');
const curtainLeft = document.getElementById('curtainLeft');
const curtainRight = document.getElementById('curtainRight');

openGiftBtn.addEventListener('click', () => {
  openGiftBtn.disabled = true;

  if (soundEnabled && bgMusic.src) {
    bgMusic.play().catch(() => {});
  }

  heroContent.classList.add('moving-down');

  populateCurtainHalf(curtainLeft);
  populateCurtainHalf(curtainRight);

  setTimeout(() => {
    flowerCurtain.classList.add('is-visible');
  }, 420);

  setTimeout(() => {
    scene1.classList.add('scene-hidden');
    document.body.classList.add('scene2-active');
  }, 1150);

  setTimeout(() => {
    flowerCurtain.classList.add('is-open');
  }, 1300);
});

/* ================= SCENE 3: SCROLL-REVEAL QUOTE CARD ================= */
const quoteCard = document.getElementById('quoteCard');
if (quoteCard) {
  const quoteObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          quoteCard.classList.add('in-view');
        }
      });
    },
    { threshold: 0.28 }
  );
  quoteObserver.observe(quoteCard);
}

/* ================= SCENE 4 -> SCENE 5 -> SCENE 6 -> SCENE 7 -> SCENE 8 -> SCENE 9 ================= */
const lockStage = document.getElementById('lockStage');
const heartLockBtn = document.getElementById('heartLockBtn');
const lockStatus = document.getElementById('lockStatus');
const lockLabel = document.getElementById('lockLabel');

const scene5 = document.getElementById('scene-5');
const s5Heading = document.getElementById('s5Heading');
const heartCanvas = document.getElementById('heartPetalCanvas');
const hCtx = heartCanvas ? heartCanvas.getContext('2d') : null;
const bowRig = document.getElementById('bowRig');
const bowString = document.getElementById('bowString');
const nockedArrow = document.getElementById('nockedArrow');
const flyingArrow = document.getElementById('flyingArrow');
const s5Prompts = document.getElementById('s5Prompts');
const tapToShootBtn = document.getElementById('tapToShootBtn');
const s7Overlay = document.getElementById('s7Overlay');

const s8BgWipe = document.getElementById('s8BgWipe');
const s8Overlay = document.getElementById('s8Overlay');
const s8Top = document.getElementById('s8Top');
const s8Title = document.getElementById('s8Title');
const s8Arc = document.getElementById('s8Arc');
const s8Bottom = document.getElementById('s8Bottom');

const s9TreeLayer = document.getElementById('s9TreeLayer');
const s9Content = document.getElementById('s9Content');
const s9ContinueBtn = document.getElementById('s9ContinueBtn');

const HEART_PETAL_COLORS = [
  { base: '#d95d7d', edge: '#f08aa3', highlight: '#f8bac9', layer: 0 },
  { base: '#c94c6d', edge: '#e87894', highlight: '#f5a9bc', layer: 0 },
  { base: '#ea7c97', edge: '#f6a8ba', highlight: '#fcd2dc', layer: 1 },
  { base: '#f08da5', edge: '#f9b9c8', highlight: '#fde2e8', layer: 1 },
  { base: '#ee9a96', edge: '#f8bfb9', highlight: '#fde3df', layer: 1 },
  { base: '#f6b8c6', edge: '#fbd6df', highlight: '#fff0f4', layer: 2 },
  { base: '#f9cdd7', edge: '#fde5eb', highlight: '#ffffff', layer: 2 }
];

let heartPetals = [];
let heartAnimStart = null;
let heartStarted = false;
let heartScale = 1;
let arrowShot = false;
let scene6Active = false;
let scene6StartTime = null;
let scene8Active = false;
let scene8StartTime = null;
let scene9Stage = 0;
let scene9StartTime = null;
let isPulling = false;
let pullStartX = 0;
let pullStartY = 0;
let pullAmount = 0;

if (lockStage) {
  const lockObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) lockStage.classList.add('in-view');
      });
    },
    { threshold: 0.3 }
  );
  lockObserver.observe(lockStage);
}

function resizeHeartCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  heartCanvas.width = width * dpr;
  heartCanvas.height = height * dpr;
  heartCanvas.style.width = `${width}px`;
  heartCanvas.style.height = `${height}px`;
  hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width, height };
}

function createHeartPetals(width, height) {
  heartPetals = [];
  const cx = width / 2;
  const cy = height * 0.44;
  const scale = Math.min(width, height) * 0.0138;

  const layerConfigs = [
    { count: 320, sizeMin: 11, sizeMax: 17, fillMax: 0.96, paletteLayer: 0 },
    { count: 360, sizeMin: 8.5, sizeMax: 14, fillMax: 1.0, paletteLayer: 1 },
    { count: 240, sizeMin: 6.5, sizeMax: 11, fillMax: 0.98, paletteLayer: 2 }
  ];

  layerConfigs.forEach((cfg) => {
    const palettePool = HEART_PETAL_COLORS.filter((c) => c.layer === cfg.paletteLayer);

    for (let i = 0; i < cfg.count; i++) {
      const t = Math.random() * Math.PI * 2;
      const fill = Math.sqrt(Math.random()) * cfg.fillMax;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );

      const targetX = cx + hx * scale * fill;
      const targetY = cy + hy * scale * fill;

      const angle = Math.random() * Math.PI * 2;
      const dist = Math.min(width, height) * (0.25 + Math.random() * 0.48);
      const startX = cx + Math.cos(angle) * dist;
      const startY = cy + Math.sin(angle) * dist;

      const spreadX = Math.random() * width;
      const spreadY = Math.random() * height;

      const roll = Math.random();
      let s8X, s8Y;
      if (roll < 0.38) {
        s8X = width * (0.08 + Math.random() * 0.14);
        s8Y = Math.random() * height;
      } else if (roll < 0.76) {
        s8X = width * (0.78 + Math.random() * 0.14);
        s8Y = Math.random() * height;
      } else {
        s8X = width * (0.12 + Math.random() * 0.76);
        s8Y = height * (-0.02 + Math.random() * 0.1);
      }

      const edge = Math.floor(Math.random() * 4);
      const padX = width * 0.08;
      const padY = height * 0.09;
      let s9FrameX, s9FrameY;
      if (edge === 0) {
        s9FrameX = padX + Math.random() * (width - padX * 2);
        s9FrameY = padY + (Math.random() - 0.5) * 28;
      } else if (edge === 1) {
        s9FrameX = padX + Math.random() * (width - padX * 2);
        s9FrameY = height - padY + (Math.random() - 0.5) * 28;
      } else if (edge === 2) {
        s9FrameX = padX + (Math.random() - 0.5) * 28;
        s9FrameY = padY + Math.random() * (height - padY * 2);
      } else {
        s9FrameX = width - padX + (Math.random() - 0.5) * 28;
        s9FrameY = padY + Math.random() * (height - padY * 2);
      }

      const treeCx = width < 760 ? width * 0.5 : width * 0.58;
      const treeCy = width < 760 ? height * 0.42 : height * 0.39;
      const treeScale = Math.min(width, height) * 0.0172;
      const s9TreeX = treeCx + hx * treeScale * fill;
      const s9TreeY = treeCy + hy * treeScale * fill;

      const palette = palettePool[Math.floor(Math.random() * palettePool.length)];
      const size = cfg.sizeMin + Math.random() * (cfg.sizeMax - cfg.sizeMin);

      heartPetals.push({
        startX,
        startY,
        targetX,
        targetY,
        x: startX,
        y: startY,
        spreadX,
        spreadY,
        s8X,
        s8Y,
        s9FrameX,
        s9FrameY,
        s9TreeX,
        s9TreeY,
        s8Visible: i % 3 !== 0,
        driftPhase: Math.random() * Math.PI * 2,
        driftSpeed: 0.0008 + Math.random() * 0.0012,
        driftAmpX: 10 + Math.random() * 18,
        driftAmpY: 8 + Math.random() * 16,
        vRot: (Math.random() - 0.5) * 0.025,
        size,
        widthRatio: 0.72 + Math.random() * 0.32,
        rotation: Math.random() * Math.PI * 2,
        targetRotation: Math.random() * Math.PI * 2,
        palette,
        layer: cfg.paletteLayer,
        delay: Math.random() * 380,
        shimmerOffset: Math.random() * Math.PI * 2
      });
    }
  });
}

function drawHeartPetal(p, time) {
  const s =
    scene6Active || scene8Active || scene9Stage > 0
      ? 1
      : 1 + Math.sin(time * 0.002 + p.shimmerOffset) * 0.035;
  const r = p.size * s;
  const w = r * p.widthRatio;

  hCtx.save();
  hCtx.translate(p.x, p.y);
  hCtx.rotate(p.rotation);

  if (p.layer > 0) {
    hCtx.shadowColor = 'rgba(130, 40, 62, 0.16)';
    hCtx.shadowBlur = 4;
    hCtx.shadowOffsetX = 0.8;
    hCtx.shadowOffsetY = 1.2;
  }

  const grad = hCtx.createRadialGradient(0, r * 0.35, r * 0.1, 0, -r * 0.15, r * 1.15);
  grad.addColorStop(0, p.palette.base);
  grad.addColorStop(0.68, p.palette.edge);
  grad.addColorStop(1, p.palette.highlight);

  hCtx.beginPath();
  hCtx.moveTo(0, r * 0.65);
  hCtx.bezierCurveTo(-w * 1.15, r * 0.25, -w * 1.1, -r * 0.78, -w * 0.12, -r * 0.92);
  hCtx.quadraticCurveTo(0, -r * 0.8, w * 0.12, -r * 0.92);
  hCtx.bezierCurveTo(w * 1.1, -r * 0.78, w * 1.15, r * 0.25, 0, r * 0.65);
  hCtx.closePath();

  hCtx.fillStyle = grad;
  hCtx.fill();

  hCtx.shadowColor = 'transparent';
  hCtx.strokeStyle = 'rgba(255, 240, 245, 0.28)';
  hCtx.lineWidth = 0.6;
  hCtx.stroke();

  hCtx.restore();
}

function getHeartbeatScale(elapsed) {
  const cycle = (elapsed % 1400) / 1400;
  if (cycle < 0.14) return 1 + 0.065 * Math.sin((cycle / 0.14) * Math.PI);
  if (cycle >= 0.18 && cycle < 0.34) return 1 + 0.042 * Math.sin(((cycle - 0.18) / 0.16) * Math.PI);
  return 1;
}

function animateHeart(timestamp) {
  if (!heartAnimStart) heartAnimStart = timestamp;
  const elapsed = timestamp - heartAnimStart;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const cx = width / 2;
  const cy = height * 0.44;

  hCtx.clearRect(0, 0, width, height);

  if (scene9Stage === 1) {
    const s9Elapsed = timestamp - scene9StartTime;
    const progress = Math.min(s9Elapsed / 1350, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    for (let i = 0; i < heartPetals.length; i++) {
      const p = heartPetals[i];
      p.x = p.s8X + (p.s9FrameX - p.s8X) * eased;
      p.y = p.s8Y + (p.s9FrameY - p.s8Y) * eased;
      p.rotation += p.vRot * 0.6;
      drawHeartPetal(p, timestamp);
    }
  } else if (scene9Stage === 2) {
    const s9Elapsed = timestamp - scene9StartTime;

    for (let i = 0; i < heartPetals.length; i++) {
      const p = heartPetals[i];
      const localT = Math.max(0, s9Elapsed - p.delay * 0.7);
      const progress = Math.min(localT / 1650, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      const breeze = Math.sin(timestamp * p.driftSpeed + p.driftPhase) * 2.2 * eased;
      p.x = p.s9FrameX + (p.s9TreeX - p.s9FrameX) * eased + breeze;
      p.y = p.s9FrameY + (p.s9TreeY - p.s9FrameY) * eased + breeze * 0.6;
      p.rotation += (p.targetRotation - p.rotation) * 0.04;

      drawHeartPetal(p, timestamp);
    }
  } else if (scene8Active) {
    const s8Elapsed = timestamp - scene8StartTime;
    const progress = Math.min(s8Elapsed / 1450, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    for (let i = 0; i < heartPetals.length; i++) {
      const p = heartPetals[i];
      if (!p.s8Visible) continue;

      const driftX = Math.sin(timestamp * p.driftSpeed + p.driftPhase) * (p.driftAmpX * 0.6);
      const driftY = Math.cos(timestamp * p.driftSpeed * 0.8 + p.driftPhase) * (p.driftAmpY * 0.6);

      p.x = p.spreadX + (p.s8X - p.spreadX) * eased + driftX;
      p.y = p.spreadY + (p.s8Y - p.spreadY) * eased + driftY;
      p.rotation += p.vRot;

      drawHeartPetal(p, timestamp);
    }
  } else if (scene6Active) {
    const s6Elapsed = timestamp - scene6StartTime;

    for (let i = 0; i < heartPetals.length; i++) {
      const p = heartPetals[i];
      const progress = Math.min(s6Elapsed / 1800, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      const driftX = Math.sin(timestamp * p.driftSpeed + p.driftPhase) * p.driftAmpX;
      const driftY = Math.cos(timestamp * p.driftSpeed * 0.8 + p.driftPhase) * p.driftAmpY;

      p.x = p.targetX + (p.spreadX - p.targetX) * eased + driftX * eased;
      p.y = p.targetY + (p.spreadY - p.targetY) * eased + driftY * eased;
      p.rotation += p.vRot;

      drawHeartPetal(p, timestamp);
    }
  } else {
    const targetScale = elapsed > 1650 ? getHeartbeatScale(elapsed - 1650) : 1;
    heartScale += (targetScale - heartScale) * 0.22;

    hCtx.save();
    hCtx.translate(cx, cy);
    hCtx.scale(heartScale, heartScale);
    hCtx.translate(-cx, -cy);

    for (let i = 0; i < heartPetals.length; i++) {
      const p = heartPetals[i];
      const localTime = elapsed - 220 - p.delay;

      if (localTime <= 0) {
        p.x = p.startX + Math.sin(timestamp * 0.002 + p.shimmerOffset) * 5;
        p.y = p.startY + Math.cos(timestamp * 0.0018 + p.shimmerOffset) * 5;
      } else {
        const progress = Math.min(localTime / 1500, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        p.x = p.startX + (p.targetX - p.startX) * eased;
        p.y = p.startY + (p.targetY - p.startY) * eased;
        p.rotation += (p.targetRotation - p.rotation) * 0.07;
      }

      drawHeartPetal(p, timestamp);
    }
    hCtx.restore();
  }

  requestAnimationFrame(animateHeart);
}

function openScene5() {
  if (heartStarted) return;
  heartStarted = true;
  document.body.style.overflow = 'hidden';
  scene5.classList.add('is-active');

  const { width, height } = resizeHeartCanvas();
  createHeartPetals(width, height);
  heartAnimStart = null;
  requestAnimationFrame(animateHeart);

  setTimeout(() => s5Heading.classList.add('visible'), 400);
}

if (heartLockBtn) {
  heartLockBtn.addEventListener('click', () => {
    if (heartLockBtn.classList.contains('unlocked')) return;

    heartLockBtn.classList.add('unlocked');
    lockStatus.classList.add('is-unlocked');
    lockLabel.textContent = 'unlocked';

    setTimeout(openScene5, 950);
  });
}

function setBowPull(amount) {
  pullAmount = Math.max(0, Math.min(amount, 28));
  const controlX = 36 - pullAmount * 1.15;
  bowString.setAttribute('d', `M36 16 Q${controlX} 70 36 124`);
  nockedArrow.setAttribute('transform', `translate(${-pullAmount}, 0)`);
}

function fireArrow() {
  if (arrowShot) return;
  arrowShot = true;
  bowRig.classList.add('shot');

  s5Heading.classList.remove('visible');
  s5Prompts.classList.add('hidden-after-shot');

  const bowRect = bowRig.getBoundingClientRect();
  const startX = bowRect.left + bowRect.width / 2 - 55;
  const startY = bowRect.top + bowRect.height / 2 - 12;
  const endX = window.innerWidth / 2 - 55;
  const endY = window.innerHeight * 0.44 - 12;

  const angleDeg = (Math.atan2(endY - startY, endX - startX) * 180) / Math.PI;

  setBowPull(0);
  nockedArrow.style.opacity = '0';

  flyingArrow.style.transition = 'none';
  flyingArrow.style.transform = `translate(${startX}px, ${startY}px) rotate(${angleDeg}deg)`;
  flyingArrow.classList.add('is-flying');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      flyingArrow.style.transition = 'transform 0.48s cubic-bezier(0.2, 0.85, 0.3, 1)';
      flyingArrow.style.transform = `translate(${endX}px, ${endY}px) rotate(${angleDeg}deg)`;
    });
  });

  setTimeout(() => {
    flyingArrow.classList.remove('is-flying');
    flyingArrow.style.opacity = '0';
    scene6Active = true;
    scene6StartTime = performance.now();

    if (s7Overlay) {
      setTimeout(() => {
        s7Overlay.classList.add('is-visible');
      }, 1250);
    }

    setTimeout(() => {
      if (s7Overlay) s7Overlay.classList.remove('is-visible');
      if (s8BgWipe) s8BgWipe.classList.add('is-active');
      scene8Active = true;
      scene8StartTime = performance.now();

      if (s8Overlay) {
        s8Overlay.classList.add('is-active');
        setTimeout(() => s8Top && s8Top.classList.add('show'), 450);
        setTimeout(() => s8Title && s8Title.classList.add('show'), 900);
        setTimeout(() => s8Arc && s8Arc.classList.add('show'), 1250);
        setTimeout(() => s8Bottom && s8Bottom.classList.add('show'), 1550);
      }

      setTimeout(() => {
        if (s8Overlay) s8Overlay.classList.remove('is-active');
        if (s8BgWipe) s8BgWipe.classList.remove('is-active');
        if (s9TreeLayer) s9TreeLayer.classList.add('is-visible');

        scene9Stage = 1;
        scene9StartTime = performance.now();

        setTimeout(() => {
          scene9Stage = 2;
          scene9StartTime = performance.now();

          setTimeout(() => {
            if (s9Content) s9Content.classList.add('is-visible');
          }, 1650);
        }, 1900);
      }, 4200);
    }, 4600);
  }, 490);
}

if (tapToShootBtn) {
  tapToShootBtn.addEventListener('click', () => {
    if (arrowShot) return;
    setBowPull(22);
    setTimeout(fireArrow, 220);
  });
}

if (bowRig) {
  const onPointerDown = (e) => {
    if (arrowShot) return;
    isPulling = true;
    const pt = e.touches ? e.touches[0] : e;
    pullStartX = pt.clientX;
    pullStartY = pt.clientY;
  };

  const onPointerMove = (e) => {
    if (!isPulling || arrowShot) return;
    const pt = e.touches ? e.touches[0] : e;
    setBowPull(Math.hypot(pt.clientX - pullStartX, pt.clientY - pullStartY) * 0.45);
  };

  const onPointerUp = () => {
    if (!isPulling || arrowShot) return;
    isPulling = false;
    if (pullAmount > 8) {
      fireArrow();
    } else {
      setBowPull(20);
      setTimeout(fireArrow, 180);
    }
  };

  bowRig.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
  bowRig.addEventListener('touchstart', onPointerDown, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });
  window.addEventListener('touchend', onPointerUp);
}

/* ================= SCENE 10 -> WELCOME -> ROOM 1 (GALLERY) ================= */
const scene10 = document.getElementById('scene-10');
const museumDoorBtn = document.getElementById('museumDoorBtn');
const knockDots = document.querySelectorAll('#knockDots .knock-dot');
const s10Hint = document.getElementById('s10Hint');

const sceneWelcome = document.getElementById('scene-welcome');
const sceneGallery = document.getElementById('scene-gallery');

const exhibitImg = document.getElementById('exhibitImg');
const scratchCanvas = document.getElementById('scratchCanvas');
const sCtx = scratchCanvas ? scratchCanvas.getContext('2d') : null;
const puzzleGrid = document.getElementById('puzzleGrid');
const pinLockBox = document.getElementById('pinLockBox');
const pinDots = document.querySelectorAll('#pinDots .pin-dot');
const pinKeypad = document.getElementById('pinKeypad');
const pinHint = document.getElementById('pinHint');
const patternLockBox = document.getElementById('patternLockBox');
const patternPad = document.getElementById('patternPad');
const patternSvg = document.getElementById('patternSvg');
const patternRefSvg = document.getElementById('patternRefSvg');
const patternNodes = document.querySelectorAll('#patternGrid .pattern-node');
const patternHint = document.getElementById('patternHint');
const gallerySub = document.querySelector('.gallery-sub');
const plaqueTitle = document.getElementById('plaqueTitle');
const plaqueMeta = document.getElementById('plaqueMeta');
const exhibitCounter = document.getElementById('exhibitCounter');
const prevExhibitBtn = document.getElementById('prevExhibitBtn');
const nextExhibitBtn = document.getElementById('nextExhibitBtn');
const keepWalkingBtn = document.getElementById('keepWalkingBtn');

// Replace these filenames with your own photos!
const EXHIBITS = [
  {
    src: 'photo1.jpeg',
    type: 'scratch',
    title: 'Our First Memory',
    subtitle: 'Each one is covered. Rub your finger across to see it.',
    meta: 'EXHIBIT 1 · FROM THE VAISHNAVI COLLECTION'
  },
  {
    src: 'photo2.jpeg',
    type: 'puzzle',
    title: 'My favourite one',
    subtitle: 'Tap two pieces to swap them and solve the photo.',
    meta: 'EXHIBIT 2 · FROM THE VAISHNAVI COLLECTION'
  },
  {
    src: 'photo3.jpeg',
    type: 'pin',
    pin: '160826',
    title: 'Unlocked Memory',
    subtitle: 'Enter the 6-digit PIN to unlock this photo.',
    meta: 'EXHIBIT 3 · FROM THE VAISHNAVI COLLECTION'
  },
  {
    src: 'photo4.jpeg',
    type: 'pattern',
    pattern: [8, 5, 1, 9, 6, 2, 4, 7, 3],
    title: 'Our Final Secret',
    subtitle: 'Copy the pattern to unlock this photo.',
    meta: 'EXHIBIT 4 · FROM THE VAISHNAVI COLLECTION'
  }
];

let currentExhibit = 0;
let isScratching = false;
let lastScratchPoint = null;
let scratchRevealed = false;
let scratchCheckCounter = 0;
let puzzleOrder = [];
let selectedTileIdx = null;
let pinEntry = '';
let pinWrongCount = 0;
let patternSequence = [];
let isDrawingPattern = false;
let patternWrongCount = 0;
let knockCount = 0;
const REQUIRED_KNOCKS = 3;
const unlockedExhibits = new Set();

function updateGalleryControls() {
  const isCurrentUnlocked = unlockedExhibits.has(currentExhibit);
  const isLastExhibit = currentExhibit === EXHIBITS.length - 1;
  const allUnlocked = unlockedExhibits.size === EXHIBITS.length;

  // Hide Back button always
  if (prevExhibitBtn) prevExhibitBtn.style.display = 'none';

  // Show Next button only when current photo is unlocked AND it's not the 4th photo
  if (nextExhibitBtn) {
    const showNext = isCurrentUnlocked && !isLastExhibit;
    nextExhibitBtn.classList.toggle('is-hidden', !showNext);
  }

  // Unlock "Keep walking →" only when all 4 photos have been opened
  if (keepWalkingBtn) {
    keepWalkingBtn.disabled = !allUnlocked;
    keepWalkingBtn.classList.toggle('is-locked', !allUnlocked);
  }
}

function markExhibitUnlocked(index) {
  unlockedExhibits.add(index);
  updateGalleryControls();
}

/* --- Exhibit 1: Gold Foil Scratch-Off --- */
function drawGoldFoil() {
  if (!scratchCanvas || !sCtx) return;
  const size = scratchCanvas.parentElement.clientWidth || 300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  scratchCanvas.width = size * dpr;
  scratchCanvas.height = size * dpr;
  scratchCanvas.style.width = `${size}px`;
  scratchCanvas.style.height = `${size}px`;
  scratchCanvas.style.transition = 'none';
  scratchCanvas.style.opacity = '1';
  scratchCanvas.style.pointerEvents = 'auto';
  scratchRevealed = false;
  lastScratchPoint = null;
  scratchCheckCounter = 0;

  sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  sCtx.globalCompositeOperation = 'source-over';

  const grad = sCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#dfc287');
  grad.addColorStop(0.5, '#cbb077');
  grad.addColorStop(1, '#bfa062');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 600; i++) {
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(120,90,40,0.06)';
    sCtx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  sCtx.fillStyle = 'rgba(78, 56, 28, 0.88)';
  sCtx.textAlign = 'center';
  sCtx.font = '600 18px Fredoka, Outfit, sans-serif';
  sCtx.fillText('Scratch to see it', size / 2, size / 2 - 4);
  sCtx.font = '500 10px Outfit, sans-serif';
  sCtx.fillStyle = 'rgba(92, 68, 36, 0.72)';
  sCtx.fillText('DRAG YOUR FINGER ACROSS', size / 2, size / 2 + 16);
}

function checkScratchPercent() {
  if (scratchRevealed || !scratchCanvas || !sCtx) return;
  const w = scratchCanvas.width;
  const h = scratchCanvas.height;
  const pixels = sCtx.getImageData(0, 0, w, h).data;

  let cleared = 0;
  let total = 0;
  for (let i = 3; i < pixels.length; i += 64) {
    total++;
    if (pixels[i] === 0) cleared++;
  }

  if (cleared / total >= 0.5) {
    scratchRevealed = true;
    isScratching = false;
    scratchCanvas.style.transition = 'opacity 0.6s ease';
    scratchCanvas.style.opacity = '0';
    scratchCanvas.style.pointerEvents = 'none';
    markExhibitUnlocked(currentExhibit);
  }
}

function scratchAt(clientX, clientY) {
  if (!scratchCanvas || !sCtx || scratchRevealed) return;
  const rect = scratchCanvas.getBoundingClientRect();
  const x = clientX - rect.left;
  const y = clientY - rect.top;

  sCtx.globalCompositeOperation = 'destination-out';
  sCtx.lineCap = 'round';
  sCtx.lineJoin = 'round';
  sCtx.lineWidth = 52;

  sCtx.beginPath();
  if (lastScratchPoint) {
    sCtx.moveTo(lastScratchPoint.x, lastScratchPoint.y);
    sCtx.lineTo(x, y);
  } else {
    sCtx.moveTo(x, y);
    sCtx.lineTo(x + 0.1, y);
  }
  sCtx.stroke();

  lastScratchPoint = { x, y };

  scratchCheckCounter++;
  if (scratchCheckCounter % 6 === 0) {
    checkScratchPercent();
  }
}

if (scratchCanvas) {
  scratchCanvas.addEventListener('mousedown', (e) => {
    if (scratchRevealed) return;
    isScratching = true;
    lastScratchPoint = null;
    scratchAt(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (isScratching) scratchAt(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (isScratching) {
      isScratching = false;
      lastScratchPoint = null;
      checkScratchPercent();
    }
  });

  scratchCanvas.addEventListener('touchstart', (e) => {
    if (scratchRevealed) return;
    isScratching = true;
    lastScratchPoint = null;
    const t = e.touches[0];
    scratchAt(t.clientX, t.clientY);
  }, { passive: true });
  scratchCanvas.addEventListener('touchmove', (e) => {
    if (!isScratching) return;
    const t = e.touches[0];
    scratchAt(t.clientX, t.clientY);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (isScratching) {
      isScratching = false;
      lastScratchPoint = null;
      checkScratchPercent();
    }
  });
}

/* --- Exhibit 2: 3x3 Swap Puzzle --- */
function buildPuzzle(imgSrc) {
  if (!puzzleGrid) return;
  puzzleGrid.innerHTML = '';
  puzzleGrid.classList.remove('is-solved');
  selectedTileIdx = null;

  puzzleOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  do {
    for (let i = puzzleOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [puzzleOrder[i], puzzleOrder[j]] = [puzzleOrder[j], puzzleOrder[i]];
    }
  } while (puzzleOrder.every((val, idx) => val === idx));

  renderPuzzleTiles(imgSrc);
}

function renderPuzzleTiles(imgSrc) {
  puzzleGrid.innerHTML = '';
  puzzleOrder.forEach((pieceId, slotIdx) => {
    const col = pieceId % 3;
    const row = Math.floor(pieceId / 3);

    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'puzzle-tile';
    if (selectedTileIdx === slotIdx) tile.classList.add('selected');

    tile.style.backgroundImage = `url('${imgSrc}')`;
    tile.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
    tile.setAttribute('aria-label', `Puzzle piece ${slotIdx + 1}`);

    tile.addEventListener('click', () => onTileClick(slotIdx, imgSrc));
    puzzleGrid.appendChild(tile);
  });
}

function onTileClick(slotIdx, imgSrc) {
  if (puzzleGrid.classList.contains('is-solved')) return;

  if (selectedTileIdx === null) {
    selectedTileIdx = slotIdx;
    renderPuzzleTiles(imgSrc);
    return;
  }

  if (selectedTileIdx === slotIdx) {
    selectedTileIdx = null;
    renderPuzzleTiles(imgSrc);
    return;
  }

  [puzzleOrder[selectedTileIdx], puzzleOrder[slotIdx]] = [
    puzzleOrder[slotIdx],
    puzzleOrder[selectedTileIdx]
  ];
  selectedTileIdx = null;
  renderPuzzleTiles(imgSrc);

  const isSolved = puzzleOrder.every((val, idx) => val === idx);
  if (isSolved) {
    puzzleGrid.classList.add('is-solved');
    if (gallerySub) gallerySub.textContent = 'You put it together! My favourite one.';
    markExhibitUnlocked(currentExhibit);
  }
}

/* --- Exhibit 3: 6-Digit PIN Lock --- */
function updatePinDots() {
  pinDots.forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < pinEntry.length);
  });
}

function resetPinLock() {
  pinEntry = '';
  pinWrongCount = 0;
  updatePinDots();
  if (pinLockBox) {
    pinLockBox.classList.remove('is-unlocked', 'is-wrong');
  }
  if (pinHint) {
    pinHint.textContent = 'Hint: Our memorable day';
    pinHint.style.color = '#7c4d57';
  }
}

if (pinKeypad) {
  pinKeypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.pin-key');
    if (!btn || !pinLockBox || pinLockBox.classList.contains('is-unlocked')) return;

    const item = EXHIBITS[currentExhibit];
    if (!item || item.type !== 'pin') return;

    const key = btn.dataset.key;
    if (key === 'clear') {
      pinEntry = '';
    } else if (key === 'back') {
      pinEntry = pinEntry.slice(0, -1);
    } else if (pinEntry.length < 6) {
      pinEntry += key;
    }

    updatePinDots();

    if (pinEntry.length === 6) {
      if (pinEntry === item.pin) {
        pinLockBox.classList.add('is-unlocked');
        if (gallerySub) gallerySub.textContent = 'Unlocked! You remembered.';
        markExhibitUnlocked(currentExhibit);
      } else {
        pinWrongCount += 1;
        pinLockBox.classList.remove('is-wrong');
        void pinLockBox.offsetWidth;
        pinLockBox.classList.add('is-wrong');
        if (pinHint) {
          pinHint.textContent = 'Hint 2: Our wedding day';
          pinHint.style.color = '#c9343b';
        }
        setTimeout(() => {
          pinEntry = '';
          updatePinDots();
        }, 420);
      }
    }
  });
}

/* --- Exhibit 4: Side-by-Side 3x3 Pattern Lock --- */
function getNodeCenter(num) {
  const idx = num - 1;
  const col = idx % 3;
  const row = Math.floor(idx / 3);
  return { x: col * 70 + 35, y: row * 70 + 35 };
}

function drawReferencePattern(target) {
  if (!patternRefSvg || !target) return;
  let d = '';
  target.forEach((num, i) => {
    const pt = getNodeCenter(num);
    d += i === 0 ? `M ${pt.x} ${pt.y}` : ` L ${pt.x} ${pt.y}`;
  });
  patternRefSvg.innerHTML = `<path d="${d}" fill="none" stroke="#b86a7e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.75" />`;
}

function drawPatternLines(pointerPos = null, color = '#d93f70') {
  if (!patternSvg) return;
  let d = '';
  patternSequence.forEach((num, i) => {
    const pt = getNodeCenter(num);
    d += i === 0 ? `M ${pt.x} ${pt.y}` : ` L ${pt.x} ${pt.y}`;
  });
  if (pointerPos && patternSequence.length > 0) {
    d += ` L ${pointerPos.x} ${pointerPos.y}`;
  }
  patternSvg.innerHTML = d
    ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />`
    : '';
}

function resetPatternLock(keepWrongCount = false) {
  patternSequence = [];
  isDrawingPattern = false;
  patternNodes.forEach((n) => n.classList.remove('active'));
  drawPatternLines();
  drawReferencePattern(EXHIBITS[currentExhibit]?.pattern);

  if (!keepWrongCount) {
    patternWrongCount = 0;
    if (patternLockBox) patternLockBox.classList.remove('show-numbers');
    if (patternHint) {
      patternHint.textContent = 'Connect all 9 dots to match the left';
      patternHint.style.color = '#7c4d57';
    }
  }
  if (patternLockBox) {
    patternLockBox.classList.remove('is-unlocked', 'is-wrong');
  }
}

function hitTestPatternNode(clientX, clientY) {
  if (!patternPad) return null;
  const rect = patternPad.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * 210;
  const y = ((clientY - rect.top) / rect.height) * 210;

  for (let num = 1; num <= 9; num++) {
    const c = getNodeCenter(num);
    if (Math.hypot(x - c.x, y - c.y) <= 28) {
      return { num, x, y };
    }
  }
  return { num: null, x, y };
}

function handlePatternPoint(clientX, clientY) {
  if (!patternLockBox || patternLockBox.classList.contains('is-unlocked')) return;
  const hit = hitTestPatternNode(clientX, clientY);
  if (!hit) return;

  if (hit.num && !patternSequence.includes(hit.num)) {
    patternSequence.push(hit.num);
    const nodeEl = patternPad.querySelector(`.pattern-node[data-num="${hit.num}"]`);
    if (nodeEl) nodeEl.classList.add('active');
  }

  drawPatternLines({ x: hit.x, y: hit.y });
}

function finishPattern() {
  if (!isDrawingPattern) return;
  isDrawingPattern = false;

  const item = EXHIBITS[currentExhibit];
  if (!item || item.type !== 'pattern' || patternSequence.length === 0) {
    drawPatternLines();
    return;
  }

  const target = item.pattern;
  const isMatch =
    patternSequence.length === target.length &&
    patternSequence.every((val, i) => val === target[i]);

  if (isMatch) {
    drawPatternLines(null, '#4aa37d');
    if (patternLockBox) patternLockBox.classList.add('is-unlocked');
    if (gallerySub) gallerySub.textContent = 'Unlocked! You nailed the pattern.';
    markExhibitUnlocked(currentExhibit);
  } else {
    patternWrongCount += 1;
    drawPatternLines(null, '#c9343b');
    if (patternLockBox) {
      patternLockBox.classList.remove('is-wrong');
      void patternLockBox.offsetWidth;
      patternLockBox.classList.add('is-wrong');
    }

    // Show numbered dots and hint immediately after 1 wrong try
    if (patternWrongCount >= 1) {
      if (patternLockBox) patternLockBox.classList.add('show-numbers');
      if (patternHint) {
        patternHint.textContent = `Hint: ${target.join(' → ')}`;
        patternHint.style.color = '#8e1b33';
      }
    }

    setTimeout(() => resetPatternLock(true), 550);
  }
}

if (patternPad) {
  patternPad.addEventListener('mousedown', (e) => {
    if (!patternLockBox.classList.contains('is-active') || patternLockBox.classList.contains('is-unlocked')) return;
    isDrawingPattern = true;
    patternSequence = [];
    patternNodes.forEach((n) => n.classList.remove('active'));
    handlePatternPoint(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (isDrawingPattern) handlePatternPoint(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', finishPattern);

  patternPad.addEventListener('touchstart', (e) => {
    if (!patternLockBox.classList.contains('is-active') || patternLockBox.classList.contains('is-unlocked')) return;
    isDrawingPattern = true;
    patternSequence = [];
    patternNodes.forEach((n) => n.classList.remove('active'));
    const t = e.touches[0];
    handlePatternPoint(t.clientX, t.clientY);
  }, { passive: true });
  patternPad.addEventListener('touchmove', (e) => {
    if (!isDrawingPattern) return;
    const t = e.touches[0];
    handlePatternPoint(t.clientX, t.clientY);
  }, { passive: true });
  window.addEventListener('touchend', finishPattern);
}

/* --- Exhibit Loader --- */
function loadExhibit(index) {
  currentExhibit = (index + EXHIBITS.length) % EXHIBITS.length;
  const item = EXHIBITS[currentExhibit];

  if (exhibitImg) {
    exhibitImg.src = item.src;
    exhibitImg.classList.toggle('fit-full', item.type === 'pattern');
  }
  if (plaqueTitle) plaqueTitle.textContent = item.title;
  if (plaqueMeta) plaqueMeta.textContent = item.meta;
  if (gallerySub) gallerySub.textContent = item.subtitle;
  if (exhibitCounter) exhibitCounter.textContent = `${currentExhibit + 1} / ${EXHIBITS.length}`;

  if (scratchCanvas) scratchCanvas.style.display = 'none';
  if (puzzleGrid) puzzleGrid.classList.remove('is-active');
  if (pinLockBox) pinLockBox.classList.remove('is-active');
  if (patternLockBox) patternLockBox.classList.remove('is-active');

  if (item.type === 'puzzle') {
    if (puzzleGrid) {
      puzzleGrid.classList.add('is-active');
      buildPuzzle(item.src);
    }
  } else if (item.type === 'pin') {
    if (pinLockBox) {
      pinLockBox.classList.add('is-active');
      resetPinLock();
    }
  } else if (item.type === 'pattern') {
    if (patternLockBox) {
      patternLockBox.classList.add('is-active');
      resetPatternLock(false);
    }
  } else {
    if (scratchCanvas) scratchCanvas.style.display = 'block';
    drawGoldFoil();
  }

  updateGalleryControls();
}

if (prevExhibitBtn) prevExhibitBtn.addEventListener('click', () => loadExhibit(currentExhibit - 1));
if (nextExhibitBtn) nextExhibitBtn.addEventListener('click', () => loadExhibit(currentExhibit + 1));

if (s9ContinueBtn) {
  s9ContinueBtn.addEventListener('click', () => {
    if (scene10) scene10.classList.add('is-active');
  });
}

if (museumDoorBtn) {
  museumDoorBtn.addEventListener('click', () => {
    if (knockCount >= REQUIRED_KNOCKS) return;

    knockCount += 1;
    museumDoorBtn.classList.remove('is-knocking');
    void museumDoorBtn.offsetWidth;
    museumDoorBtn.classList.add('is-knocking');

    if (knockDots[knockCount - 1]) {
      knockDots[knockCount - 1].classList.add('filled');
    }

    if (knockCount === 1) {
      if (s10Hint) s10Hint.textContent = 'Two more knocks...';
    } else if (knockCount === 2) {
      if (s10Hint) s10Hint.textContent = 'One last knock...';
    } else {
      if (s10Hint) s10Hint.textContent = 'Opening the museum...';

      setTimeout(() => {
        if (sceneWelcome) sceneWelcome.classList.add('is-active');

        setTimeout(() => {
          if (sceneGallery) {
            sceneGallery.classList.add('is-active');
            loadExhibit(0);
          }
        }, 2600);
      }, 450);
    }
  });
}

/* ================= SCENE 12: HAPPY NEW YEAR & FIREWORKS ================= */
const sceneNewYear = document.getElementById('scene-newyear');
const fireworksCanvas = document.getElementById('fireworksCanvas');
const fwCtx = fireworksCanvas ? fireworksCanvas.getContext('2d') : null;
const replayFireworksBtn = document.getElementById('replayFireworksBtn');

let fwRockets = [];
let fwParticles = [];
let fwRunning = false;
let fwLaunchTimer = null;

const FW_COLORS = [
  '#ffd166',
  '#ff6b9d',
  '#ff9f1c',
  '#c77dff',
  '#4cc9f0',
  '#ffe5ec',
  '#80ffdb'
];

function resizeFireworksCanvas() {
  if (!fireworksCanvas || !fwCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fireworksCanvas.width = window.innerWidth * dpr;
  fireworksCanvas.height = window.innerHeight * dpr;
  fireworksCanvas.style.width = `${window.innerWidth}px`;
  fireworksCanvas.style.height = `${window.innerHeight}px`;
  fwCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function launchCracker(targetX) {
  const x = typeof targetX === 'number'
    ? targetX
    : window.innerWidth * (0.12 + Math.random() * 0.76);
  const startY = window.innerHeight + 10;
  const targetY = window.innerHeight * (0.14 + Math.random() * 0.36);

  fwRockets.push({
    x,
    y: startY,
    targetY,
    vy: -(7.5 + Math.random() * 4.5),
    color: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)]
  });
}

function explodeCracker(x, y, baseColor) {
  const count = 48 + Math.floor(Math.random() * 34);
  const secondColor = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = 1.6 + Math.random() * 4.8;
    fwParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.014,
      size: 2 + Math.random() * 2.2,
      color: i % 3 === 0 ? secondColor : baseColor
    });
  }
}

function animateFireworks() {
  if (!fwRunning || !fwCtx) return;

  const w = window.innerWidth;
  const h = window.innerHeight;

  // Soft dark trail for glowing cracker streaks
  fwCtx.fillStyle = 'rgba(14, 6, 22, 0.22)';
  fwCtx.fillRect(0, 0, w, h);

  // Update rockets
  for (let i = fwRockets.length - 1; i >= 0; i--) {
    const r = fwRockets[i];
    r.y += r.vy;

    fwCtx.beginPath();
    fwCtx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
    fwCtx.fillStyle = r.color;
    fwCtx.fill();

    if (r.y <= r.targetY) {
      explodeCracker(r.x, r.y, r.color);
      fwRockets.splice(i, 1);
    }
  }

  // Update burst sparks
  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const p = fwParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045; // gravity
    p.vx *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      fwParticles.splice(i, 1);
      continue;
    }

    fwCtx.save();
    fwCtx.globalAlpha = p.alpha;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fwCtx.fillStyle = p.color;
    fwCtx.fill();
    fwCtx.restore();
  }

  requestAnimationFrame(animateFireworks);
}

function startNewYearFinale() {
  if (!sceneNewYear) return;
  sceneNewYear.classList.add('is-active');
  resizeFireworksCanvas();

  if (!fwRunning) {
    fwRunning = true;
    animateFireworks();
  }

  // Instant opening volley of crackers
  for (let i = 0; i < 4; i++) {
    setTimeout(() => launchCracker(), i * 220);
  }

  // Keep firing crackers automatically
  if (!fwLaunchTimer) {
    fwLaunchTimer = setInterval(() => {
      if (fwRunning) launchCracker();
    }, 850);
  }
}

if (keepWalkingBtn) {
  keepWalkingBtn.addEventListener('click', () => {
    if (keepWalkingBtn.disabled) return;
    startNewYearFinale();
  });
}

if (replayFireworksBtn) {
  replayFireworksBtn.addEventListener('click', () => {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => launchCracker(), i * 160);
    }
  });
}

/* ================= SCENE 0: ENTRY PIN GATE ================= */
const ENTRY_PIN = '030526'; // <-- Change this to the day you first met (e.g. '140225')!

const sceneGate = document.getElementById('scene-gate');
const gateCard = document.getElementById('gateCard');
const gateDotsWrap = document.getElementById('gateDots');
const gateKeypad = document.getElementById('gateKeypad');
const gateHint = document.getElementById('gateHint');

let gateEntry = '';

function buildGateDots() {
  if (!gateDotsWrap) return;
  gateDotsWrap.innerHTML = '';
  for (let i = 0; i < ENTRY_PIN.length; i++) {
    const dot = document.createElement('span');
    dot.className = 'gate-dot';
    gateDotsWrap.appendChild(dot);
  }
}

function updateGateDots() {
  if (!gateDotsWrap) return;
  gateDotsWrap.querySelectorAll('.gate-dot').forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < gateEntry.length);
  });
}

buildGateDots();

if (gateKeypad) {
  gateKeypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.gate-key');
    if (!btn || !sceneGate || sceneGate.classList.contains('is-unlocked')) return;

    const key = btn.dataset.key;
    if (key === 'clear') {
      gateEntry = '';
    } else if (key === 'back') {
      gateEntry = gateEntry.slice(0, -1);
    } else if (gateEntry.length < ENTRY_PIN.length) {
      gateEntry += key;
    }

    updateGateDots();

    if (gateEntry.length === ENTRY_PIN.length) {
      if (gateEntry === ENTRY_PIN) {
        sceneGate.classList.add('is-unlocked');
        setTimeout(() => {
          initScene1();
        }, 350);
      } else {
        if (gateCard) {
          gateCard.classList.remove('is-wrong');
          void gateCard.offsetWidth;
          gateCard.classList.add('is-wrong');
        }
        if (gateHint) {
          gateHint.textContent = 'Wrong password — Hint: The day we first met';
          gateHint.style.color = '#c9343b';
        }
        setTimeout(() => {
          gateEntry = '';
          updateGateDots();
        }, 420);
      }
    }
  });
}