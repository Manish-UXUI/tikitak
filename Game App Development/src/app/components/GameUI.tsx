import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/app/components/ui/button";

export interface GameProps {
  isActive: boolean;
  onScore?: (score: number) => void;
}

export function GameUI({
  title,
  score,
  highScore,
  isPlaying,
  onStart,
  onReset,
  children,
  gameOver,
  instructions,
  accentColor = "#f5b896",
  className = "",
  hideHighScore = false,
  scoreLabel,
}: {
  title: string;
  score: number;
  highScore: number;
  isPlaying: boolean;
  onStart: () => void;
  onReset: () => void;
  children: React.ReactNode;
  gameOver: boolean;
  instructions: string;
  accentColor?: string;
  className?: string;
  hideHighScore?: boolean;
  scoreLabel?: string;
}) {
  return (
    <div className={`relative flex h-full w-full flex-col overflow-hidden font-sans text-[#4a4034] ${className}`}>
      {/* Header */}
      <div className="absolute top-0 z-20 flex w-full items-center justify-between bg-white/40 p-6 px-8 backdrop-blur-sm rounded-b-3xl">
        <div>
          <h2 className="text-xl font-black tracking-tight text-[#4a4034]">
            {title}
          </h2>
          <p className="text-xs font-medium text-[#8b7a6a]">{instructions}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {!hideHighScore && (
            <div 
              className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs shadow-md"
              style={{ backgroundColor: accentColor, color: '#4a4034' }}
            >
              <Trophy size={12} />
              <span>TOP {highScore}</span>
            </div>
          )}
          <div className="text-3xl font-black text-[#4a4034]">{scoreLabel ? `${scoreLabel}: ${score}` : score}</div>
        </div>
      </div>

      {/* Game Area */}
      <div className="relative flex h-full w-full flex-col items-center justify-center">
        {children}
      </div>

      {/* Overlay for Start/Game Over */}
      <AnimatePresence>
        {(!isPlaying || gameOver) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/50 p-6 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex w-full max-w-xs flex-col items-center rounded-3xl bg-white/90 p-8 text-center shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
            >
              <div 
                className="mb-6 flex h-20 w-20 items-center justify-center rounded-full shadow-md"
                style={{ backgroundColor: accentColor }}
              >
                {gameOver ? (
                   <RotateCcw size={40} className="text-[#4a4034]" />
                ) : (
                   <Play size={40} className="ml-1 text-[#4a4034]" />
                )}
              </div>
              
              <h4 className="mb-1 text-sm font-bold uppercase tracking-wider text-[#8b7a6a]">
                {title}
              </h4>

              <h3 className="mb-2 text-2xl font-black text-[#4a4034]">
                {gameOver ? "Game Over" : "Ready?"}
              </h3>
              
              {gameOver && (
                <div className="mb-6 text-center">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8b7a6a]">Final Score</p>
                  <p className="text-5xl font-black" style={{ color: accentColor }}>{score}</p>
                </div>
              )}

              <Button
                size="lg"
                onClick={gameOver ? onReset : onStart}
                onTouchStart={(e) => {
                  e.preventDefault();
                  (gameOver ? onReset : onStart)();
                }}
                className="w-full rounded-2xl text-lg shadow-md transition-transform active:scale-95 border-0"
                style={{ backgroundColor: accentColor, color: '#4a4034' }}
              >
                {gameOver ? "Try Again" : "Play Now"}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}