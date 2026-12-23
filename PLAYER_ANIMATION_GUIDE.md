# ⚡️ Color Push Blitz - Player Animation Guide

This document explains the technical implementation of the player character's animation system found in `src/components/game/GameContainer.tsx`.

## 🏗 Animation Architecture

The player character uses a hybrid animation approach:
1.  **Frame-Based Logic**: A React state handles discrete frames for procedural behaviors (like blinking).
2.  **CSS Keyframes**: Global CSS animations handles continuous movement (like wobbling).
3.  **Conditional Styling**: Tailwind classes transition internal elements (like eyes) based on the current frame.

---

## 🕒 1. The Frame Engine

Inside the `PlayerSprite` component, we use a `useEffect` hook to pulse a mathematical "clock":

```typescript
const [frame, setFrame] = useState(0);

useEffect(() => {
  const id = setInterval(() => setFrame(f => (f + 1) % 4), 250);
  return () => clearInterval(id);
}, []);
```

- **Interval**: 250ms (4 frames per second).
- **Cycle**: 4 steps (0, 1, 2, 3), then resets.

---

## 👁 2. Procedural Behaviors

### Blinking Eyes
The "eyes" are two `div` elements. We simulate a blink on **Frame 2**:

```tsx
<div className={cn(
  "w-1 h-1 sm:w-1.5 sm:h-1.5 bg-background rounded-full transition-all duration-150",
  frame === 2 ? "scale-y-[0.2] mt-1" : "scale-100" // Shrink vertically to look closed
)} />
```

### Static Electricity (Zap Icon)
The lightning bolt icon appears only on odd frames (1 and 3) to simulate a "sparking" effect:

```tsx
<Zap className={cn(
  "absolute -bottom-1 -right-1 w-3 h-3 ... transition-all duration-300 transform",
  frame === 1 || frame === 3 ? "opacity-100 scale-100 rotate-12" : "opacity-0 scale-50 rotate-0"
)} />
```

---

## 🌊 3. Global CSS Animations

The continuous "floating" or "wobbling" effect is handled by a custom Tailwind animation defined in `src/app/globals.css`.

### Animation Definition
```css
@keyframes sprite-wobble {
  0%, 100% { transform: scale(1) rotate(0deg); }
  25% { transform: scale(1.05) rotate(2deg) translateY(-2px); }
  75% { transform: scale(0.95) rotate(-2deg); }
}

.animate-sprite-wobble {
  animation: sprite-wobble 0.8s ease-in-out infinite;
}
```

This ensures the player character feels dynamic even when idling.

---

## 🎨 4. Design Constants

- **Size Consistency**: The sprite is wrapped in a container set to `w-[85%] aspect-square` of the parent tile.
- **Lighting**: An absolute-positioned gradient overlay (`bg-gradient-to-br`) shifts opacity based on the frame to simulate subtle light flickering.
- **Color Sync**: The sprite uses `bg-foreground` for its main body and `bg-background` for the eyes to automatically adapt to the user's Dark/Light mode choice.

---

## 🛠 Modifying the Animation

- **To change blink speed**: Modify the `250` ms interval in the `useEffect`.
- **To add more eye movement**: Add new logic for different frame numbers (e.g., `frame === 1 ? 'translate-x-1' : ''`).
- **To change the wobble intensity**: Modify the `rotate` and `translate` values in `globals.css`.