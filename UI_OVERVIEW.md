
# Color Dash Blitz - Game UI & Visual Logic

## 🎨 Design Philosophy
Color Dash Blitz utilizes a "Hyper-Casual Arcade" aesthetic. The UI is designed to be high-contrast, tactile, and extremely responsive. We prioritize immediate visual feedback and a "no-scroll" layout that fits any screen perfectly.

## 🏗 Core Game UI Components

### 1. The Interaction Grid
The central focus of the gameplay.
- **Visuals**: A high-contrast grid using `bg-white/30` for walkable paths and `bg-slate-300` for walls.
- **Entities**: 
  - **Player**: A dark circle with a lightning bolt icon.
  - **Red Brick (Box)**: A vibrant red block that turns pink when placed on a target.
  - **Target Zone**: A dashed border with a pulsing center indicator.
- **Scaling**: Dynamically calculates its size to fit within `90vw` or `80vh` to ensure it stays fully visible on all devices.

### 2. D-Pad Controls
Tactile navigation buttons optimized for thumb placement.
- **Feedback**: Buttons use physical translation (`active:translate-y-1`) and border-depth shadows to simulate real arcade buttons.

### 3. Level & Move HUD
- **Context Bar**: Displays the current level index and the total moves taken in a translucent backdrop-blurred container.

## ⚡ Interaction Flow & Sensory Systems

### The Interaction Loop
1. **Identification**: The player scans the grid for the path to push blocks onto targets.
2. **Execution**: Navigation via D-Pad or Keyboard (Arrows/WASD).
3. **Instant Validation**:
   - **Correct Push**: A subtle sine wave pulse plays.
   - **Target Match**: A rising frequency ramp plays, the block changes color to pink.
   - **Stuck State**: A low-frequency "buzz" plays, the screen shakes, and the "STUCK!" overlay informs the player of the auto-reset.

## 🚀 Responsive & Orientation Optimization
- **Portrait**: Standard vertical stack (Header -> Grid -> Controls).
- **Landscape**: Optimized side-by-side layout. The grid takes the left side while controls and secondary buttons move to the right. This prevents vertical scrolling on shorter landscape screens.
- **No-Scroll Layout**: Uses `h-[100dvh]` to lock the game into the visible frame and disables `overscroll-behavior`.
- **Touch Protection**: Context menus and touch callouts are disabled globally.
