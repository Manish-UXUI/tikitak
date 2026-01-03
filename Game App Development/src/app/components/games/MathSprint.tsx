import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "motion/react";
import { GameProps, GameUI } from "../GameUI";
import { Check, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";

export function MathSprint({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [problem, setProblem] = useState({ text: "", isTrue: false });
  const [timeLeft, setTimeLeft] = useState(3000);
  const lastUpdateRef = useRef<number>(0);

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      setScore(0);
      setTimeLeft(3000);
    }
  }, [isActive]);

  const generateProblem = () => {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    const isTrue = Math.random() > 0.5;
    const realAns = a + b;
    const displayAns = isTrue ? realAns : realAns + (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 2) + 1);
    
    setProblem({
      text: `${a} + ${b} = ${displayAns}`,
      isTrue
    });
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setTimeLeft(3000);
    generateProblem();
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

  const handleAnswer = (answer: boolean) => {
    if (answer === problem.isTrue) {
      setScore(s => s + 1);
      setTimeLeft(t => Math.min(t + 1000, 3000)); // Bonus time
      generateProblem();
    } else {
      handleGameOver();
    }
  };

  return (
    <GameUI
      title="Math Sprint"
      instructions="Answer as many as you can!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#ffe8b8"
      hideHighScore={true}
    >
      <div className="flex w-full flex-col items-center gap-12 px-8">
        {isPlaying && (
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div 
                className="h-full bg-purple-500"
                style={{ width: `${(timeLeft / 3000) * 100}%` }}
              />
            </div>
        )}

        <div className="flex h-40 w-full items-center justify-center rounded-3xl bg-white shadow-xl">
          <span className="text-5xl font-black text-slate-800">
            {isPlaying ? problem.text : "?"}
          </span>
        </div>

        <div className="grid w-full grid-cols-2 gap-6">
          <Button
            disabled={!isPlaying}
            onClick={() => handleAnswer(false)}
            className="flex h-32 flex-col items-center justify-center rounded-3xl bg-red-100 text-red-500 hover:bg-red-200 active:scale-95 disabled:opacity-50"
          >
            <X size={48} />
            <span className="text-2xl font-bold">FALSE</span>
          </Button>
          <Button
            disabled={!isPlaying}
            onClick={() => handleAnswer(true)}
            className="flex h-32 flex-col items-center justify-center rounded-3xl bg-green-100 text-green-500 hover:bg-green-200 active:scale-95 disabled:opacity-50"
          >
            <Check size={48} />
            <span className="text-2xl font-bold">TRUE</span>
          </Button>
        </div>
      </div>
    </GameUI>
  );
}