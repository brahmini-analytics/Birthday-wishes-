/* ==========================================================================
   Happy Birthday Web Application Script
   ========================================================================== */

// --- Global Audio System (Web Audio API Synthesizer) ---
class AudioSynth {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.melodyTimeout = null;
    this.tempo = 125; // BPM
    
    // Notes mapping to frequencies
    this.notes = {
      'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
      'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00
    };
    
    // Happy Birthday to You Melody
    // [Note name, beat duration]
    this.melody = [
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2]
    ];
    this.currentIndex = 0;
  }
  
  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.12, this.ctx.currentTime); // Subtle volume
    this.masterGain.connect(this.ctx.destination);
  }
  
  playPop() {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.12);
    
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }
  
  playPuff() {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    
    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    
    noise.start();
    noise.stop(this.ctx.currentTime + 0.12);
  }
  
  playFanfare() {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    
    const now = this.ctx.currentTime;
    const notesToPlay = [
      { freq: 261.63, delay: 0.0, dur: 0.3 },  // C4
      { freq: 329.63, delay: 0.1, dur: 0.3 },  // E4
      { freq: 392.00, delay: 0.2, dur: 0.3 },  // G4
      { freq: 523.25, delay: 0.3, dur: 0.5 },  // C5
      { freq: 392.00, delay: 0.45, dur: 0.3 }, // G4
      { freq: 523.25, delay: 0.6, dur: 1.0 }   // C5 (long hold)
    ];
    
    notesToPlay.forEach(n => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      
      gain.gain.setValueAtTime(0, now + n.delay);
      gain.gain.linearRampToValueAtTime(0.15, now + n.delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.delay + n.dur);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur);
    });
  }

  startMelody() {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    
    this.isPlaying = true;
    this.currentIndex = 0;
    this.playNextNote();
  }

  stopMelody() {
    this.isPlaying = false;
    clearTimeout(this.melodyTimeout);
  }

  playNextNote() {
    if (!this.isPlaying) return;
    
    const noteInfo = this.melody[this.currentIndex];
    const noteName = noteInfo[0];
    const beatDuration = noteInfo[1];
    const secondsPerBeat = 60 / this.tempo;
    const duration = beatDuration * secondsPerBeat;
    
    if (this.notes[noteName]) {
      this.playTone(this.notes[noteName], duration);
    }
    
    this.currentIndex = (this.currentIndex + 1) % this.melody.length;
    this.melodyTimeout = setTimeout(() => {
      this.playNextNote();
    }, duration * 1000);
  }
  
  playTone(frequency, duration) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // Cute vintage music box synthesis
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    
    // Envelope: quick attack, slow exponential decay
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration - 0.01);
    
    osc.connect(gain);
    gain.connect(this.masterGain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }
  
  toggleMute() {
    if (!this.masterGain) return true;
    const currentVolume = this.masterGain.gain.value;
    if (currentVolume > 0) {
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      return true; // now muted
    } else {
      this.masterGain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      return false; // now unmuted
    }
  }
}

const synth = new AudioSynth();

// --- Confetti Particle Engine ---
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrameId;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const confettiColors = {
  'theme-gold': ['#d4af37', '#f3e5ab', '#ffffff', '#aa7c11', '#e2c569'],
  'theme-pastel': ['#ec4899', '#a855f7', '#60a5fa', '#34d399', '#fef08a', '#f472b6'],
  'theme-neon': ['#00f2fe', '#4facfe', '#f43f5e', '#d946ef', '#10b981', '#fbbf24'],
  'theme-rose': ['#fb7185', '#fda4af', '#fff1f2', '#f43f5e', '#be123c', '#fda4af']
};

class ConfettiParticle {
  constructor(x, y, theme) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 8 + 6;
    
    // Choose theme colors
    const colors = confettiColors[theme] || confettiColors['theme-gold'];
    this.color = colors[Math.floor(Math.random() * colors.length)];
    
