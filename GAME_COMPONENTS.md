
# Color Dash Blitz - Game Components & Logic 🧩

This document provides a technical breakdown of the core modules and logic that drive **Color Dash Blitz**.

## 🎮 1. GameContainer (`src/components/game/GameContainer.tsx`)
The central orchestrator of the application. It handles the entire lifecycle of a game session using a Sokoban-style push mechanic.

### State Management
- **GameState**: Tracks if the user is in the `START` menu, `PLAYING`, or at the `GAMEOVER` screen.
- **Level Management**: Tracks the current `levelIndex` and maps it to a `LevelDef` (map, player start, boxes, and targets).
- **Player & Box Tracking**: Manages the precise coordinates of the player and all pushable blocks.

### Level Logic
- **Verified Solvability**: Every level in the `LEVELS` array has been manually verified for solvability.
- **Push Mechanism**: The `move` function calculates if a box is in front of the player and checks the space behind the box for obstacles (Walls or other Boxes).
- **Deadlock Detection**: After every push, the game checks if any box has entered a "Deadlock" state (pushed into a non-target corner). If detected, the level automatically resets.
- **Win Condition**: Triggered when every target coordinate in the map matches a coordinate in the current boxes array.

## 🔊 2. Audio Synthesizer (`src/lib/audio-synth.ts`)
A custom implementation of the **Web Audio API** to ensure 100% platform compatibility without external assets.

- **Correct Match**: A rising frequency ramp (C5 to C6) played upon completing a level.
- **Move Effect**: A subtle, short sine wave pulse to provide tactile feedback for navigation.
- **Wrong Match/Collision**: A sawtooth wave "buzz" played when hitting a wall or pushing an immobile block.
- **Game Over**: A deep, square wave frequency drop signaling the end of the journey.

## 🌍 3. Internationalization (`src/lib/i18n.ts`)
A lightweight, typed translation system supporting English (`en`) and Russian (`ru`).

- **UI Strings**: Maps standard gaming terms like "Start", "Reset", and "Victory" to localized equivalents.
- **Contextual Help**: Provides translated instructions for the "How to Play" section on the main menu.

## 🤖 4. AI & Static Logic
- **Genkit AI Flow (`src/ai/flows/ai-created-color-fact-flow.ts`)**: Used during development to design the library of color facts.
- **Static Facts (`src/lib/facts.ts`)**: The app relies on this library of pre-compiled facts to ensure zero runtime server dependency, making it perfect for static hosting on multiple platforms.

## 📱 5. UI & Styling (`src/app/globals.css`)
- **Dynamic Viewports**: Uses `dvh` units to ensure the game occupies the exact visible space on mobile browsers, even when address bars appear or disappear.
- **Tactile Grid**: The grid buttons and tiles use CSS transitions and custom shadow states to simulate a responsive, physical game board.
- **Orientation Awareness**: Responsive Tailwind classes adjust the layout automatically for portrait and landscape viewing.
