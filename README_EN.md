# Cyber Reality Glitcher

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Live Demo](https://img.shields.io/badge/Demo-Live-00ff00.svg)](https://tznthou.github.io/day-13-cyber-glitch/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-ES6+-f7df1e.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Web Audio API](https://img.shields.io/badge/Web_Audio-API-ff6b6b.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

[← Back to Muripo HQ](https://tznthou.github.io/muripo-hq/)

> Transform any webpage into Cyberpunk glitch mode

[中文版](README.md)

---

## TL;DR

A bookmarklet tool that activates glitch effects on any website. Hover over text to scramble it into random characters, hover over images to trigger RGB separation and shake, click any element to make it spin and disappear. Perfect for "hacking" annoying ads or pretending you're a movie hacker.

---

## Developer's Notes

The original idea behind this project was to create a **shift in experience**.

I wanted to build a "destroyer" — or perhaps a "reality changer." Starting with webpages — when you hover over text, it instantly crumbles into gibberish; those annoying ads? Smash them to pieces! Images flicker and shake like they're glitching out.

The core concept: **Let us view webpages from a completely different perspective.**

Every webpage is someone else's carefully designed "reality." But with this tool, you can temporarily break it, distort it, or even erase parts of it. The thrill of "destruction," combined with a cyberpunk visual style — I thought that would be a really fun effect.

So, I built this. 🎮

---

## System Architecture

```mermaid
graph TB
    subgraph Injection["Injection Layer"]
        BOOKMARKLET["Bookmarklet<br/>javascript:(function(){...})()"]
        SCRIPT["glitcher.min.js<br/>~12KB minified"]
    end

    subgraph Core["Core Modules"]
        STATE["State Management<br/>WeakMap"]
        CSS["CSS Injector<br/>Dynamic Styles"]
        AUDIO["Audio System<br/>Web Audio API"]
    end

    subgraph Effects["Effects Engine"]
        SCRAMBLER["Text Scrambler<br/>Character Randomization"]
        GLITCH["Image Glitch<br/>RGB Split + Shake"]
        ZAP["Element Zap<br/>Spin & Disappear"]
    end

    subgraph UI["UI Layer"]
        PANEL["Control Panel<br/>Toggle | Sound | Reset"]
        EVENTS["Event Delegation<br/>Capturing Phase"]
    end

    BOOKMARKLET --> |"Load"| SCRIPT
    SCRIPT --> STATE
    SCRIPT --> CSS
    SCRIPT --> AUDIO

    CSS --> |"Inject keyframes"| Effects
    STATE --> |"Track element state"| Effects

    EVENTS --> |"hover"| SCRAMBLER
    EVENTS --> |"hover"| GLITCH
    EVENTS --> |"click"| ZAP

    PANEL --> |"Control"| STATE
    AUDIO --> |"Play"| Effects
```

---

## Usage Flow

```mermaid
sequenceDiagram
    participant User as User
    participant Browser as Browser Bookmarks
    participant Target as Target Website
    participant Glitcher as Cyber Glitcher

    User->>Browser: Drag Bookmarklet to bookmark bar
    Note over Browser: One-time installation

    User->>Target: Browse any website
    User->>Browser: Click CYBER_GLITCH bookmark
    Browser->>Target: Inject glitcher.min.js
    Target->>Glitcher: Initialize

    Glitcher->>Target: Inject CSS styles
    Glitcher->>Target: Create control panel
    Glitcher->>Target: Bind event listeners

    Note over Target: 🎮 Glitch Mode Activated!

    alt Hover over text
        User->>Target: hover <p>
        Glitcher->>Target: Scramble text
        User->>Target: Mouse leave
        Glitcher->>Target: Progressive restore
    end

    alt Hover over image
        User->>Target: hover <img>
        Glitcher->>Target: RGB split + shake
    end

    alt Click element
        User->>Target: click any element
        Glitcher->>Target: Spin & shrink
        Glitcher->>Target: Show [null] marker
    end

    alt Shift + Click text
        User->>Target: Shift+Click <p>
        Glitcher->>Target: Lock scrambled state
    end
```

---

## Installation

### Method 1: Drag & Drop (Recommended)

1. Visit the [Demo Page](https://tznthou.github.io/day-13-cyber-glitch/)
2. Find the green **CYBER_GLITCH** button
3. Drag it directly to your browser's bookmark bar
4. Done!

### Method 2: Manual Installation

1. Right-click on your bookmark bar → Add bookmark
2. Name: `CYBER_GLITCH`
3. URL: paste the following code:

```javascript
javascript:(function(){if(window.__CYBER_GLITCHER__)return;var s=document.createElement('script');s.src='https://tznthou.github.io/day-13-cyber-glitch/dist/glitcher.min.js';document.body.appendChild(s);})();
```

### Method 3: Local Development

```bash
# Clone the project
git clone https://github.com/tznthou/day-13-cyber-glitch.git
cd day-13-cyber-glitch

# Open test page directly
open demo/test-page.html

# Or use Live Server
npx live-server
```

---

## Features

| Feature | Trigger | Effect |
|---------|---------|--------|
| **Text Scramble** | `Hover` text | Text transforms into `█▓▒░@#$%` glitch characters |
| **Progressive Restore** | Mouse leave | Text restores character by character |
| **Permanent Lock** | `Shift + Click` | Text stays scrambled forever |
| **Image Glitch** | `Hover` image | RGB separation + shake + random inversion |
| **Element Zap** | `Click` any element | Element spins 720° and disappears, leaves `[null]` |
| **Control Panel** | Bottom-right corner | Toggle, sound switch, reset page |
| **Synthesized Sound** | Auto play | Real-time glitch sounds via Web Audio API |

---

## Control Panel

After activation, a control panel appears at the bottom-right:

| Button | Function |
|--------|----------|
| `[ACTIVE]` / `[PAUSED]` | Toggle glitch effects |
| `[SOUND: OFF]` / `[SOUND: ON]` | Toggle sound effects |
| `[RESET]` | Restore all modified text and images |

> **Note**: Elements removed by click (`[null]`) require a page refresh to restore.

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Vanilla JavaScript (ES6+) | Core logic, no framework dependencies |
| IIFE Pattern | Prevent global namespace pollution |
| WeakMap | Element state management, memory-safe |
| Event Delegation | Single listener handles all events |
| Capturing Phase | Ensure events are caught before page handlers |
| Web Audio API | Real-time synthesized glitch sounds |
| CSS Keyframes | Animations (shake, spin, flicker) |

---

## Project Structure

```
day-13-cyber-glitch/
├── index.html              # Landing page + installation guide (EN/ZH toggle)
├── src/
│   └── glitcher.js         # Core script (documented, ~650 lines)
├── dist/
│   └── glitcher.min.js     # Minified version (~12KB)
├── demo/
│   └── test-page.html      # Local test page
├── README.md               # Chinese documentation
├── README_EN.md            # English documentation
├── package.json            # npm config (terser for minification)
└── LICENSE                 # MIT License
```

---

## Core Algorithms

### Text Scrambler

```javascript
const GLITCH_CHARS = '█▓▒░╬╠╣┼◢◣◤◥@#$%^&*!?<>/\\|_-=+[]{}~';

function scrambleChar(char) {
  // Preserve whitespace
  if (/\s/.test(char)) return char;
  // Preserve punctuation
  if (/[.,!?:;'"()-]/.test(char)) return char;
  // Preserve CJK punctuation
  if (/[\u3000-\u303F\uFF00-\uFFEF]/.test(char)) return char;
  // Random glitch character
  return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
}
```

### Progressive Restore Animation

```javascript
// Centralized timing constants
const TIMING = {
  SCRAMBLE_INTERVAL: 50,    // Text scramble update interval
  RESTORE_CHAR_DELAY: 25,   // Delay between each character restore
  RESTORE_MULTIPLIER: 30,   // Restore time calculation coefficient
  RESTORE_BUFFER: 100       // Restore buffer time
};

function restoreText(el, original) {
  const chars = el.textContent.split('');
  let i = 0;

  const interval = setInterval(() => {
    if (i >= original.length) {
      clearInterval(interval);
      return;
    }
    chars[i] = original[i];  // Restore one character at a time
    el.textContent = chars.join('');
    i++;
  }, TIMING.RESTORE_CHAR_DELAY);  // Using constants for easy adjustment
}
```

### Duplicate Injection Prevention

```javascript
if (window.__CYBER_GLITCHER__) {
  console.warn('[CYBER_GLITCHER] Already active.');
  return;
}
window.__CYBER_GLITCHER__ = true;
```

---

## Design Philosophy

### Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Terminal Green | `#00ff00` | Primary accent, text effects |
| Magenta | `#ff00ff` | RGB split left shadow |
| Cyan | `#00ffff` | RGB split right shadow |
| Warning Red | `#ff0000` | RESET button |

### Visual Style

Inspired by *The Matrix* and *Cyberpunk 2077*:

- Scanline overlay across the entire page
- Neon green glow effects
- Monospace fonts (Courier New / Monaco)
- High contrast color scheme

---

## Browser Compatibility

| Browser | Version | Support |
|---------|---------|---------|
| Chrome | 80+ | ✅ Full Support |
| Firefox | 75+ | ✅ Full Support |
| Safari | 13+ | ✅ Full Support |
| Edge | 80+ | ✅ Full Support |
| IE | - | ❌ Not Supported |

---

## Important Notes

1. **Some websites may block**: Sites with CSP (Content Security Policy) may prevent external script loading
2. **No source code modification**: All effects are client-side only; refresh to restore
3. **Zapped elements**: Elements removed by click require page refresh to restore
4. **Performance**: May slightly impact performance on pages with many elements

---

## License

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

This project is licensed under the [MIT License](LICENSE).
