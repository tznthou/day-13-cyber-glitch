# Cyber Reality Glitcher

> Transform any webpage into cyberpunk glitch mode

[<< Back to Muripo HQ](https://tznthou.github.io/muripo-hq/)

## TL;DR

A bookmarklet that injects glitch effects into any website. Hover text to scramble it, hover images to corrupt them, click elements to delete them with style.

## Demo

![Cyber Glitcher Demo](https://via.placeholder.com/800x400/0a0a0a/00ff00?text=CYBER_GLITCHER)

**Live Demo:** [https://tznthou.github.io/day-13-cyber-glitch/](https://tznthou.github.io/day-13-cyber-glitch/)

## Quick Start

1. Visit the [demo page](https://tznthou.github.io/day-13-cyber-glitch/)
2. Drag the **CYBER_GLITCH** button to your bookmarks bar
3. Click the bookmark on any website to activate glitch mode

## Features

| Feature | Trigger | Effect |
|---------|---------|--------|
| **Data Scramble** | Hover text | Text transforms into random glitch characters |
| **Visual Corruption** | Hover image | RGB split + shake + random inversion |
| **Element Zap** | Click | Element spins and disappears, leaves `[null]` marker |
| **Lock Scramble** | Shift+Click | Permanently lock text in scrambled state |

## Project Structure

```
day-13-cyber-glitch/
├── index.html              # Landing page with install instructions
├── src/
│   └── glitcher.js         # Core IIFE script (documented)
├── dist/
│   └── glitcher.min.js     # Minified for bookmarklet
├── demo/
│   └── test-page.html      # Test page with various elements
├── README.md
└── LICENSE
```

## Technical Architecture

```
┌─────────────────────────────────────────────┐
│              IIFE Encapsulation             │
├─────────────────────────────────────────────┤
│  State Management    │  Event Delegation    │
│  (WeakMap)           │  (Capturing Phase)   │
├──────────────────────┼──────────────────────┤
│  CSS Injection       │  Audio System        │
│  (Dynamic Styles)    │  (Web Audio API)     │
├──────────────────────┼──────────────────────┤
│  Text Scrambler      │  Control Panel       │
│  (Progressive)       │  (Floating UI)       │
└─────────────────────────────────────────────┘
```

## Technical Details

### Text Scrambler Algorithm

```javascript
const GLITCH_CHARS = '█▓▒░╬╠╣┼◢◣◤◥@#$%^&*!?<>/\\|_-=+[]{}~';

function scrambleChar(char) {
  if (/\s/.test(char)) return char;           // Preserve whitespace
  if (/[.,!?:;'"()-]/.test(char)) return char; // Preserve punctuation
  return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
}
```

### Key Design Decisions

- **WeakMap for State**: Prevents memory leaks when elements are removed
- **Event Delegation**: Single listener on document body for performance
- **Capturing Phase**: Ensures events are caught before page handlers
- **Progressive Restore**: Text restores character-by-character for visual effect
- **IIFE Pattern**: Prevents global namespace pollution

### Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Terminal Green | `#00ff00` | Primary accent, text effects |
| Magenta | `#ff00ff` | RGB split left shadow |
| Cyan | `#00ffff` | RGB split right shadow |

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## License

[MIT](LICENSE)
