
# Color Dash Blitz - Game UI & Visual Logic

## 🎨 Design Philosophy
Color Dash Blitz utilizes a "Hyper-Casual Arcade" aesthetic. The UI is designed to be high-contrast, tactile, and extremely responsive. We prioritize immediate visual feedback and a "no-scroll" layout that fits any screen perfectly.

## 🏗 Core Game UI Components

### 1. Navigation & Header
- **Top-Left Access**: The "Back to Menu" button is consistently located in the top-left corner during Level Select, Gameplay, and Game Over states.
- **HUD (Heads-Up Display)**: Displays the current level and move count in the top-left area during active gameplay.
- **Utility Buttons**: Theme (Dark/Light), Mute, and **Reset** toggles are positioned in the top-right for quick access.

### 2. The Interaction Grid
The central focus of the gameplay.
- **Visuals**: A high-contrast grid using `bg-white/30` for walkable paths and `bg-slate-300` for walls.
- **Entities**: 
  - **Player**: A square featuring an animated character sprite.
  - **Red Brick (Box)**: A vibrant red square block that turns pink when placed on a target.
  - **Target Zone**: A dashed border square with a pulsing center indicator.
- **Scaling**: All interactive entities use a standardized square aspect-ratio (85% of tile size) for perfect visual symmetry.
- **Adaptive Grid**: Dynamically calculates its size to fit within `90vw` or `80vh` to ensure it stays fully visible on all devices.

### 3. D-Pad Controls
Tactile navigation buttons optimized for thumb placement.
- **Visibility**: These controls are automatically hidden in **Landscape** orientation to declutter the screen, as keyboard input (Arrows/WASD) is the preferred input method for wide screens.
- **Feedback**: Buttons use physical translation (`active:translate-y-1`) and border-depth shadows to simulate real arcade buttons.

## ⚡ Interaction Flow & Sensory Systems

### The Interaction Loop
1. **Identification**: The player scans the grid for the path to push blocks onto targets.
2. **Execution**: Navigation via D-Pad (Portrait) or Keyboard (Arrows/WASD).
3. **Instant Validation**:
   - **Correct Push**: A snappy sine wave click plays.
   - **Target Match**: A two-note rising chime plays, the block changes color to pink.
   - **Stuck State**: A low-frequency "buzz" plays, the screen shakes, and the "STUCK!" overlay informs the player of the auto-reset.

## 🚀 Responsive & Orientation Optimization
- **Portrait**: Standard vertical stack (Header -> Grid -> Controls).
- **Landscape**: Optimized side-by-side layout. The grid takes the central/left side. Movement controls are hidden to prioritize screen real-estate for the puzzle, while utility buttons remain accessible in the header.
- **No-Scroll Layout**: Uses `h-[100dvh]` to lock the game into the visible frame and disables `overscroll-behavior`.
- **Touch Protection**: Context menus and touch callouts are disabled globally.
