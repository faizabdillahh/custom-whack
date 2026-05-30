(function() {
  'use strict';

  const CONFIG = {
    roundDuration: 30,
    moleShowMin: 800,
    moleShowMax: 1500,
    spawnInterval: 1200,
    maxActiveMoles: 3,
    defaultTasks: [
      "Revisi Bab 2",
      "Balas Email",
      "Buat Slide",
      "Isi Form",
      "Bayar UKT",
      "Upload Tugas",
      "Baca Jurnal",
      "Rapat Zoom",
      "Print Proposal",
      "Konsultasi",
      "Revisi Abstrak",
      "Cek Plagiarisme",
      "Edit Video",
      "PR Kalkulus",
      "Logbook PKL"
    ]
  };

  let state = {
    score: 0,
    lives: 3,
    timeLeft: CONFIG.roundDuration,
    isRunning: false,
    isPaused: false,
    activeMoles: new Map(),
    spawnIntervalId: null,
    countdownId: null,
    tasks: [...CONFIG.defaultTasks],
    images: [],
    currentMode: 'text',
  };

  // DOM
  const holeGrid = document.getElementById('holeGrid');
  const scoreDisplay = document.getElementById('scoreDisplay');
  const timerDisplay = document.getElementById('timerDisplay');
  const livesDisplay = document.getElementById('livesDisplay');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const versionDisplay = document.getElementById('versionDisplay');

  const taskInput = document.getElementById('taskInput');
  const updateTasksBtn = document.getElementById('updateTasksBtn');
  const modeRadios = document.getElementsByName('mode');
  const textModeSettings = document.getElementById('textModeSettings');
  const imageModeSettings = document.getElementById('imageModeSettings');
  const imageUpload = document.getElementById('imageUpload');
  const imagePreview = document.getElementById('imagePreview');

  // Alert custom UI
  const settingsAlert = document.getElementById('settingsAlert');
  const gameOverAlert = document.getElementById('gameOverAlert');
  const finalScoreSpan = document.getElementById('finalScore');
  const finalMessageP = document.getElementById('finalMessage');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const closeAlertBtn = document.getElementById('closeAlertBtn');

  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const randomTask = () => state.tasks[Math.floor(Math.random() * state.tasks.length)];
  const randomImage = () => state.images[Math.floor(Math.random() * state.images.length)];

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function announceToScreenReader(message) {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'assertive');
    announcer.setAttribute('role', 'status');
    announcer.style.position = 'absolute';
    announcer.style.width = '1px';
    announcer.style.height = '1px';
    announcer.style.overflow = 'hidden';
    announcer.style.clip = 'rect(0 0 0 0)';
    announcer.textContent = message;
    document.body.appendChild(announcer);
    setTimeout(() => document.body.removeChild(announcer), 1000);
  }

  // Sound
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function playWhackSound() {
    if (prefersReducedMotion()) return;
    try {
      const ctx = getAudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } catch (e) {}
  }

  function playMissSound() {
    if (prefersReducedMotion()) return;
    try {
      const ctx = getAudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  // SVG nyawa (hati pixel style)
  const svgHeart = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="#DC2626" stroke="#FFFFFF" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>`;

  const svgHeartOff = `
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#555555" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter">
      <line x1="2" y1="2" x2="22" y2="22"></line>
      <path d="M16.5 3a5.5 5.5 0 0 1 5.5 5.5c0 2.3-1.5 4.05-3 5.5l-7 7-2-2"/>
      <path d="M8.5 3A5.5 5.5 0 0 0 5.17 6.83"/>
      <path d="M10.5 8.5a5.5 5.5 0 0 1 4-4"/>
    </svg>`;

  // Render holes
  function renderHoles() {
    holeGrid.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const hole = document.createElement('div');
      hole.className = 'hole';
      hole.setAttribute('data-hole-index', i);
      hole.setAttribute('aria-label', `Lubang ${i + 1}`);

      const holeBg = document.createElement('div');
      holeBg.className = 'hole-bg';
      hole.appendChild(holeBg);

      const moleContainer = document.createElement('div');
      moleContainer.className = 'mole-container';
      moleContainer.setAttribute('data-hole-index', i);
      hole.appendChild(moleContainer);

      const burst = document.createElement('div');
      burst.className = 'whack-burst';
      burst.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%">
        <circle cx="50" cy="50" r="45" fill="none" stroke="#F4B9B0" stroke-width="4" stroke-dasharray="8 4"/>
        <circle cx="50" cy="50" r="30" fill="none" stroke="#FFD700" stroke-width="2" opacity="0.8"/>
      </svg>`;
      hole.appendChild(burst);

      hole.addEventListener('click', (e) => handleHoleClick(e, i));
      hole.addEventListener('touchend', (e) => {
        e.preventDefault();
        handleHoleClick(e, i);
      });

      holeGrid.appendChild(hole);
    }
  }

  function getMoleContainer(holeIndex) {
    return document.querySelector(`.mole-container[data-hole-index="${holeIndex}"]`);
  }

  function showMole(holeIndex, content) {
    const container = getMoleContainer(holeIndex);
    if (!container) return;

    container.innerHTML = '';

    if (state.currentMode === 'image' && state.images.length > 0) {
      const img = document.createElement('img');
      img.src = content;
      img.className = 'mole-image';
      img.alt = 'Target gambar';
      img.draggable = false;
      container.appendChild(img);
    } else {
      const textEl = document.createElement('div');
      textEl.className = 'mole-task';
      textEl.textContent = content;
      container.appendChild(textEl);
    }

    const moleEl = container.firstChild;
    moleEl.classList.add('active');

    const hideTimeout = setTimeout(() => {
      hideMole(holeIndex, true); // timeout = miss
    }, randomInt(CONFIG.moleShowMin, CONFIG.moleShowMax));

    state.activeMoles.set(holeIndex, { element: moleEl, timeoutId: hideTimeout });
  }

  function hideMole(holeIndex, isMiss = false) {
    const moleData = state.activeMoles.get(holeIndex);
    if (!moleData) return;

    clearTimeout(moleData.timeoutId);
    moleData.element.classList.remove('active');

    if (isMiss && state.isRunning && !state.isPaused) {
      state.lives--;
      playMissSound();
      updateScoreboard();
      if (state.lives <= 0) {
        endRound();
      }
    }

    state.activeMoles.delete(holeIndex);
    setTimeout(() => {
      const container = getMoleContainer(holeIndex);
      if (container) container.innerHTML = '';
    }, 150);
  }

  function whackMole(holeIndex) {
    const moleData = state.activeMoles.get(holeIndex);
    if (!moleData) return false;

    clearTimeout(moleData.timeoutId);
    moleData.element.classList.remove('active');

    const hole = document.querySelector(`.hole[data-hole-index="${holeIndex}"]`);
    if (hole) {
      const burst = hole.querySelector('.whack-burst');
      if (burst) {
        burst.classList.add('show');
        setTimeout(() => burst.classList.remove('show'), 300);
      }
    }

    state.score += 10;
    playWhackSound();
    updateScoreboard();

    state.activeMoles.delete(holeIndex);
    setTimeout(() => {
      const container = getMoleContainer(holeIndex);
      if (container) container.innerHTML = '';
    }, 150);

    if (state.score % 50 === 0) {
      CONFIG.spawnInterval = Math.max(600, CONFIG.spawnInterval - 100);
      restartSpawning();
    }

    return true;
  }

  function handleHoleClick(event, holeIndex) {
    if (!state.isRunning || state.isPaused) return;
    event.preventDefault();
    event.stopPropagation();

    const hit = whackMole(holeIndex);
    if (!hit) {
      if (state.activeMoles.size > 0) {
        const oldestMoleKey = state.activeMoles.keys().next().value;
        hideMole(oldestMoleKey, true);
      }
    }
  }

  function spawnMole() {
    if (!state.isRunning || state.isPaused) return;
    if (state.activeMoles.size >= CONFIG.maxActiveMoles) return;

    const emptyHoles = [];
    for (let i = 0; i < 6; i++) {
      if (!state.activeMoles.has(i)) emptyHoles.push(i);
    }
    if (emptyHoles.length === 0) return;

    const holeIndex = emptyHoles[Math.floor(Math.random() * emptyHoles.length)];
    let content;
    if (state.currentMode === 'image' && state.images.length > 0) {
      content = randomImage();
    } else {
      content = randomTask();
    }
    showMole(holeIndex, content);
  }

  function startSpawning() {
    if (state.spawnIntervalId) clearInterval(state.spawnIntervalId);
    state.spawnIntervalId = setInterval(spawnMole, CONFIG.spawnInterval);
    spawnMole();
  }

  function restartSpawning() {
    if (state.spawnIntervalId) clearInterval(state.spawnIntervalId);
    startSpawning();
  }

  function updateScoreboard() {
    scoreDisplay.textContent = state.score;
    const mins = Math.floor(state.timeLeft / 60);
    const secs = state.timeLeft % 60;
    timerDisplay.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

    let livesHTML = '';
    for (let i = 0; i < state.lives; i++) {
      livesHTML += svgHeart;
    }
    for (let i = state.lives; i < 3; i++) {
      livesHTML += svgHeartOff;
    }
    livesDisplay.innerHTML = livesHTML;
  }

  // Alert kustomisasi (opsional, muncul saat update)
  function showSettingsAlert(text) {
    if (!settingsAlert) return;
    settingsAlert.textContent = text;
    settingsAlert.classList.add('show');
    setTimeout(() => {
      settingsAlert.classList.remove('show');
    }, 2000);
  }

  function startRound() {
    if (state.currentMode === 'text' && state.tasks.length === 0) {
      alert('Tambahkan setidaknya satu tugas teks terlebih dahulu.');
      return;
    }
    if (state.currentMode === 'image' && state.images.length === 0) {
      alert('Upload setidaknya satu gambar terlebih dahulu.');
      return;
    }

    state.score = 0;
    state.lives = 3;
    state.timeLeft = CONFIG.roundDuration;
    state.isRunning = true;
    state.isPaused = false;
    state.activeMoles.clear();
    CONFIG.spawnInterval = 1200;

    document.querySelectorAll('.mole-container').forEach(el => el.innerHTML = '');
    updateScoreboard();
    startSpawning();

    state.countdownId = setInterval(() => {
      if (!state.isPaused) {
        state.timeLeft--;
        updateScoreboard();
        if (state.timeLeft <= 0) {
          endRound();
        }
      }
    }, 1000);

    startBtn.disabled = true;
    pauseBtn.disabled = false;
    resetBtn.disabled = false;
    announceToScreenReader('Permainan dimulai!');
  }

  function pauseRound() {
    if (!state.isRunning) return;
    state.isPaused = !state.isPaused;
    pauseBtn.textContent = state.isPaused ? 'Lanjut' : 'Jeda';
    announceToScreenReader(state.isPaused ? 'Permainan dijeda.' : 'Permainan dilanjutkan.');
  }

  function endRound() {
    state.isRunning = false;
    state.isPaused = false;

    if (state.spawnIntervalId) clearInterval(state.spawnIntervalId);
    if (state.countdownId) clearInterval(state.countdownId);

    document.querySelectorAll('.mole-container').forEach(el => el.innerHTML = '');
    state.activeMoles.clear();

    const message = state.score >= 100 ? 'LUAR BIASA!' : state.score >= 50 ? 'BAGUS!' : 'COBA LAGI!';

    // Tampilkan alert game over
    finalScoreSpan.textContent = state.score;
    finalMessageP.textContent = message;
    gameOverAlert.hidden = false;
    // Trigger reflow agar transisi berjalan
    void gameOverAlert.offsetWidth;
    gameOverAlert.classList.add('show');

    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'Jeda';
    updateScoreboard();
    announceToScreenReader(`Permainan selesai. Skor: ${state.score}.`);
  }

  function hideGameOverAlert() {
    gameOverAlert.classList.remove('show');
    setTimeout(() => {
      gameOverAlert.hidden = true;
    }, 150);
  }

  function resetGame() {
    if (state.spawnIntervalId) clearInterval(state.spawnIntervalId);
    if (state.countdownId) clearInterval(state.countdownId);

    state.score = 0;
    state.lives = 3;
    state.timeLeft = CONFIG.roundDuration;
    state.isRunning = false;
    state.isPaused = false;
    state.activeMoles.clear();
    CONFIG.spawnInterval = 1200;

    document.querySelectorAll('.mole-container').forEach(el => el.innerHTML = '');
    updateScoreboard();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'Jeda';
    announceToScreenReader('Permainan di-reset.');
  }

  // Customization
  function updateTasks() {
    const raw = taskInput.value.trim();
    if (!raw) {
      state.tasks = [...CONFIG.defaultTasks];
      taskInput.value = CONFIG.defaultTasks.join('\n');
    } else {
      state.tasks = raw.split('\n').map(t => t.trim()).filter(t => t.length > 0);
    }
    taskInput.value = state.tasks.join('\n');
    showSettingsAlert('Daftar tugas diperbarui!');
  }

  function switchMode(mode) {
    state.currentMode = mode;
    if (mode === 'text') {
      textModeSettings.style.display = 'flex';
      imageModeSettings.style.display = 'none';
    } else {
      textModeSettings.style.display = 'none';
      imageModeSettings.style.display = 'flex';
    }
  }

  function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    state.images = [];
    imagePreview.innerHTML = '';

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target.result;
        state.images.push(dataUrl);
        const thumb = document.createElement('img');
        thumb.src = dataUrl;
        thumb.alt = 'Preview';
        imagePreview.appendChild(thumb);
      };
      reader.readAsDataURL(file);
    });

    showSettingsAlert(`${files.length} gambar berhasil diupload!`);
  }

  // Event listeners
  startBtn.addEventListener('click', startRound);
  pauseBtn.addEventListener('click', pauseRound);
  resetBtn.addEventListener('click', resetGame);

  updateTasksBtn.addEventListener('click', updateTasks);
  modeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) switchMode(e.target.value);
    });
  });
  imageUpload.addEventListener('change', handleImageUpload);

  // Alert game over
  playAgainBtn.addEventListener('click', () => {
    hideGameOverAlert();
    startRound();
  });

  closeAlertBtn.addEventListener('click', hideGameOverAlert);

  document.addEventListener('keydown', (e) => {
    if (!state.isRunning || state.isPaused) return;
    const key = parseInt(e.key);
    if (key >= 1 && key <= 6) {
      e.preventDefault();
      handleHoleClick(new Event('click'), key - 1);
    }
  });

  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
    document.querySelectorAll('.mole-task.active, .mole-image.active').forEach(el => {
      if (prefersReducedMotion()) {
        el.style.animation = 'none';
        el.style.transform = 'translateY(0) scale(1)';
        el.style.opacity = '1';
      }
    });
  });

  function init() {
    renderHoles();
    updateScoreboard();
    taskInput.value = state.tasks.join('\n');
    switchMode('text');
    gameOverAlert.hidden = true;
    gameOverAlert.classList.remove('show');
    versionDisplay.textContent = 'v1.0.0';
  }

  init();
})();