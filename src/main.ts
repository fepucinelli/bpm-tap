import './style.css';
import { BPMCalculator } from './bpm';

// ─── DOM Refs ─────────────────────────────────────────────
const bpmNumberEl  = document.getElementById('bpm-number')!  as HTMLElement;
const tapBtnEl     = document.getElementById('tap-btn')!      as HTMLButtonElement;
const resetBtnEl   = document.getElementById('reset-btn')!   as HTMLButtonElement;
const pulseRingEl  = document.getElementById('pulse-ring')!  as HTMLElement;
const confidenceEl = document.getElementById('confidence-bar')! as HTMLElement;
const tapDotsEl    = document.getElementById('tap-dots')!    as HTMLElement;
const hintTextEl   = document.getElementById('hint-text')!   as HTMLElement;
const starsEl      = document.getElementById('stars')!        as HTMLElement;
const flashEl      = document.getElementById('screen-flash')! as HTMLElement;

const MAX_TAPS = 8;

// ─── Star Field ───────────────────────────────────────────
function buildStarField(count: number): void {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 1.8 + 0.4;
    const brightness = Math.random() * 0.5 + 0.2;
    star.style.cssText = [
      `left:${Math.random() * 100}%`,
      `top:${Math.random() * 100}%`,
      `width:${size}px`,
      `height:${size}px`,
      `--duration:${(Math.random() * 3 + 2).toFixed(1)}s`,
      `--delay:${(Math.random() * 4).toFixed(1)}s`,
      `--brightness:${brightness.toFixed(2)}`,
    ].join(';');
    frag.appendChild(star);
  }
  starsEl.appendChild(frag);
}

// ─── Tap Dots ─────────────────────────────────────────────
function buildTapDots(): void {
  tapDotsEl.innerHTML = '';
  for (let i = 0; i < MAX_TAPS; i++) {
    const dot = document.createElement('div');
    dot.className = 'tap-dot';
    dot.dataset['index'] = String(i);
    tapDotsEl.appendChild(dot);
  }
}

function updateTapDots(count: number): void {
  const dots = tapDotsEl.querySelectorAll<HTMLElement>('.tap-dot');
  dots.forEach((dot, i) => {
    const filled = i < count;
    const recent = i === count - 1;
    dot.classList.toggle('filled', filled);
    dot.classList.toggle('recent', filled && recent);
  });
}

// ─── BPM Display ─────────────────────────────────────────
function showBPM(bpm: number): void {
  bpmNumberEl.textContent = String(bpm);
  bpmNumberEl.classList.remove('dim');

  // Trigger flash animation
  bpmNumberEl.classList.remove('pulse-flash');
  void bpmNumberEl.offsetWidth; // reflow
  bpmNumberEl.classList.add('pulse-flash');
}

function showIdle(): void {
  bpmNumberEl.textContent = '—';
  bpmNumberEl.classList.add('dim');
  bpmNumberEl.classList.remove('pulse-flash');
}

// ─── Confidence Bar ───────────────────────────────────────
function updateConfidence(value: number): void {
  const pct = Math.round(value * 100);
  confidenceEl.style.width = `${pct}%`;
  confidenceEl.classList.toggle('full', value > 0.8);
}

// ─── Pulse Ring ───────────────────────────────────────────
function activatePulseRing(bpm: number): void {
  const intervalMs = (60_000 / bpm).toFixed(1);
  pulseRingEl.style.setProperty('--beat-interval', `${intervalMs}ms`);
  pulseRingEl.classList.add('active');
}

function deactivatePulseRing(): void {
  pulseRingEl.classList.remove('active');
}

// ─── Ripple ───────────────────────────────────────────────
function spawnRipple(btn: HTMLButtonElement): void {
  const ripple = document.createElement('div');
  ripple.className = 'ripple';
  const size = btn.offsetWidth * 0.6;
  ripple.style.cssText = [
    `width:${size}px`,
    `height:${size}px`,
    `left:${(btn.offsetWidth - size) / 2}px`,
    `top:${(btn.offsetHeight - size) / 2}px`,
  ].join(';');
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

// ─── Screen Flash ─────────────────────────────────────────
function triggerFlash(): void {
  flashEl.classList.remove('flash');
  void flashEl.offsetWidth;
  flashEl.classList.add('flash');
}

// ─── Hint Text ────────────────────────────────────────────
function setHint(text: string): void {
  hintTextEl.textContent = text;
}

// ─── Core Logic ──────────────────────────────────────────
const calculator = new BPMCalculator();

calculator.onReset = () => {
  showIdle();
  updateConfidence(0);
  updateTapDots(0);
  deactivatePulseRing();
  setHint('Tap or press Space');
};

function handleTap(): void {
  const { bpm, tapCount, confidence } = calculator.tap();

  spawnRipple(tapBtnEl);
  triggerFlash();
  updateTapDots(tapCount);

  // Pressing feedback
  tapBtnEl.classList.add('pressing');
  setTimeout(() => tapBtnEl.classList.remove('pressing'), 120);

  if (bpm !== null) {
    showBPM(bpm);
    updateConfidence(confidence);
    activatePulseRing(bpm);
    setHint(tapCount < 4 ? 'Keep tapping…' : 'Stops after 3s of silence');
  } else {
    setHint('Keep tapping…');
  }
}

function handleReset(): void {
  calculator.reset();
  showIdle();
  updateConfidence(0);
  updateTapDots(0);
  deactivatePulseRing();
  setHint('Tap or press Space');
}

// ─── Event Listeners ─────────────────────────────────────
tapBtnEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  handleTap();
});

resetBtnEl.addEventListener('click', handleReset);

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !e.repeat) {
    e.preventDefault();
    handleTap();
  }
  if (e.code === 'Escape' || e.code === 'KeyR') {
    handleReset();
  }
});

// ─── Init ────────────────────────────────────────────────
buildStarField(120);
buildTapDots();
showIdle();
setHint('Tap or press Space');
