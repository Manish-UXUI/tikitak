import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "motion/react";
import { GameProps, GameUI } from "../GameUI";

export function TapTheDot({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [size, setSize] = useState(80);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [timeLeft, setTimeLeft] = useState(3000); // ms
  const lastUpdateRef = useRef<number>(0);

  // Reset when swiped away
  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      setScore(0);
      setTimeLeft(3000);
    }
  }, [isActive]);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setTimeLeft(3000);
    moveDot();
    lastUpdateRef.current = Date.now();
    requestAnimationFrame(gameLoop);
  };

  const gameLoop = () => {
    if (!isPlaying || gameOver) return;
    
    const now = Date.now();
    const delta = now - lastUpdateRef.current;
    lastUpdateRef.current = now;

    setTimeLeft((prev) => {
      const newTime = prev - delta;
      if (newTime <= 0) {
        handleGameOver();
        return 0;
      }
      return newTime;
    });

    if (!gameOver) {
       requestAnimationFrame(gameLoop);
    }
  };

  const handleGameOver = () => {
    setGameOver(true);
    setIsPlaying(false);
    if (score > highScore) setHighScore(score);
  };

  const moveDot = () => {
    if (containerRef.current) {
      const { width, height } = containerRef.current.getBoundingClientRect();
      // Keep within padding
      const maxX = width - size - 40;
      const maxY = height - size - 100; // Account for UI
      const x = Math.random() * maxX + 20;
      const y = Math.random() * maxY + 80;
      setPosition({ x, y });
    }
  };

  const handleTap = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isPlaying || gameOver) return;

    setScore((s) => s + 1);
    // Add time bonus, clamp to max
    setTimeLeft((t) => Math.min(t + 1000, 3000));
    // Shrink slightly as score goes up to make it harder
    setSize((s) => Math.max(40, 80 - score));
    moveDot();
  };

  return (
    <GameUI
      title="Tap The Dot"
      instructions="Tap the dot before time runs out!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#ffb3b3"
      hideHighScore={true}
    >
      <div 
        ref={containerRef} 
        className="relative h-full w-full touch-none"
      >
        {isPlaying && (
          <div className="absolute top-2 left-0 right-0 px-8">
            <div className="h-4 w-full overflow-hidden rounded-full bg-white/50">
              <motion.div 
                className="h-full rounded-full"
                style={{ width: `${(timeLeft / 3000) * 100}%`, backgroundColor: '#ffb3b3' }}
              />
            </div>
          </div>
        )}

        {isPlaying && !gameOver && (
          <motion.button
            className="absolute rounded-full shadow-lg ring-4 ring-white/60 active:scale-90"
            style={{
              width: size,
              height: size,
              left: position.x,
              top: position.y,
              backgroundColor: '#ffb3b3',
            }}
            onTouchStart={handleTap}
            onMouseDown={handleTap}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
      </div>
    </GameUI>
  );
}