    // Speeds
    this.speedX = Math.random() * 6 - 3;
    this.speedY = Math.random() * -10 - 4; // Fly up initially
    this.gravity = 0.2;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 4 - 2;
    this.opacity = 1;
    this.decay = Math.random() * 0.005 + 0.005;
  }
  
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.speedY += this.gravity;
    this.rotation += this.rotationSpeed;
    this.opacity -= this.decay;
  }
  
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.rotation * Math.PI) / 180);
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.color;
    
    // Draw rotated rectangle
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    ctx.restore();
  }
}

function spawnConfettiExplosion(x, y, count, theme) {
  for (let i = 0; i < count; i++) {
    particles.push(new ConfettiParticle(x, y, theme));
  }
}

function updateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Update and draw particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    if (p.opacity <= 0 || p.y > canvas.height + 20) {
      particles.splice(i, 1);
    } else {
      p.draw();
    }
  }
  
  animationFrameId = requestAnimationFrame(updateConfetti);
}

// --- Ambient background floating particles ---
function setupAmbientParticles() {
  const container = document.getElementById('ambient-particles');
  container.innerHTML = ''; // reset
  const count = 35;
  
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'ambient-dot';
    
    const size = Math.random() * 5 + 2;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    
    dot.style.left = `${Math.random() * 100}vw`;
    dot.style.top = `${Math.random() * 100}vh`;
    
    // Randomize speed/delay
    const duration = Math.random() * 8 + 6;
    const delay = Math.random() * -10;
    dot.style.animationDuration = `${duration}s`;
    dot.style.animationDelay = `${delay}s`;
    
    container.appendChild(dot);
  }
}

// --- Floating Interactive Balloons Manager ---
let balloons = [];
let balloonInterval;
let currentTheme = 'theme-gold';

const balloonGradients = {
  'theme-gold': [
    'radial-gradient(circle at 30% 30%, #f3e5ab, #d4af37, #8a6f27)',
    'radial-gradient(circle at 30% 30%, #e2c569, #aa7c11, #573f08)'
  ],
  'theme-pastel': [
    'radial-gradient(circle at 30% 30%, #fbcfe8, #f472b6, #db2777)',
    'radial-gradient(circle at 30% 30%, #c084fc, #a855f7, #7e22ce)',
    'radial-gradient(circle at 30% 30%, #93c5fd, #60a5fa, #1d4ed8)',
    'radial-gradient(circle at 30% 30%, #a7f3d0, #34d399, #047857)'
  ],
  'theme-neon': [
    'radial-gradient(circle at 30% 30%, #80f9ff, #00f2fe, #0077b6)',
    'radial-gradient(circle at 30% 30%, #ffa3cc, #f43f5e, #be123c)',
    'radial-gradient(circle at 30% 30%, #e879f9, #d946ef, #a21caf)'
  ],
  'theme-rose': [
    'radial-gradient(circle at 30% 30%, #fda4af, #fb7185, #be123c)',
    'radial-gradient(circle at 30% 30%, #ffe4e6, #f43f5e, #9f1239)'
  ]
};

class Balloon {
  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'balloon';
    
    // Choose gradient
    const grads = balloonGradients[currentTheme] || balloonGradients['theme-gold'];
    const grad = grads[Math.floor(Math.random() * grads.length)];
    this.el.style.background = grad;
    
    // Set custom color for knot helper
    const dummy = document.createElement('div');
    dummy.style.backgroundImage = grad;
    // Base approximate solid color based on gradient choices:
    const solidColors = {
      'theme-gold': '#d4af37',
      'theme-pastel': '#f472b6',
      'theme-neon': '#00f2fe',
      'theme-rose': '#fb7185'
    };
    this.el.style.color = solidColors[currentTheme] || '#d4af37';
    
    // Set up balloon string
    const stringEl = document.createElement('div');
    stringEl.className = 'balloon-string';
    this.el.appendChild(stringEl);
    
