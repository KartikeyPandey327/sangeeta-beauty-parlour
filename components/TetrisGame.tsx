"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Trophy,
} from "lucide-react";

const COLS = 10;
const ROWS = 16;

const SHAPES: { shape: number[][]; color: string }[] = [
  { shape: [[1, 1, 1, 1]], color: "#E5B8A0" }, // I
  {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: "#F3D39C",
  }, // O
  {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    color: "#C99A7E",
  }, // T
  {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    color: "#A3C9A8",
  }, // J
  {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    color: "#9BB7D4",
  }, // L
  {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    color: "#E39B9B",
  }, // S
  {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    color: "#C4A7E7",
  }, // Z
];

type Board = (string | null)[][];

function createEmptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

function randomPiece() {
  const item = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return {
    shape: item.shape.map((r) => [...r]),
    color: item.color,
    x: Math.floor(COLS / 2) - Math.ceil(item.shape[0].length / 2),
    y: 0,
  };
}

function rotateMatrix(matrix: number[][]): number[][] {
  return matrix[0].map((_, idx) => matrix.map((row) => row[idx]).reverse());
}

export default function TetrisGame() {
  const [board, setBoard] = useState<Board>(createEmptyBoard);
  const [piece, setPiece] = useState(randomPiece);
  const [isRunning, setIsRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("sangeeta_tetris_best");
    if (saved) setBestScore(Number(saved) || 0);
  }, []);

  const canPlace = useCallback(
    (shape: number[][], offsetX: number, offsetY: number, currentBoard: Board) => {
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (!shape[r][c]) continue;
          const x = offsetX + c;
          const y = offsetY + r;
          if (x < 0 || x >= COLS || y >= ROWS) return false;
          if (y >= 0 && currentBoard[y][x] !== null) return false;
        }
      }
      return true;
    },
    []
  );

  const lockPiece = useCallback(
    (p: typeof piece, currentBoard: Board) => {
      const nextBoard = currentBoard.map((row) => [...row]);
      for (let r = 0; r < p.shape.length; r++) {
        for (let c = 0; c < p.shape[r].length; c++) {
          if (p.shape[r][c]) {
            const y = p.y + r;
            const x = p.x + c;
            if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
              nextBoard[y][x] = p.color;
            }
          }
        }
      }

      // Clear full lines
      const filtered = nextBoard.filter((row) => row.some((cell) => cell === null));
      const cleared = ROWS - filtered.length;
      while (filtered.length < ROWS) {
        filtered.unshift(Array(COLS).fill(null));
      }

      if (cleared > 0) {
        const points = cleared * 100;
        setScore((s) => {
          const updated = s + points;
          if (updated > bestScore) {
            setBestScore(updated);
            localStorage.setItem("sangeeta_tetris_best", String(updated));
          }
          return updated;
        });
      }

      const nextPiece = randomPiece();
      if (!canPlace(nextPiece.shape, nextPiece.x, nextPiece.y, filtered)) {
        setBoard(filtered);
        setGameOver(true);
        setIsRunning(false);
        return;
      }

      setBoard(filtered);
      setPiece(nextPiece);
    },
    [bestScore, canPlace]
  );

  const move = useCallback(
    (dx: number, dy: number) => {
      if (!isRunning || gameOver) return;
      if (canPlace(piece.shape, piece.x + dx, piece.y + dy, board)) {
        setPiece((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
      } else if (dy === 1) {
        lockPiece(piece, board);
      }
    },
    [isRunning, gameOver, piece, board, canPlace, lockPiece]
  );

  const rotate = useCallback(() => {
    if (!isRunning || gameOver) return;
    const rotated = rotateMatrix(piece.shape);
    if (canPlace(rotated, piece.x, piece.y, board)) {
      setPiece((p) => ({ ...p, shape: rotated }));
    }
  }, [isRunning, gameOver, piece, board, canPlace]);

  const resetGame = useCallback(() => {
    setBoard(createEmptyBoard());
    setPiece(randomPiece());
    setScore(0);
    setGameOver(false);
    setIsRunning(true);
  }, []);

  useEffect(() => {
    if (!isRunning || gameOver) return;
    const timer = setInterval(() => {
      move(0, 1);
    }, 520);
    return () => clearInterval(timer);
  }, [isRunning, gameOver, move]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!isRunning) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "ArrowLeft") move(-1, 0);
      if (e.key === "ArrowRight") move(1, 0);
      if (e.key === "ArrowDown") move(0, 1);
      if (e.key === "ArrowUp") rotate();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isRunning, move, rotate]);

  // Merge active piece for rendering
  const displayBoard = board.map((row) => [...row]);
  if (!gameOver) {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          const y = piece.y + r;
          const x = piece.x + c;
          if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
            displayBoard[y][x] = piece.color;
          }
        }
      }
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-[260px] items-center justify-between rounded-2xl bg-[#FAF7F2] dark:bg-[#141112] border border-[#E8D5C4] dark:border-[#3A3032] px-4 py-2.5 text-sm">
        <div>
          <span className="text-[#7A6E6F] dark:text-[#A89B9C]">Score: </span>
          <span className="font-bold text-[#231F20] dark:text-[#F5EFE8]">{score}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#B57B5E] dark:text-[#DFAC92] font-semibold">
          <Trophy className="h-4 w-4" />
          Best: {bestScore}
        </div>
      </div>

      <div className="relative rounded-2xl border-2 border-[#E8D5C4] dark:border-[#3A3032] bg-[#1F1A1B] p-2 shadow-inner">
        <div
          className="grid gap-[1px]"
          style={{
            gridTemplateColumns: `repeat(${COLS}, 18px)`,
            gridTemplateRows: `repeat(${ROWS}, 18px)`,
          }}
        >
          {displayBoard.flatMap((row, r) =>
            row.map((cell, c) => (
              <div
                key={`${r}-${c}`}
                className="h-[18px] w-[18px] rounded-[3px]"
                style={{
                  backgroundColor: cell || "#2A2325",
                }}
              />
            ))
          )}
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
                Classic block puzzle while you wait
              </p>
            )}
            <button
              onClick={gameOver ? resetGame : () => setIsRunning(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#C99A7E] px-5 py-2 text-sm font-semibold text-white hover:opacity-90 transition"
            >
              <Play className="h-4 w-4" />
              {gameOver ? "Play Again" : score > 0 ? "Resume" : "Start Tetris"}
            </button>
          </div>
        )}
      </div>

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

      {/* Touch Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => move(-1, 0)}
          aria-label="Move Left"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => move(0, 1)}
          aria-label="Move Down"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
        <button
          onClick={rotate}
          aria-label="Rotate Piece"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8D5C4] dark:bg-[#C99A7E]/30 active:scale-95 transition"
        >
          <RotateCw className="h-4 w-4" />
        </button>
        <button
          onClick={() => move(1, 0)}
          aria-label="Move Right"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE7DF] dark:bg-[#2A2325] active:scale-95 transition"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <p className="text-[11px] text-[#7A6E6F] dark:text-[#A89B9C]">
        Up Arrow = Rotate • Left/Right/Down = Move • Just for fun!
      </p>
    </div>
  );
}
