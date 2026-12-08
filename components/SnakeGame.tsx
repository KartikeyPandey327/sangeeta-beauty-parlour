"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Trophy,
} from "lucide-react";

const GRID_SIZE = 16;
type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];

function randomFood(snake: Point[]): Point {
  while (true) {
    const pt = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((s) => s.x === pt.x && s.y === pt.y)) return pt;
  }
}

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 12, y: 8 });
  const [dir, setDir] = useState<Point>({ x: 1, y: 0 });
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("sangeeta_snake_best");
    if (saved) setBestScore(Number(saved) || 0);
  }, []);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood(randomFood(INITIAL_SNAKE));
    setDir({ x: 1, y: 0 });
    dirRef.current = { x: 1, y: 0 };
    setScore(0);
    setGameOver(false);
    setIsRunning(true);
  }, []);

  const changeDirection = useCallback((next: Point) => {
    const cur = dirRef.current;
    if (cur.x + next.x === 0 && cur.y + next.y === 0) return;
    dirRef.current = next;
    setDir(next);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isRunning) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "ArrowUp") changeDirection({ x: 0, y: -1 });
      if (e.key === "ArrowDown") changeDirection({ x: 0, y: 1 });
      if (e.key === "ArrowLeft") changeDirection({ x: -1, y: 0 });
      if (e.key === "ArrowRight") changeDirection({ x: 1, y: 0 });
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isRunning, changeDirection]);

  useEffect(() => {
    if (!isRunning || gameOver) return;

    const timer = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const nextHead = {
          x: head.x + dirRef.current.x,
          y: head.y + dirRef.current.y,
        };

        if (
          nextHead.x < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_SIZE ||
          prev.some((seg) => seg.x === nextHead.x && seg.y === nextHead.y)
        ) {
          setGameOver(true);
          setIsRunning(false);
          return prev;
        }

        const ateFood = nextHead.x === food.x && nextHead.y === food.y;
        const nextSnake = [nextHead, ...prev];
        if (!ateFood) {
          nextSnake.pop();
        } else {
          setFood(randomFood(nextSnake));
          setScore((s) => {
            const updated = s + 10;
            if (updated > bestScore) {
              setBestScore(updated);
              localStorage.setItem("sangeeta_snake_best", String(updated));
            }
            return updated;
          });
        }
        return nextSnake;
      });
    }, 135);

    return () => clearInterval(timer);
  }, [isRunning, gameOver, food, bestScore]);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Scoreboard */}
      <div className="flex w-full max-w-[320px] items-center justify-between rounded-2xl bg-[#FAF7F2] dark:bg-[#141112] border border-[#E8D5C4] dark:border-[#3A3032] px-4 py-2.5 text-sm">
        <div>
          <span className="text-[#7A6E6F] dark:text-[#A89B9C]">Score: </span>
          <span className="font-bold text-[#231F20] dark:text-[#F5EFE8]">{score}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#B57B5E] dark:text-[#DFAC92] font-semibold">
          <Trophy className="h-4 w-4" />
          Best: {bestScore}
        </div>
      </div>

      {/* Board */}
      <div className="relative rounded-2xl border-2 border-[#E8D5C4] dark:border-[#3A3032] bg-[#1F1A1B] p-2 shadow-inner">
        <div
          className="grid gap-[1px]"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 16px)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 16px)`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.slice(1).some((s) => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`h-4 w-4 rounded-[3px] transition-colors ${
                  isHead
                    ? "bg-[#E5B8A0]"
                    : isBody
                    ? "bg-[#C99A7E]"
                    : isFood
                    ? "bg-emerald-400 rounded-full scale-90"
                    : "bg-[#2A2325]"
                }`}
              />
            );
          })}
        </div>

        {(!isRunning || gameOver) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/70 backdrop-blur-[2px] text-white p-4 text-center">
            {gameOver ? (
              <>
                <p className="font-serif-display text-xl font-semibold mb-1">
                  Game Over!
                </p>
                <p className="text-xs text-[#DFAC92] mb-3">Final Score: {score}</p>
              </>
            ) : (
              <p className="text-sm font-medium mb-3 text-[#F5EFE8]">
                Relax &amp; pass time while you wait
              </p>
            )}
            <button
              onClick={gameOver ? resetGame : () => setIsRunning(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#C99A7E] px-5 py-2 text-sm font-semibold text-white hover:opacity-90 transition"
            >
              <Play className="h-4 w-4" />
              {gameOver ? "Play Again" : score > 0 ? "Resume" : "Start Snake"}
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsRunning((r) => !r)}
          disabled={gameOver}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C8BC] dark:border-[#3A3032] px-4 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40 transition"
        >
          {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isRunning ? "Pause" : "Play"}
        </button>
        <button
          onClick={resetGame}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C8BC] dark:border-[#3A3032] px-4 py-1.5 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>
      </div>

      {/* On-screen D-pad */}
      <div className="grid grid-cols-3 gap-1.5 pt-1">
        <div />
        <button
          onClick={() => changeDirection({ x: 0, y: -1 })}
          aria-label="Move Up"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <div />
        <button
          onClick={() => changeDirection({ x: -1, y: 0 })}
          aria-label="Move Left"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => changeDirection({ x: 0, y: 1 })}
          aria-label="Move Down"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
        <button
          onClick={() => changeDirection({ x: 1, y: 0 })}
          aria-label="Move Right"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <p className="text-[11px] text-[#7A6E6F] dark:text-[#A89B9C]">
        Use keyboard arrows or tap buttons • Just for fun!
      </p>
    </div>
  );
}