    // Position
    this.x = Math.random() * (window.innerWidth - 100) + 10;
    this.y = window.innerHeight + 100;
    
    this.speed = Math.random() * 1.5 + 1.2;
    this.swaySpeed = Math.random() * 0.02 + 0.01;
    this.swayWidth = Math.random() * 30 + 15;
    this.angle = Math.random() * 100;
    
    this.updateElement();
    
    // Pop Event
    this.el.addEventListener('click', (e) => {
      this.pop(e.clientX, e.clientY);
    });
    
    document.getElementById('celebration-screen').appendChild(this.el);
  }
  
  update() {
    this.y -= this.speed;
    this.angle += this.swaySpeed;
    const swayX = Math.sin(this.angle) * this.swayWidth;
    
    this.el.style.transform = `translate3d(${swayX}px, 0, 0) rotate(${Math.sin(this.angle) * 5}deg)`;
    this.el.style.left = `${this.x}px`;
    this.el.style.top = `${this.y}px`;
  }
  
  updateElement() {
    this.el.style.left = `${this.x}px`;
    this.el.style.top = `${this.y}px`;
  }
  
  pop(clickX, clickY) {
    synth.playPop();
    this.el.classList.add('popping');
    
    // Spawn custom colored bursts
    spawnConfettiExplosion(clickX, clickY, 25, currentTheme);
    
    setTimeout(() => {
      this.remove();
    }, 150);
  }
  
  remove() {
    if (this.el && this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
    const idx = balloons.indexOf(this);
    if (idx > -1) {
      balloons.splice(idx, 1);
    }
  }
}

function updateBalloons() {
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i];
    b.update();
    if (b.y < -150) {
      b.remove();
    }
  }
}

function startBalloonSpawning() {
  // Clear any old ones
  balloons.forEach(b => b.remove());
  balloons = [];
  
  clearInterval(balloonInterval);
  // Spawn one immediately, then every 2.5s
  balloons.push(new Balloon());
  balloonInterval = setInterval(() => {
    if (balloons.length < 18) {
      balloons.push(new Balloon());
    }
  }, 2500);
}

