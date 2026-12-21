# 🧩 Color Push Blitz - Level Creation Guide

This guide explains how to edit and create new levels for the game. All levels are defined within the `LEVELS` array inside `src/components/game/GameContainer.tsx`.

## 🏗 Level Structure

A level is defined by the `LevelDef` interface:

```typescript
interface LevelDef {
  map: TileType[][];     // The grid layout (WALL, FLOOR, TARGET)
  playerStart: Point;    // Where the player begins {x, y}
  boxes: Point[];        // Array of starting box positions (Red Bricks) [{x, y}]
  targets: Point[];      // Array of target zone positions [{x, y}]
}
```

### 1. The Coordinate System
- **(0, 0)** is the top-left corner.
- **x** increases to the right (horizontal).
- **y** increases downwards (vertical).

### 2. Positioning the Red Bricks (Boxes)
The `boxes` property controls where the red blocks appear at the start of the level. To move a brick, change its `x` or `y` value.

**Example: Moving a brick one space to the right**
- Before: `boxes: [{ x: 2, y: 1 }]`
- After: `boxes: [{ x: 3, y: 1 }]`

### 3. The Map Grid
The map is a 2D array (rows of columns). 
- `WALL`: Immobile obstacles.
- `FLOOR`: Walkable space.
- `TARGET`: The goal zones.

### 4. Placing Entities
- `playerStart`: Must be on a `FLOOR` or `TARGET` tile.
- `boxes`: Each brick should start on a `FLOOR` tile.
- `targets`: You must have exactly the same number of target coordinates as you have boxes.

---

## 🛠 Step-by-Step: Adding a Level

1.  **Open** `src/components/game/GameContainer.tsx`.
2.  **Locate** the `LEVELS` array.
3.  **Add a new object** at the end of the array following this template:

```typescript
{
  map: [
    ['WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
    ['WALL', 'FLOOR', 'TARGET', 'FLOOR', 'WALL'],
    ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
    ['WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
  ],
  playerStart: { x: 1, y: 1 },
  boxes: [{ x: 2, y: 1 }], // <-- EDIT THIS for Red Brick position
  targets: [{ x: 2, y: 2 }],
},
```

---

## ⚖️ Design Principles & Verification

### ✅ Solvability
Before saving a level, mentally trace the path. 
- Can the player get "behind" the box to push it?
- Are there narrow corridors (1-tile wide) that might trap the player?

### 🚫 Deadlock Awareness
The game includes automatic deadlock detection. A level is "Deadlocked" if:
1. A box is pushed into a corner (two adjacent walls).
2. That corner is NOT a `TARGET`.
