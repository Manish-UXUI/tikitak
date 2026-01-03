import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GameProps, GameUI } from "../GameUI";
import { Button } from "@/app/components/ui/button";

export function QuickOrder({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [numbers, setNumbers] = useState<number[]>([]);
  const [nextNumber, setNextNumber] = useState(1);
  const [timeLeft, setTimeLeft] = useState(5000);
  const [level, setLevel] = useState(1);
  const lastUpdateRef = useRef<number>(0);

  // Difficulty config
  const BASE_TIME = 5000;
  const TIME_PER_LEVEL = 2000; // Bonus time when level cleared

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      setScore(0);
      setLevel(1);
      setTimeLeft(BASE_TIME);
      setNumbers([]);
    }
  }, [isActive]);

  const generateLevel = (currentLevel: number) => {
    // Determine how many numbers to show based on level
    // Level 1: 3 numbers
    // Level 2: 4 numbers
    // ...
    // Cap at 9 numbers
    const count = Math.min(currentLevel + 2, 9);
    
    // Generate unique numbers from 1 to 9
    const allNums = Array.from({ length: 9 }, (_, i) => i + 1);
    
    // Shuffle and slice
    const shuffled = allNums.sort(() => Math.random() - 0.5).slice(0, count);
    
    // The user must tap them in ascending order of the SHOWN numbers.
    // Wait, "Ascending Order" usually implies 1, 2, 3... 
    // If we show 2, 5, 8 -> User taps 2, then 5, then 8.
    // Yes, that's better than re-mapping them to 1,2,3 visually if they are actually 2,5,8.
    // But simplest is: Show numbers 1 to N. Shuffle positions.
    // User taps 1, 2, 3... N.
    // Let's go with 1 to N shuffled positions.
    
    const nums = Array.from({ length: count }, (_, i) => i + 1);
    // Shuffle positions (we can just store them in an array and render grid slots)
    // But we want a 3x3 grid. So we need 9 slots. Some are empty.
    
    const gridSlots = Array(9).fill(null).map((_, i) => {
        if (i < count) return i + 1;
        return null;
    });
    
    // Shuffle the grid slots
    const shuffledGrid = gridSlots.sort(() => Math.random() - 0.5);
    
    setNumbers(shuffledGrid as number[]); // Some are null
    setNextNumber(1);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setHighScore(Math.max(score, highScore)); // Keep high score
    setLevel(1);
    setTimeLeft(BASE_TIME);
    generateLevel(1);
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

  const handleTap = (num: number) => {
    if (gameOver) return;

    if (num === nextNumber) {
      // Correct tap
      // Find max number in current set
      const currentMax = numbers.filter(n => n !== null).length;
      
      if (num === currentMax) {
        // Level Complete!
        setScore(s => s + 1);
        setLevel(l => l + 1);
        setTimeLeft(t => Math.min(t + TIME_PER_LEVEL, 10000)); // Cap bonus time
        generateLevel(level + 1);
      } else {
        // Continue level
        setNextNumber(num + 1);
      }
    } else {
      // Wrong tap
      handleGameOver();
    }
  };

  return (
    <GameUI
      title="Quick Order"
      instructions="Tap the numbers in order!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#b8d4f5"
      hideHighScore={true}
    >
      <div className="flex w-full flex-col items-center gap-8 px-8">
        {isPlaying && (
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div 
                className="h-full bg-emerald-500"
                style={{ width: `${(timeLeft / 5000) * 100}%` }}
              />
            </div>
        )}

        {/* 3x3 Grid */}
        <div className="grid aspect-square w-full max-w-sm grid-cols-3 gap-4">
          <AnimatePresence>
            {numbers.map((num, i) => (
               <div key={i} className="relative aspect-square">
                 {num !== null && num >= nextNumber && (
                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleTap(num)}
                      className="flex h-full w-full items-center justify-center rounded-2xl bg-white text-3xl font-black text-slate-800 shadow-[0_4px_0_0_rgba(0,0,0,0.1)] transition-all hover:-translate-y-1 hover:shadow-[0_6px_0_0_rgba(0,0,0,0.1)] active:translate-y-0 active:shadow-none"
                    >
                      {num}
                    </motion.button>
                 )}
               </div>
            ))}
          </AnimatePresence>
        </div>
        
        {isPlaying && (
            <div className="text-xl font-bold text-slate-400">
                Find: <span className="text-4xl text-slate-800">{nextNumber}</span>
            </div>
        )}
      </div>
    </GameUI>
  );
}