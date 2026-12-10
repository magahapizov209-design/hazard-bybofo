const btnStart = document.getElementById('btnStart');
const btnHorn = document.getElementById('btnHorn');
const btnStop = document.getElementById('btnStop');
const volumeSlider = document.getElementById('volume');
const statusText = document.getElementById('statusText');
const ledPower = document.getElementById('ledPower');
const ledActive = document.getElementById('ledActive');
const modeButtons = document.querySelectorAll('.mode-btn');

let audioCtx = null;
let masterGain = null;
let isPlaying = false;
let currentMode = 'wail';
let currentOsc = null;
let animId = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = (volumeSlider.value || 70) / 100;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function stopSound() {
  if (animId) {
    cancelAnimationFrame(animId);
    animId = null;
  }
  if (currentOsc) {
    try {
      currentOsc.stop();
      currentOsc.disconnect();
    } catch (e) {}
    currentOsc = null;
  }
  isPlaying = false;
  btnStart.classList.remove('active');
  ledActive.classList.remove('active');
  statusText.textContent = 'STANDBY';
}

function playTone(freq, type = 'sawtooth') {
  initAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = 0.5;
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start();
  return osc;
}

function startWail() {
  stopSound();
  initAudio();
  isPlaying = true;
  btnStart.classList.add('active');
  ledActive.classList.add('active');
  statusText.textContent = 'WAIL';

  let freq = 500;
  let direction = 1;
  const min = 500, max = 1800, speed = 4.5;

  currentOsc = playTone(freq);

  function update() {
    if (!isPlaying) return;
    freq += speed * direction;
    if (freq >= max) direction = -1;
    if (freq <= min) direction = 1;
    currentOsc.frequency.value = freq;
    animId = requestAnimationFrame(update);
  }
  update();
}

function startYelp() {
  stopSound();
  initAudio();
  isPlaying = true;
  btnStart.classList.add('active');
  ledActive.classList.add('active');
  statusText.textContent = 'YELP';

  let freq = 500;
  let direction = 1;
  const min = 500, max = 1800, speed = 35;

  currentOsc = playTone(freq);

  function update() {
    if (!isPlaying) return;
    freq += speed * direction;
    if (freq >= max) direction = -1;
    if (freq <= min) direction = 1;
    currentOsc.frequency.value = freq;
    animId = requestAnimationFrame(update);
  }
  update();
}

function startHiLo() {
  stopSound();
  initAudio();
  isPlaying = true;
  btnStart.classList.add('active');
  ledActive.classList.add('active');
  statusText.textContent = 'HI-LO';

  let isHigh = false;
  currentOsc = playTone(670, 'square');

  function update() {
    if (!isPlaying) return;
    isHigh = !isHigh;
    currentOsc.frequency.value = isHigh ? 1100 : 670;
    setTimeout(() => { if (isPlaying) update(); }, 550);
  }
  update();
}

function startPulsar() {
  stopSound();
  initAudio();
  isPlaying = true;
  btnStart.classList.add('active');
  ledActive.classList.add('active');
  statusText.textContent = 'PULSAR';

  let freq = 500;
  let direction = 1;
  const min = 500, max = 1800, speed = 90;

  currentOsc = playTone(freq);

  function update() {
    if (!isPlaying) return;
    freq += speed * direction;
    if (freq >= max) direction = -1;
    if (freq <= min) direction = 1;
    currentOsc.frequency.value = freq;
    animId = requestAnimationFrame(update);
  }
  update();
}

function playAirHorn() {
  initAudio();
  const now = audioCtx.currentTime;
  const duration = 0.7;

  [400, 800, 1200].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.5 - i * 0.15, now + 0.02);
    gain.gain.linearRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  });
}

function startSiren() {
  switch (currentMode) {
    case 'wail': startWail(); break;
    case 'yelp': startYelp(); break;
    case 'hilo': startHiLo(); break;
    case 'pulsar': startPulsar(); break;
  }
}

// Events
modeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    modeButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
    if (isPlaying) startSiren();
  });
});

btnStart.addEventListener('click', () => {
  initAudio();
  if (isPlaying) stopSound();
  else startSiren();
});

btnHorn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  initAudio();
  playAirHorn();
}, { passive: false });

btnHorn.addEventListener('mousedown', () => {
  initAudio();
  playAirHorn();
});

btnStop.addEventListener('click', stopSound);

volumeSlider.addEventListener('input', () => {
  if (masterGain) masterGain.gain.value = volumeSlider.value / 100;
});

document.body.addEventListener('touchstart', () => {
  initAudio();
  ledPower.classList.add('on');
}, { once: true });

document.body.addEventListener('click', () => {
  initAudio();
  ledPower.classList.add('on');
}, { once: true });
