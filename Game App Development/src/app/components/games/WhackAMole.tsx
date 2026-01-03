import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { GameProps, GameUI } from "../GameUI";

export function WhackAMole({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [moleIndex, setMoleIndex] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      setScore(0);
      setTimeLeft(30);
    }
  }, [isActive]);

  useEffect(() => {
    if (isPlaying && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && isPlaying) {
      handleGameOver();
    }
  }, [isPlaying, timeLeft]);

  // Mole movement
  useEffect(() => {
    if (isPlaying && !gameOver) {
      const moveMole = () => {
        const newIndex = Math.floor(Math.random() * 9);
        setMoleIndex(newIndex);
      };
      
      const speed = Math.max(500, 1000 - score * 20); // Get faster
      const interval = setInterval(moveMole, speed);
      
      return () => clearInterval(interval);
    }
  }, [isPlaying, gameOver, score]);

  const handleGameOver = () => {
    setGameOver(true);
    setIsPlaying(false);
    if (score > highScore) setHighScore(score);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setTimeLeft(30);
    setMoleIndex(Math.floor(Math.random() * 9));
  };

  const handleTap = (index: number) => {
    if (!isPlaying || gameOver) return;
    
    if (index === moleIndex) {
      setScore(s => s + 1);
      setMoleIndex(null); // Hide immediately
      // Play sound?
    } else {
      // Penalty?
      setScore(s => Math.max(0, s - 1));
    }
  };

  return (
    <GameUI
      title="Whack-A-Mole"
      instructions="Tap the moles!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#f5d4b8"
      hideHighScore={true}
    >
      <div className="mb-4 text-2xl font-bold text-slate-800">
        Time: {timeLeft}s
      </div>
      
      <div className="grid grid-cols-3 gap-4 p-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="relative h-24 w-24 overflow-hidden rounded-full bg-orange-100 shadow-inner ring-4 ring-orange-200"
            onMouseDown={() => handleTap(i)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: moleIndex === i ? 0 : 100 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="absolute inset-2 rounded-full bg-gradient-to-t from-orange-500 to-orange-300 shadow-lg"
            >
              {/* Eyes */}
              <div className="absolute top-6 left-5 h-3 w-3 rounded-full bg-white">
                <div className="absolute right-0.5 bottom-0.5 h-1.5 w-1.5 rounded-full bg-black" />
              </div>
              <div className="absolute top-6 right-5 h-3 w-3 rounded-full bg-white">
                 <div className="absolute right-0.5 bottom-0.5 h-1.5 w-1.5 rounded-full bg-black" />
              </div>
              {/* Nose */}
              <div className="absolute top-10 left-1/2 h-3 w-4 -translate-x-1/2 rounded-full bg-pink-300" />
            </motion.div>
          </div>
        ))}
      </div>
    </GameUI>
  );
}