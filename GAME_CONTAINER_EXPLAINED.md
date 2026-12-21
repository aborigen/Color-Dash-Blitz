
# GameContainer Technical Deep-Dive 🧠

The `GameContainer` (`src/components/game/GameContainer.tsx`) is the core engine of **Color Dash Blitz**. It manages the state machine, gameplay logic, and real-time UI updates.

## 🕹 1. State Machine
The component uses a `GameState` union type to handle three distinct views:
- **START**: The landing screen with the "Play Now" button and language toggle.
- **PLAYING**: The active gameplay loop featuring the timer, score, and color matching.
- **GAMEOVER**: The results screen displaying the final score, AI color facts, and retry options.

## 📈 2. Difficulty & Level Generation
Levels are managed via the `LEVELS` array, featuring verified Sokoban-style puzzles.

### Deadlock Detection (New)
To improve user experience, the container now includes `checkDeadlock`. This function checks if a box has been pushed into a corner that is not a target. 
- **Trigger**: Runs after every successful box push.
- **Feedback**: Triggers the `STUCK` feedback state, showing an overlay and shaking the board.
- **Action**: Automatically calls `startLevel` after 1 second to allow the player to try again without manual intervention.

## 🕹 3. The Move Engine
The `move` function handles collision detection and spatial reasoning:
- **Wall Detection**: Checks the `currentLevel.map` to prevent the player from walking through walls.
- **Box Interaction**: If a box is at the target coordinate, the engine checks the tile *behind* the box. If that tile is clear, both the player and the box are moved.
- **Audio Feedback**: Calls the `synth` library to play specific tones for movement, collisions, and successes.

## 🎨 4. Responsive UI Logic
To prevent layout shifts and overlapping on mobile devices:
- **Dynamic Grids**: Uses CSS-in-JS (style attributes) to calculate the exact dimensions of the game grid based on the level's map width/height.
- **Dynamic Viewports**: The container uses `h-[100dvh]` to ensure a perfect fit on mobile browsers despite address bar changes.
- **Visual Feedback**: The `feedback` state triggers CSS animations: `game-shake` on error/stuck and `game-bounce` on success.

## 🔊 5. Audio Integration
The component interacts with `src/lib/audio-synth.ts` to play synthesized sounds:
- `playCorrect()`: A rising frequency ramp.
- `playWrong()`: A declining sawtooth "buzz".
- `playMove()`: A short sine wave click.

## 🤖 6. AI Facts
Upon entering the `GAMEOVER` state, the component triggers a loading state and fetches a random fact from the `COLOR_FACTS` library (localized to the user's language). This provides a moment of "edu-tainment" between rounds.