// --- App Control and DOM Handlers ---
document.addEventListener('DOMContentLoaded', () => {
  const setupForm = document.getElementById('setup-form');
  const setupScreen = document.getElementById('setup-screen');
  const celebrationScreen = document.getElementById('celebration-screen');
  const recipientNameInput = document.getElementById('recipient-name');
  const customMessageInput = document.getElementById('custom-message');
  const birthdayNameSpan = document.getElementById('birthday-name');
  const cardMessageText = document.getElementById('card-message-text');
  
  const btnBack = document.getElementById('btn-back');
  const btnAudio = document.getElementById('btn-audio');
  const iconAudioOn = document.getElementById('icon-audio-on');
  const iconAudioOff = document.getElementById('icon-audio-off');
  
  const birthdayCard = document.getElementById('birthday-card');
  const cakeContainer = document.getElementById('cake-container');
  const candles = document.querySelectorAll('.candle');
  const cakeInstruction = document.getElementById('cake-instruction');
  const birthdayTitle = document.getElementById('birthday-title');
  
  let candlesBlown = 0;
  let isCelebrationLoopActive = false;

  // Set default greeting logic
  recipientNameInput.addEventListener('input', () => {
    const name = recipientNameInput.value.trim() || 'Brahmini';
    customMessageInput.placeholder = `Wishing you a year filled with love, laughter, and endless joy! Happy Birthday, ${name}!`;
  });

  // Form Submit
  setupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Read input values
    const name = recipientNameInput.value.trim() || 'Brahmini';
    const message = customMessageInput.value.trim() || `Wishing you a year filled with love, laughter, and endless joy! Happy Birthday!`;
    const selectedTheme = document.querySelector('input[name="theme"]:checked').value;
    
    currentTheme = selectedTheme;
    
    // Update contents
    birthdayNameSpan.textContent = name;
    cardMessageText.textContent = message;
    
    // Update HTML classes
    document.body.className = selectedTheme;
    
    // Reset candle state
    candlesBlown = 0;
    candles.forEach(c => c.classList.remove('blown'));
    cakeInstruction.textContent = "Click the candles to blow them out!";
    birthdayTitle.classList.remove('pulse-glow');
    
    // Screen transition
    setupScreen.classList.remove('active');
    celebrationScreen.classList.add('active');
    
    // Audio initializations & triggers
    synth.init();
    synth.startMelody();
    iconAudioOn.classList.remove('hidden');
    iconAudioOff.classList.add('hidden');
    
    // Particles setup
    setupAmbientParticles();
    
    // Spawners & rendering loops
    startBalloonSpawning();
    if (!isCelebrationLoopActive) {
      isCelebrationLoopActive = true;
      runCelebrationLoop();
    }
  });

  // Balloon/confetti loop
  function runCelebrationLoop() {
    updateBalloons();
    // Continual soft confetti rain if candles are all blown out
    if (candlesBlown === candles.length && Math.random() < 0.1) {
      spawnConfettiExplosion(Math.random() * window.innerWidth, -10, 3, currentTheme);
    }
    requestAnimationFrame(runCelebrationLoop);
  }
  
  // Interactive 3D Card open
  birthdayCard.addEventListener('click', (e) => {
    birthdayCard.classList.toggle('open');
  });

  // Interactive Candle Blow Control
  candles.forEach(candle => {
    candle.addEventListener('click', (e) => {
      e.stopPropagation(); // Avoid triggering plate/cake general click handlers
      if (!candle.classList.contains('blown')) {
        synth.playPuff();
        candle.classList.add('blown');
        candlesBlown++;
        
        // Spawn minor puff of smoke particles
        const rect = candle.getBoundingClientRect();
        spawnConfettiExplosion(rect.left + rect.width / 2, rect.top, 8, currentTheme);
        
        if (candlesBlown === candles.length) {
          triggerGrandCelebration();
        }
      }
    });
  });
  
  // Back out to setup screen
  btnBack.addEventListener('click', () => {
    synth.stopMelody();
    clearInterval(balloonInterval);
    balloons.forEach(b => b.remove());
    balloons = [];
    
    celebrationScreen.classList.remove('active');
    setupScreen.classList.add('active');
  });
  
  // Toggle audio muting
  btnAudio.addEventListener('click', () => {
    const isMuted = synth.toggleMute();
    if (isMuted) {
      iconAudioOn.classList.add('hidden');
      iconAudioOff.classList.remove('hidden');
    } else {
      iconAudioOn.classList.remove('hidden');
      iconAudioOff.classList.add('hidden');
    }
  });

  // Grand Celebration: trigger massive fireworks & fanfare
  function triggerGrandCelebration() {
    cakeInstruction.textContent = "Make a wish! ✨";
    synth.playFanfare();
    
    // Make title pulsate beautifully
    birthdayTitle.classList.add('pulse-glow');
    
    // Massive volcanic confetti explosion from cake stage
    const cakeRect = cakeContainer.getBoundingClientRect();
    const blastX = cakeRect.left + cakeRect.width / 2;
    const blastY = cakeRect.top;
    
    spawnConfettiExplosion(blastX, blastY, 120, currentTheme);
    
    // Spawn multiple bursts all over the screen over 2.5 seconds
    let burstCount = 0;
    const interval = setInterval(() => {
      if (burstCount >= 8) {
        clearInterval(interval);
        return;
      }
      const randX = Math.random() * window.innerWidth;
      const randY = Math.random() * (window.innerHeight - 300) + 100;
      spawnConfettiExplosion(randX, randY, 40, currentTheme);
      
      // Fast rapid balloons
      balloons.push(new Balloon());
      
      burstCount++;
    }, 300);
  }
});

// Run particle updates
updateConfetti();
