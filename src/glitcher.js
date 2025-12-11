/**
 * Cyber Reality Glitcher
 * Transform any webpage into cyberpunk glitch mode
 *
 * @author Muripo Day 13
 * @license MIT
 */
(function CyberRealityGlitcher() {
  'use strict';

  // ===== Prevent duplicate injection =====
  if (window.__CYBER_GLITCHER__) {
    console.warn('[CYBER_GLITCHER] Already active. Use panel to control.');
    return;
  }
  window.__CYBER_GLITCHER__ = true;

  // ===== Constants =====
  const GLITCH_CHARS = '█▓▒░╬╠╣┼◢◣◤◥@#$%^&*!?<>/\\|_-=+[]{}~';
  const TEXT_SELECTORS = 'p, h1, h2, h3, h4, h5, h6, span, a, li, td, th, label, button, strong, em, b, i';
  const COLORS = {
    green: '#00ff00',
    magenta: '#ff00ff',
    cyan: '#00ffff',
    red: '#ff0000',
    dark: 'rgba(0, 0, 0, 0.95)'
  };

  // ===== Timing Constants (in milliseconds) =====
  const TIMING = {
    SCRAMBLE_INTERVAL: 50,       // 文字擾亂更新間隔
    RESTORE_CHAR_DELAY: 25,      // 每個字元還原間隔
    RESTORE_MULTIPLIER: 30,      // 還原時間計算係數
    RESTORE_BUFFER: 100          // 還原緩衝時間
  };

  // ===== Audio Constants =====
  const AUDIO = {
    GLITCH_VOLUME: 0.03,         // Glitch 音效音量
    GLITCH_DURATION: 0.08,       // Glitch 音效持續時間（秒）
    GLITCH_FREQ_MIN: 150,        // Glitch 音效最低頻率
    GLITCH_FREQ_RANGE: 400,      // Glitch 音效頻率範圍
    GLITCH_FREQ_END: 50,         // Glitch 音效結束頻率
    ZAP_VOLUME: 0.06,            // Zap 音效音量
    ZAP_DURATION: 0.25,          // Zap 音效持續時間（秒）
    ZAP_FREQ_1_START: 600,       // Zap 音效頻率 1 起始
    ZAP_FREQ_1_END: 30,          // Zap 音效頻率 1 結束
    ZAP_FREQ_2_START: 800,       // Zap 音效頻率 2 起始
    ZAP_FREQ_2_END: 50           // Zap 音效頻率 2 結束
  };

  // ===== State Management =====
  const state = {
    enabled: true,
    soundEnabled: false
  };
  const elementStates = new WeakMap();
  let audioCtx = null;

  // ===== CSS Injection =====
  function injectStyles() {
    if (document.getElementById('cyber-glitcher-styles')) return;

    const style = document.createElement('style');
    style.id = 'cyber-glitcher-styles';
    style.textContent = `
      /* ===== Scanline Overlay ===== */
      body.cyber-active::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: repeating-linear-gradient(
          0deg,
          transparent,
          transparent 2px,
          rgba(0, 255, 0, 0.03) 2px,
          rgba(0, 255, 0, 0.03) 4px
        );
        pointer-events: none;
        z-index: 999998;
        animation: cyber-scanline 8s linear infinite;
      }

      @keyframes cyber-scanline {
        0% { background-position: 0 0; }
        100% { background-position: 0 100vh; }
      }

      /* ===== Text Scramble Effect ===== */
      .cyber-scramble {
        color: ${COLORS.green} !important;
        text-shadow:
          0 0 5px ${COLORS.green},
          2px 0 ${COLORS.magenta},
          -2px 0 ${COLORS.cyan} !important;
        font-family: 'Courier New', 'Monaco', monospace !important;
        letter-spacing: 1px !important;
      }

      .cyber-locked {
        animation: cyber-flicker 0.15s infinite !important;
        background: rgba(0, 255, 0, 0.1) !important;
      }

      @keyframes cyber-flicker {
        0%, 100% { opacity: 1; }
        33% { opacity: 0.9; }
        66% { opacity: 0.7; }
      }

      /* ===== Image Glitch Effect ===== */
      .cyber-glitch-img {
        filter:
          drop-shadow(-4px 0 0 ${COLORS.magenta})
          drop-shadow(4px 0 0 ${COLORS.cyan}) !important;
        animation: cyber-shake 0.08s infinite !important;
      }

      @keyframes cyber-shake {
        0%, 100% { transform: translate(0, 0) skewX(0deg); }
        20% { transform: translate(-3px, 2px) skewX(-1deg); }
        40% { transform: translate(3px, -2px) skewX(1deg); }
        60% { transform: translate(-2px, -3px) skewX(-0.5deg); }
        80% { transform: translate(2px, 3px) skewX(0.5deg); }
      }

      .cyber-invert {
        filter:
          invert(1)
          hue-rotate(180deg)
          drop-shadow(-4px 0 0 ${COLORS.cyan})
          drop-shadow(4px 0 0 ${COLORS.magenta}) !important;
      }

      /* ===== Element Zap Effect ===== */
      .cyber-zap {
        animation: cyber-zap-out 0.4s ease-out forwards !important;
        pointer-events: none !important;
      }

      @keyframes cyber-zap-out {
        0% {
          transform: scale(1) rotate(0deg);
          opacity: 1;
          filter: none;
        }
        50% {
          filter: brightness(2) saturate(0);
        }
        100% {
          transform: scale(0) rotate(720deg);
          opacity: 0;
          filter: brightness(3) saturate(0);
        }
      }

      /* ===== [null] Marker ===== */
      .cyber-null-marker {
        display: inline-block;
        color: ${COLORS.green};
        font-family: 'Courier New', monospace;
        font-size: 11px;
        opacity: 0.6;
        padding: 2px 6px;
        border: 1px solid ${COLORS.green};
        border-radius: 2px;
        animation: cyber-pulse 2s infinite;
        vertical-align: middle;
      }

      @keyframes cyber-pulse {
        0%, 100% {
          opacity: 0.6;
          box-shadow: 0 0 5px ${COLORS.green};
        }
        50% {
          opacity: 0.3;
          box-shadow: 0 0 2px ${COLORS.green};
        }
      }

      /* ===== Control Panel ===== */
      #cyber-panel {
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${COLORS.dark};
        border: 2px solid ${COLORS.green};
        padding: 0;
        font-family: 'Courier New', monospace;
        font-size: 12px;
        color: ${COLORS.green};
        z-index: 999999;
        min-width: 180px;
        box-shadow:
          0 0 20px rgba(0, 255, 0, 0.3),
          inset 0 0 20px rgba(0, 255, 0, 0.05);
        border-radius: 4px;
        overflow: hidden;
      }

      #cyber-panel .panel-header {
        font-size: 11px;
        font-weight: bold;
        padding: 10px 15px;
        text-align: center;
        background: rgba(0, 255, 0, 0.1);
        border-bottom: 1px solid ${COLORS.green};
        letter-spacing: 2px;
      }

      #cyber-panel .panel-body {
        padding: 10px;
      }

      #cyber-panel button {
        display: block;
        width: 100%;
        margin: 5px 0;
        padding: 8px 10px;
        background: transparent;
        border: 1px solid ${COLORS.green};
        color: ${COLORS.green};
        font-family: inherit;
        font-size: 11px;
        cursor: pointer;
        transition: all 0.15s;
        border-radius: 2px;
        letter-spacing: 1px;
      }

      #cyber-panel button:hover {
        background: ${COLORS.green};
        color: #000;
        box-shadow: 0 0 10px ${COLORS.green};
      }

      #cyber-panel button.active {
        background: ${COLORS.green};
        color: #000;
      }

      #cyber-panel button.danger {
        border-color: ${COLORS.red};
        color: ${COLORS.red};
      }

      #cyber-panel button.danger:hover {
        background: ${COLORS.red};
        color: #000;
        box-shadow: 0 0 10px ${COLORS.red};
      }

      #cyber-panel .panel-footer {
        font-size: 9px;
        text-align: center;
        padding: 8px;
        opacity: 0.5;
        border-top: 1px solid rgba(0, 255, 0, 0.3);
      }

      /* ===== Hide panel elements from effects ===== */
      #cyber-panel * {
        pointer-events: auto;
      }
    `;
    document.head.appendChild(style);
  }

  // ===== Text Scrambler Module =====
  function isTextLeaf(el) {
    if (!el || !el.textContent || !el.textContent.trim()) return false;
    // Check if element only contains text nodes (no nested elements with content)
    for (const child of el.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE && child.textContent.trim()) {
        return false;
      }
    }
    return true;
  }

  function scrambleChar(char) {
    // Preserve whitespace
    if (/\s/.test(char)) return char;
    // Preserve common punctuation
    if (/[.,!?:;'"()\-]/.test(char)) return char;
    // Preserve CJK punctuation
    if (/[\u3000-\u303F\uFF00-\uFFEF]/.test(char)) return char;
    // Random glitch character
    return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
  }

  function startScramble(el) {
    if (!isTextLeaf(el)) return;
    if (el.closest('#cyber-panel')) return;
    if (el.classList.contains('cyber-null-marker')) return;

    let data = elementStates.get(el);

    // Already locked - don't restart
    if (data?.locked) return;

    // First time hovering - store original
    if (!data) {
      data = {
        original: el.textContent,
        intervalId: null,
        locked: false,
        restoreTimeoutId: null
      };
      elementStates.set(el, data);
    }

    // Clear any pending restore
    if (data.restoreTimeoutId) {
      clearTimeout(data.restoreTimeoutId);
      data.restoreTimeoutId = null;
    }

    // Clear existing scramble interval
    if (data.intervalId) {
      clearInterval(data.intervalId);
    }

    // Add visual class
    el.classList.add('cyber-scramble');

    // Start scrambling
    data.intervalId = setInterval(() => {
      el.textContent = data.original.split('').map(scrambleChar).join('');
    }, TIMING.SCRAMBLE_INTERVAL);

    // Play sound
    if (state.soundEnabled) {
      playGlitchSound();
    }
  }

  function stopScramble(el) {
    const data = elementStates.get(el);
    if (!data || data.locked) return;

    // Stop scrambling
    if (data.intervalId) {
      clearInterval(data.intervalId);
      data.intervalId = null;
    }

    // Progressive restore animation
    const original = data.original;
    const chars = el.textContent.split('');
    let i = 0;

    const restoreInterval = setInterval(() => {
      if (i >= original.length) {
        clearInterval(restoreInterval);
        el.textContent = original;
        el.classList.remove('cyber-scramble');
        return;
      }
      chars[i] = original[i];
      el.textContent = chars.join('');
      i++;
    }, TIMING.RESTORE_CHAR_DELAY);

    // Store timeout ID for cleanup
    data.restoreTimeoutId = setTimeout(() => {
      clearInterval(restoreInterval);
      el.textContent = original;
      el.classList.remove('cyber-scramble');
    }, original.length * TIMING.RESTORE_MULTIPLIER + TIMING.RESTORE_BUFFER);
  }

  function lockScramble(el) {
    if (!isTextLeaf(el)) return;
    if (el.closest('#cyber-panel')) return;

    let data = elementStates.get(el);

    if (!data) {
      // Start scramble first
      startScramble(el);
      data = elementStates.get(el);
    }

    if (data) {
      data.locked = true;
      el.classList.add('cyber-locked');
    }

    if (state.soundEnabled) {
      playZapSound();
    }
  }

  // ===== Image Glitch Module =====
  function startImageGlitch(img) {
    if (img.closest('#cyber-panel')) return;

    img.classList.add('cyber-glitch-img');

    // Random invert effect (20% chance)
    if (Math.random() < 0.2) {
      img.classList.add('cyber-invert');
    }

    if (state.soundEnabled) {
      playGlitchSound();
    }
  }

  function stopImageGlitch(img) {
    img.classList.remove('cyber-glitch-img', 'cyber-invert');
  }

  // ===== Element Zap Module =====
  function zapElement(el) {
    if (el.closest('#cyber-panel')) return;
    if (el.classList.contains('cyber-null-marker')) return;
    if (el.classList.contains('cyber-zap')) return;
    if (el.tagName === 'HTML' || el.tagName === 'BODY') return;

    // Play zap sound
    if (state.soundEnabled) {
      playZapSound();
    }

    // Clean up any scramble state
    const data = elementStates.get(el);
    if (data?.intervalId) {
      clearInterval(data.intervalId);
    }

    // Add zap animation
    el.classList.add('cyber-zap');

    // After animation, replace with marker
    el.addEventListener('animationend', () => {
      const marker = document.createElement('span');
      marker.className = 'cyber-null-marker';
      marker.textContent = '[null]';
      marker.title = 'Element deleted by Cyber Glitcher';

      try {
        el.replaceWith(marker);
      } catch (e) {
        // Element might already be removed
        el.style.display = 'none';
      }
    }, { once: true });
  }

  // ===== Audio System =====
  function getAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
  }

  function playGlitchSound() {
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(
        AUDIO.GLITCH_FREQ_MIN + Math.random() * AUDIO.GLITCH_FREQ_RANGE,
        ctx.currentTime
      );
      osc.frequency.exponentialRampToValueAtTime(
        AUDIO.GLITCH_FREQ_END,
        ctx.currentTime + AUDIO.GLITCH_DURATION
      );

      gain.gain.setValueAtTime(AUDIO.GLITCH_VOLUME, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + AUDIO.GLITCH_DURATION);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + AUDIO.GLITCH_DURATION);
    } catch (e) {
      console.error('[CYBER_GLITCHER] Audio error:', e);
    }
  }

  function playZapSound() {
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') return;

      // Create multiple oscillators for richer sound
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(AUDIO.ZAP_FREQ_1_START, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(
        AUDIO.ZAP_FREQ_1_END,
        ctx.currentTime + AUDIO.ZAP_DURATION
      );

      osc2.type = 'square';
      osc2.frequency.setValueAtTime(AUDIO.ZAP_FREQ_2_START, ctx.currentTime);
      osc2.frequency.exponentialRampToValueAtTime(
        AUDIO.ZAP_FREQ_2_END,
        ctx.currentTime + AUDIO.ZAP_DURATION * 0.8
      );

      gain.gain.setValueAtTime(AUDIO.ZAP_VOLUME, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + AUDIO.ZAP_DURATION);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc1.stop(ctx.currentTime + AUDIO.ZAP_DURATION);
      osc2.stop(ctx.currentTime + AUDIO.ZAP_DURATION);
    } catch (e) {
      console.error('[CYBER_GLITCHER] Audio error:', e);
    }
  }

  // ===== Control Panel =====
  function createPanel() {
    if (document.getElementById('cyber-panel')) return;

    const panel = document.createElement('div');
    panel.id = 'cyber-panel';
    panel.innerHTML = `
      <div class="panel-header">CYBER_GLITCHER</div>
      <div class="panel-body">
        <button id="cyber-toggle" class="active">[ACTIVE]</button>
        <button id="cyber-sound">[SOUND: OFF]</button>
        <button id="cyber-reset" class="danger">[RESET]</button>
      </div>
      <div class="panel-footer">SHIFT+CLICK to lock text</div>
    `;
    document.body.appendChild(panel);

    // Bind events
    document.getElementById('cyber-toggle').addEventListener('click', toggleEnabled);
    document.getElementById('cyber-sound').addEventListener('click', toggleSound);
    document.getElementById('cyber-reset').addEventListener('click', resetAll);
  }

  function toggleEnabled() {
    state.enabled = !state.enabled;
    const btn = document.getElementById('cyber-toggle');
    btn.textContent = state.enabled ? '[ACTIVE]' : '[PAUSED]';
    btn.classList.toggle('active', state.enabled);
    document.body.classList.toggle('cyber-active', state.enabled);

    if (state.soundEnabled) {
      playGlitchSound();
    }
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    const btn = document.getElementById('cyber-sound');
    btn.textContent = state.soundEnabled ? '[SOUND: ON]' : '[SOUND: OFF]';
    btn.classList.toggle('active', state.soundEnabled);

    // Resume audio context on first enable (required by modern browsers)
    if (state.soundEnabled) {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        ctx.resume()
          .then(() => {
            console.log('[CYBER_GLITCHER] Audio context resumed');
            playGlitchSound();
          })
          .catch((err) => {
            console.error('[CYBER_GLITCHER] Failed to resume audio:', err);
          });
      } else {
        playGlitchSound();
      }
    }
  }

  function resetAll() {
    // Stop all scramble intervals and restore text
    document.querySelectorAll('.cyber-scramble, .cyber-locked').forEach(el => {
      const data = elementStates.get(el);
      if (data) {
        if (data.intervalId) clearInterval(data.intervalId);
        if (data.restoreTimeoutId) clearTimeout(data.restoreTimeoutId);
        el.textContent = data.original;
        elementStates.delete(el);
      }
      el.classList.remove('cyber-scramble', 'cyber-locked');
    });

    // Remove image effects
    document.querySelectorAll('.cyber-glitch-img').forEach(img => {
      img.classList.remove('cyber-glitch-img', 'cyber-invert');
    });

    // Check for zapped elements
    const nullMarkers = document.querySelectorAll('.cyber-null-marker');
    if (nullMarkers.length > 0) {
      if (confirm(`Found ${nullMarkers.length} zapped element(s). Reload page to restore?`)) {
        location.reload();
      }
    }

    if (state.soundEnabled) {
      playZapSound();
    }
  }

  // ===== Event Delegation =====
  function setupEventListeners() {
    // Mouseover - text & image effects
    document.addEventListener('mouseover', (e) => {
      if (!state.enabled) return;
      const target = e.target;

      if (target.matches && target.matches(TEXT_SELECTORS)) {
        startScramble(target);
      }
      if (target.matches && target.matches('img')) {
        startImageGlitch(target);
      }
    }, true);

    // Mouseout - stop effects
    document.addEventListener('mouseout', (e) => {
      const target = e.target;

      if (target.matches && target.matches(TEXT_SELECTORS)) {
        stopScramble(target);
      }
      if (target.matches && target.matches('img')) {
        stopImageGlitch(target);
      }
    }, true);

    // Click - zap or lock
    document.addEventListener('click', (e) => {
      if (!state.enabled) return;
      const target = e.target;

      // Skip panel clicks
      if (target.closest('#cyber-panel')) return;

      // Shift+Click = lock text scramble
      if (e.shiftKey && target.matches && target.matches(TEXT_SELECTORS)) {
        e.preventDefault();
        e.stopPropagation();
        lockScramble(target);
        return;
      }

      // Normal click = zap element
      e.preventDefault();
      e.stopPropagation();
      zapElement(target);
    }, true);
  }

  // ===== Initialize =====
  function init() {
    injectStyles();
    createPanel();
    setupEventListeners();
    document.body.classList.add('cyber-active');

    console.log(
      '%c[CYBER_GLITCHER] Reality has been compromised.',
      'color: #00ff00; font-family: monospace; font-size: 14px; font-weight: bold;'
    );
    console.log(
      '%cHover text to scramble | Click to zap | Shift+Click to lock',
      'color: #00ff00; font-family: monospace;'
    );
  }

  // Run
  init();

})();
