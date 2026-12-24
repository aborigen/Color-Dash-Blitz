"use client"

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Trophy, RotateCcw, Zap, Volume2, VolumeX, Languages, Moon, Sun, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MousePointer2, AlertCircle, Layers, ArrowLeft } from 'lucide-react';
import { t, Language } from '@/lib/i18n';
import { getRandomFact } from '@/lib/facts';
import { synth } from '@/lib/audio-synth';
import { platformSDK } from '@/lib/platform-sdk';
import { cn } from '@/lib/utils';

type GameState = 'START' | 'LEVEL_SELECT' | 'PLAYING' | 'GAMEOVER';

type TileType = 'WALL' | 'FLOOR' | 'TARGET';

interface Point {
  x: number;
  y: number;
}

interface LevelDef {
  map: TileType[][];
  playerStart: Point;
  boxes: Point[]; 
  targets: Point[];
}

const LEVELS: LevelDef[] = [
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 2, y: 1 }],
    targets: [{ x: 4, y: 1 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 3, y: 3 }],
    targets: [{ x: 1, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 3, y: 2 },
    boxes: [{ x: 2, y: 1 }, { x: 4, y: 1 }],
    targets: [{ x: 1, y: 1 }, { x: 5, y: 1 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'WALL', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'WALL', 'FLOOR', 'WALL', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 3, y: 4 },
    boxes: [{ x: 1, y: 2 }, { x: 5, y: 2 }],
    targets: [{ x: 1, y: 3 }, { x: 5, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 3, y: 2 }],
    targets: [{ x: 3, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 2, y: 2 }, { x: 3, y: 2 }],
    targets: [{ x: 3, y: 1 }, { x: 2, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'FLOOR', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 4, y: 3 },
    boxes: [{ x: 3, y: 1 }, { x: 5, y: 1 }],
    targets: [{ x: 1, y: 1 }, { x: 7, y: 1 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 3, y: 3 },
    boxes: [{ x: 2, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 2 }, { x: 3, y: 4 }],
    targets: [{ x: 3, y: 1 }, { x: 3, y: 5 }, { x: 1, y: 3 }, { x: 5, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'WALL', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 2 },
    boxes: [{ x: 2, y: 2 }, { x: 4, y: 2 }],
    targets: [{ x: 1, y: 1 }, { x: 5, y: 1 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 3 },
    boxes: [{ x: 3, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 1 }, { x: 4, y: 5 }],
    targets: [{ x: 1, y: 1 }, { x: 6, y: 1 }, { x: 1, y: 5 }, { x: 6, y: 5 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 2, y: 2 }],
    targets: [{ x: 3, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 2, y: 1 }, { x: 4, y: 1 }],
    targets: [{ x: 3, y: 3 }, { x: 4, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'FLOOR', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 4, y: 1 },
    boxes: [{ x: 2, y: 1 }, { x: 5, y: 1 }],
    targets: [{ x: 1, y: 3 }, { x: 6, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'TARGET', 'TARGET', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'TARGET', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 3, y: 1 }, { x: 1, y: 3 }, { x: 5, y: 3 }, { x: 3, y: 5 }],
    targets: [{ x: 3, y: 2 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 4 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 4, y: 1 }, { x: 7, y: 1 }],
    targets: [{ x: 1, y: 3 }, { x: 7, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'TARGET', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 4, y: 1 }, { x: 1, y: 4 }],
    targets: [{ x: 2, y: 3 }, { x: 3, y: 3 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'WALL', 'WALL', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'TARGET', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'TARGET', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 3, y: 3 },
    boxes: [{ x: 2, y: 1 }, { x: 5, y: 1 }, { x: 2, y: 4 }],
    targets: [{ x: 1, y: 1 }, { x: 6, y: 1 }, { x: 1, y: 4 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'TARGET', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'TARGET', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 5, y: 1 }, { x: 5, y: 5 }],
    targets: [{ x: 3, y: 3 }, { x: 3, y: 4 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'TARGET', 'FLOOR', 'TARGET', 'FLOOR', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'TARGET', 'FLOOR', 'TARGET', 'FLOOR', 'TARGET', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 2, y: 1 }, { x: 4, y: 1 }, { x: 6, y: 1 }, { x: 2, y: 5 }],
    targets: [{ x: 2, y: 2 }, { x: 4, y: 2 }, { x: 6, y: 2 }, { x: 2, y: 4 }],
  },
  {
    map: [
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'TARGET', 'TARGET', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'TARGET', 'TARGET', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'WALL', 'WALL', 'WALL', 'WALL', 'FLOOR', 'WALL'],
      ['WALL', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'FLOOR', 'WALL'],
      ['WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL', 'WALL'],
    ],
    playerStart: { x: 1, y: 1 },
    boxes: [{ x: 6, y: 1 }, { x: 1, y: 6 }, { x: 6, y: 6 }],
    targets: [{ x: 3, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 4 }],
  }
];

const PlayerSprite = () => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setFrame(f => (f + 1) % 4), 250);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-full bg-foreground rounded-lg sm:rounded-xl shadow-md flex flex-col items-center justify-center overflow-hidden animate-sprite-wobble border-2 border-white/10 aspect-square">
      <div className={cn(
        "absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none",
        frame % 2 === 0 ? "opacity-40" : "opacity-10"
      )} />
      
      <div className="flex gap-1 mb-1.5 z-10">
        <div className={cn(
          "w-1 h-1 sm:w-1.5 sm:h-1.5 bg-background rounded-full transition-all duration-150",
          frame === 2 ? "scale-y-[0.2] mt-1" : "scale-100"
        )} />
        <div className={cn(
          "w-1 h-1 sm:w-1.5 sm:h-1.5 bg-background rounded-full transition-all duration-150",
          frame === 2 ? "scale-y-[0.2] mt-1" : "scale-100"
        )} />
      </div>

      <Zap className={cn(
        "absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 h-4 text-primary transition-all duration-300 transform",
        frame === 1 || frame === 3 ? "opacity-100 scale-100 rotate-12" : "opacity-0 scale-50 rotate-0"
      )} />
    </div>
  );
};

export default function GameContainer() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [levelIndex, setLevelIndex] = useState(0);
  const [playerPos, setPlayerPos] = useState<Point>({ x: 0, y: 0 });
  const [boxes, setBoxes] = useState<Point[]>([]);
  const [moves, setMoves] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [lang, setLang] = useState<Language>('en');
  const [fact, setFact] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'SUCCESS' | 'ERROR' | 'STUCK' | null>(null);

  const currentLevel = useMemo(() => LEVELS[levelIndex % LEVELS.length], [levelIndex]);

  useEffect(() => {
    platformSDK.init();
    if (typeof window !== 'undefined') {
      const browserLang = window.navigator.language.split('-')[0];
      if (browserLang === 'ru') setLang('ru');
    }
  }, []);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  const playSound = useCallback((type: 'correct' | 'wrong' | 'start' | 'gameover' | 'move') => {
    if (isMuted || !synth) return;
    try {
      switch (type) {
        case 'correct': synth.playCorrect(); break;
        case 'wrong': synth.playWrong(); break;
        case 'start': synth.playStart(); break;
        case 'gameover': synth.playGameOver(); break;
        case 'move': synth.playMove(); break;
      }
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  }, [isMuted]);

  const startLevel = useCallback((idx: number) => {
    const lvl = LEVELS[idx % LEVELS.length];
    setPlayerPos({ ...lvl.playerStart });
    setBoxes(lvl.boxes.map(b => ({ ...b })));
    setMoves(0);
    setLevelIndex(idx);
    setGameState('PLAYING');
    setFact(null);
    setFeedback(null);
  }, []);

  const checkWin = useCallback((currentBoxes: Point[]) => {
    return currentLevel.targets.every(t => 
      currentBoxes.some(b => b.x === t.x && b.y === t.y)
    );
  }, [currentLevel]);

  const checkDeadlock = useCallback((currentBoxes: Point[]) => {
    return currentBoxes.some(box => {
      const isOnTarget = currentLevel.targets.some(t => t.x === box.x && t.y === box.y);
      if (isOnTarget) return false;

      const up = currentLevel.map[box.y - 1]?.[box.x] === 'WALL';
      const down = currentLevel.map[box.y + 1]?.[box.x] === 'WALL';
      const left = currentLevel.map[box.y]?.[box.x - 1] === 'WALL';
      const right = currentLevel.map[box.y]?.[box.x + 1] === 'WALL';

      if ((up && left) || (up && right) || (down && left) || (down && right)) {
        return true;
      }
      return false;
    });
  }, [currentLevel]);

  const move = useCallback((dx: number, dy: number) => {
    if (gameState !== 'PLAYING' || feedback === 'STUCK') return;

    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    if (newY < 0 || newY >= currentLevel.map.length || newX < 0 || newX >= currentLevel.map[0].length) return;

    if (currentLevel.map[newY][newX] === 'WALL') {
      setFeedback('ERROR');
      setTimeout(() => setFeedback(null), 200);
      playSound('wrong');
      return;
    }

    const boxIndex = boxes.findIndex(b => b.x === newX && b.y === newY);
    if (boxIndex !== -1) {
      const nextBoxX = newX + dx;
      const nextBoxY = newY + dy;

      const isWall = currentLevel.map[nextBoxY]?.[nextBoxX] === 'WALL';
      const isAnotherBox = boxes.some(b => b.x === nextBoxX && b.y === nextBoxY);

      if (isWall || isAnotherBox) {
        setFeedback('ERROR');
        setTimeout(() => setFeedback(null), 200);
        playSound('wrong');
        return;
      }

      const newBoxes = [...boxes];
      newBoxes[boxIndex] = { x: nextBoxX, y: nextBoxY };
      
      setBoxes(newBoxes);
      setPlayerPos({ x: newX, y: newY });
      setMoves(m => m + 1);
      playSound('move');

      if (checkWin(newBoxes)) {
        playSound('correct');
        setFeedback('SUCCESS');
        setTimeout(() => {
          setFeedback(null);
          const nextIdx = levelIndex + 1;
          if (nextIdx < LEVELS.length) {
            setLevelIndex(nextIdx);
            startLevel(nextIdx);
          } else {
            setGameState('GAMEOVER');
            setFact(getRandomFact(lang));
            platformSDK.reportScore(moves);
          }
        }, 500);
      } else if (checkDeadlock(newBoxes)) {
        playSound('wrong');
        setFeedback('STUCK');
        setTimeout(() => {
          startLevel(levelIndex);
        }, 1000);
      }
      return;
    }

    setPlayerPos({ x: newX, y: newY });
    setMoves(m => m + 1);
    playSound('move');
  }, [playerPos, boxes, currentLevel, gameState, checkWin, checkDeadlock, levelIndex, startLevel, lang, playSound, moves, feedback]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': 
        case 'w':
        case 'W': move(0, -1); break;
        case 'ArrowDown':
        case 's':
        case 'S': move(0, 1); break;
        case 'ArrowLeft':
        case 'a':
        case 'A': move(-1, 0); break;
        case 'ArrowRight':
        case 'd':
        case 'D': move(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [move]);

  const handleGoToMenu = useCallback(() => {
    if (gameState === 'GAMEOVER') {
      setLevelIndex(0);
    }
    setGameState('START');
  }, [gameState]);

  return (
    <div className="flex flex-col items-center justify-between h-[100dvh] w-full p-4 relative overflow-hidden bg-background select-none transition-colors duration-500">
      <div className="absolute top-0 left-0 w-full h-full bg-blur-dot opacity-[0.03] pointer-events-none" />
      
      <div className="w-full flex justify-between items-center z-20 max-w-5xl mx-auto mb-2">
        <div className="flex gap-2 items-center">
          {gameState !== 'START' && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleGoToMenu} 
              className="rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md h-9 w-9 shadow-xl border border-white/20"
            >
              <ArrowLeft className="w-4 h-4 text-primary" />
            </Button>
          )}
          
          {gameState === 'START' && (
            <Button variant="ghost" size="sm" onClick={() => setLang(l => l === 'en' ? 'ru' : 'en')} className="rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md h-9 px-4 shadow-xl border border-white/20 font-bold text-xs flex gap-2 uppercase">
              <Languages className="w-4 h-4 text-secondary" /> {lang}
            </Button>
          )}
          
          {gameState === 'PLAYING' && (
            <div className="flex gap-2">
              <div className="bg-white/70 dark:bg-white/10 backdrop-blur-md px-3 py-2 rounded-2xl shadow-xl flex items-center gap-2 border border-primary/20">
                <Layers className="w-4 h-4 text-secondary" />
                <span className="text-sm font-black uppercase tracking-tighter">{t(lang, 'level')} {levelIndex + 1}</span>
              </div>
              <div className="bg-white/70 dark:bg-white/10 backdrop-blur-md px-3 py-2 rounded-2xl shadow-xl flex items-center gap-2 border border-primary/20">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm font-black tabular-nums">{moves}</span>
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {gameState === 'PLAYING' && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => startLevel(levelIndex)} 
              className="rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md h-9 w-9 shadow-xl border border-white/20"
              title={t(lang, 'reset')}
            >
              <RotateCcw className="w-4 h-4 text-primary" />
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={() => setIsDark(!isDark)} className="rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md h-9 w-9 shadow-xl border border-white/20">
            {isDark ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setIsMuted(!isMuted)} className="rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md h-9 w-9 shadow-xl border border-white/20">
            {isMuted ? <VolumeX className="w-4 h-4 text-muted-foreground" /> : <Volume2 className="w-4 h-4 text-primary" />}
          </Button>
        </div>
      </div>

      <div className="flex-1 w-full flex flex-col items-center justify-center overflow-hidden">
        
        {gameState === 'START' && (
          <div className="flex flex-col landscape:flex-row items-center justify-center w-full gap-8 landscape:gap-16 animate-in fade-in zoom-in-95 duration-700 max-w-5xl">
            <div className="relative text-center">
               <div className="absolute -inset-6 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-[3rem] blur-2xl opacity-40 animate-pulse"></div>
               <div className="relative bg-white/70 dark:bg-white/5 backdrop-blur-xl p-8 sm:p-10 rounded-[2.5rem] shadow-2xl border border-white/40">
                 <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-foreground mb-1 tracking-tighter leading-none uppercase italic">
                   COLOR PUSH<br /><span className="text-secondary">BLITZ</span>
                 </h1>
                 <p className="text-[10px] sm:text-xs text-muted-foreground font-black uppercase tracking-[0.25em] mt-4">Logic • Strategy • Reflexes</p>
               </div>
            </div>
            
            <div className="flex flex-col items-center gap-4 w-full max-w-xs">
              <Button onClick={() => startLevel(levelIndex)} className="w-full h-16 sm:h-20 text-xl sm:text-2xl font-black bg-primary rounded-[2rem] shadow-[0_8px_0_rgb(185,28,28)] active:translate-y-2 active:shadow-none transition-all">
                {t(lang, 'playNow')}
              </Button>
              <Button variant="outline" onClick={() => setGameState('LEVEL_SELECT')} className="w-full h-12 sm:h-14 text-lg font-black rounded-2xl border-2 border-primary/20 bg-white/50 backdrop-blur-sm">
                {t(lang, 'selectLevel')}
              </Button>
              
              <div className="bg-white/30 dark:bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/20 text-center mt-2 landscape:mt-0">
                <p className="text-[10px] sm:text-sm font-bold uppercase tracking-widest text-muted-foreground mb-1 flex items-center justify-center gap-2">
                  <MousePointer2 className="w-3 h-3 sm:w-4 sm:h-4" /> {lang === 'en' ? 'How to play' : 'Как играть'}
                </p>
                <p className="text-[10px] sm:text-xs text-foreground leading-tight sm:leading-relaxed">
                  {lang === 'en' 
                    ? 'Push colored blocks onto matching zones. Use arrows or touch to move.' 
                    : 'Толкайте блоки на цели. Используйте стрелки или сенсор.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {gameState === 'LEVEL_SELECT' && (
          <div className="flex flex-col items-center justify-center w-full gap-6 animate-in fade-in slide-in-from-bottom-8 duration-500 overflow-y-auto max-h-full py-4 no-scrollbar">
             <div className="text-center">
               <h2 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tighter mb-4">{t(lang, 'selectLevel')}</h2>
               <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3 max-w-md mx-auto p-2">
                 {LEVELS.map((_, idx) => (
                   <Button 
                      key={idx} 
                      onClick={() => startLevel(idx)}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl text-lg sm:text-xl font-black bg-white dark:bg-white/10 text-foreground border-2 border-primary/10 shadow-lg hover:bg-primary hover:text-white transition-all"
                    >
                     {idx + 1}
                   </Button>
                 ))}
               </div>
             </div>
          </div>
        )}

        {gameState === 'PLAYING' && (
          <div className={`flex flex-col landscape:flex-row items-center justify-center gap-8 landscape:gap-16 w-full max-w-6xl transition-all ${feedback === 'ERROR' || feedback === 'STUCK' ? 'game-shake' : ''}`}>
            <div 
              className="grid gap-1 bg-white/20 dark:bg-white/5 p-2 rounded-2xl border border-white/40 shadow-2xl relative"
              style={{ 
                gridTemplateColumns: `repeat(${currentLevel.map[0].length}, 1fr)`,
                width: 'min(90vw, 420px, 80vh)',
                aspectRatio: `${currentLevel.map[0].length} / ${currentLevel.map.length}`,
              }}
            >
              {feedback === 'STUCK' && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/60 backdrop-blur-sm rounded-2xl animate-in fade-in duration-300">
                  <div className="bg-white dark:bg-black p-4 rounded-2xl shadow-2xl flex flex-col items-center gap-2 border-2 border-destructive">
                     <AlertCircle className="w-8 h-8 text-destructive animate-bounce" />
                     <p className="text-sm font-black uppercase tracking-tighter text-destructive">
                       {lang === 'en' ? 'STUCK! RESETTING...' : 'ЗАШЛИ В ТУПИК!'}
                     </p>
                  </div>
                </div>
              )}

              {currentLevel.map.map((row, y) => 
                row.map((tile, x) => {
                  const isPlayer = playerPos.x === x && playerPos.y === y;
                  const boxIndex = boxes.findIndex(b => b.x === x && b.y === y);
                  const isBox = boxIndex !== -1;
                  const isTarget = tile === 'TARGET';

                  return (
                    <div 
                      key={`${x}-${y}`} 
                      className={`relative rounded-md sm:rounded-lg flex items-center justify-center transition-all duration-200 ${
                        tile === 'WALL' 
                          ? 'bg-slate-300 dark:bg-slate-700 shadow-inner' 
                          : 'bg-white/30 dark:bg-black/20'
                      } aspect-square`}
                    >
                      {isTarget && !isBox && (
                        <div className="w-[85%] aspect-square rounded-lg sm:rounded-xl border-4 border-secondary/30 border-dashed animate-pulse flex items-center justify-center">
                           <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-secondary/40" />
                        </div>
                      )}
                      {isBox && (
                        <div className={`w-[85%] aspect-square rounded-lg sm:rounded-xl shadow-md transition-all duration-300 flex items-center justify-center animate-in zoom-in-50 ${isTarget ? 'bg-secondary' : 'bg-primary'}`}>
                           <div className="w-1/2 h-1/2 border-2 border-white/30 rounded-md" />
                        </div>
                      )}
                      {isPlayer && (
                        <div className="w-[85%] aspect-square flex items-center justify-center z-10 animate-in zoom-in-75 duration-200">
                           <PlayerSprite />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex flex-col items-center gap-6">
              <div className="grid grid-cols-3 gap-2 sm:gap-3 landscape:hidden">
                <div />
                <Button variant="secondary" onClick={() => move(0, -1)} className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl shadow-lg border-b-4 border-slate-300 active:border-b-0 active:translate-y-1"><ChevronUp /></Button>
                <div />
                <Button variant="secondary" onClick={() => move(-1, 0)} className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl shadow-lg border-b-4 border-slate-300 active:border-b-0 active:translate-y-1"><ChevronLeft /></Button>
                <Button variant="secondary" onClick={() => move(0, 1)} className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl shadow-lg border-b-4 border-slate-300 active:border-b-0 active:translate-y-1"><ChevronDown /></Button>
                <Button variant="secondary" onClick={() => move(1, 0)} className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl shadow-lg border-b-4 border-slate-300 active:border-b-0 active:translate-y-1"><ChevronRight /></Button>
              </div>
            </div>
          </div>
        )}

        {gameState === 'GAMEOVER' && (
          <div className="flex flex-col items-center justify-center w-full gap-8 animate-in fade-in slide-in-from-bottom-12 duration-700">
            <div className="bg-white/80 dark:bg-white/5 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-2xl border-t-8 border-primary text-center max-w-sm">
              <h2 className="text-3xl font-black mb-2 uppercase italic">{t(lang, 'blitzOver')}</h2>
              <p className="text-xl font-medium text-muted-foreground mb-4">
                {lang === 'en' ? 'Master of Puzzles!' : 'Мастер Головоломок!'}
              </p>
              {fact && (
                <div className="p-4 bg-secondary/10 rounded-2xl border border-secondary/20 italic text-sm">
                  "{fact}"
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      <div className="w-full flex justify-center py-2 landscape:hidden">
         <p className="text-[10px] font-black uppercase tracking-[0.5em] opacity-20">Color Push Blitz</p>
      </div>
    </div>
  );
}
