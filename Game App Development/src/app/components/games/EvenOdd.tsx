import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { GameProps, GameUI } from "../GameUI";
import { Button } from "@/app/components/ui/button";

export function EvenOdd({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [currentNumber, setCurrentNumber] = useState(0);
  const [timeLeft, setTimeLeft] = useState(2000);

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      setScore(0);
    }
  }, [isActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !gameOver) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 0) {
            handleGameOver();
            return 0;
          }
          return prev - 100;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, gameOver]);

  const generateNumber = () => {
    setCurrentNumber(Math.floor(Math.random() * 100) + 1);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setTimeLeft(3000);
    generateNumber();
  };

  const handleAnswer = (isEven: boolean) => {
    if (!isPlaying || gameOver) return;

    const correct = (currentNumber % 2 === 0) === isEven;
    
    if (correct) {
      setScore(s => s + 1);
      setTimeLeft(t => Math.min(t + 1000, 3000));
      generateNumber();
    } else {
      handleGameOver();
    }
  };

  const handleGameOver = () => {
    setGameOver(true);
    setIsPlaying(false);
    if (score > highScore) setHighScore(score);
  };

  return (
    <GameUI
      title="Even or Odd?"
      instructions="Pick the right answer!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#d4ffee"
      hideHighScore={true}
    >
      <div className="flex w-full flex-col items-center gap-12 px-8">
        {isPlaying && (
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div 
                className="h-full bg-teal-500"
                style={{ width: `${(timeLeft / 3000) * 100}%` }}
              />
            </div>
        )}

        <div className="flex h-40 w-40 items-center justify-center rounded-full bg-white shadow-xl ring-8 ring-teal-100">
          <span className="text-6xl font-black text-slate-800">
            {isPlaying ? currentNumber : "?"}
          </span>
        </div>

        <div className="grid w-full grid-cols-2 gap-6">
          <Button
            disabled={!isPlaying}
            onClick={() => handleAnswer(true)}
            className="flex h-32 flex-col items-center justify-center rounded-3xl bg-blue-100 text-blue-600 hover:bg-blue-200 active:scale-95 disabled:opacity-50"
          >
            <span className="text-2xl font-black">EVEN</span>
            <span className="text-sm font-medium opacity-60">2, 4, 6...</span>
          </Button>
          <Button
            disabled={!isPlaying}
            onClick={() => handleAnswer(false)}
            className="flex h-32 flex-col items-center justify-center rounded-3xl bg-purple-100 text-purple-600 hover:bg-purple-200 active:scale-95 disabled:opacity-50"
          >
            <span className="text-2xl font-black">ODD</span>
            <span className="text-sm font-medium opacity-60">1, 3, 5...</span>
          </Button>
        </div>
      </div>
    </GameUI>
  );
}