import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { GameProps, GameUI } from "../GameUI";
import { Button } from "@/app/components/ui/button";
import { Check, X } from "lucide-react";

export function ColorTruth({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(2000);
  const [currentRound, setCurrentRound] = useState<{
    text: string;
    color: string;
    questionType: "text" | "color";
    isTrue: boolean;
  } | null>(null);

  const colors = [
    { name: "RED", value: "text-red-500" },
    { name: "BLUE", value: "text-blue-500" },
    { name: "GREEN", value: "text-green-500" },
    { name: "YELLOW", value: "text-yellow-500" },
  ];

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      setScore(0);
    }
  }, [isActive]);

  // Timer loop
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

  const generateRound = () => {
    const textObj = colors[Math.floor(Math.random() * colors.length)];
    const colorObj = colors[Math.floor(Math.random() * colors.length)];
    const questionType = Math.random() > 0.5 ? "text" : "color";
    
    // Determine if it should be true or false (50/50)
    const shouldBeTrue = Math.random() > 0.5;
    
    // Construct the query
    // e.g. Question: "Is text RED?" 
    // If shouldBeTrue, we make sure textObj.name IS "RED"
    // If !shouldBeTrue, we make sure textObj.name IS NOT "RED"
    
    let targetName = "";
    
    if (questionType === "text") {
        if (shouldBeTrue) {
            targetName = textObj.name;
        } else {
            // Pick a wrong name
            const wrong = colors.find(c => c.name !== textObj.name)!;
            targetName = wrong.name;
        }
    } else {
        if (shouldBeTrue) {
            targetName = colorObj.name;
        } else {
             const wrong = colors.find(c => c.name !== colorObj.name)!;
            targetName = wrong.name;
        }
    }

    return {
        text: textObj.name,
        color: colorObj.value,
        targetName,
        questionType,
        isTrue: shouldBeTrue
    };
  };

  const [roundData, setRoundData] = useState<any>(null);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setTimeLeft(3000); // Start with 3s
    setRoundData(generateRound());
  };

  const handleAnswer = (ans: boolean) => {
    if (!isPlaying || gameOver) return;

    if (ans === roundData.isTrue) {
      setScore(s => s + 1);
      setTimeLeft(t => Math.min(t + 1000, 3000)); // Add time
      setRoundData(generateRound());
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
      title="True Colors"
      instructions="Match color name to actual color!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#ffd4e8"
      hideHighScore={true}
    >
      <div className="flex w-full flex-col items-center gap-8 px-6">
        {isPlaying && (
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div 
                className="h-full bg-pink-500"
                style={{ width: `${(timeLeft / 3000) * 100}%` }}
              />
            </div>
        )}

        {roundData && isPlaying && (
            <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-8 shadow-xl">
                <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                    {roundData.questionType === "text" ? "Does the text say..." : "Is the color..."}
                </p>
                <h3 className={`text-6xl font-black ${roundData.color}`}>
                    {roundData.text}
                </h3>
                <p className="text-2xl font-bold text-slate-800">
                    {roundData.targetName}?
                </p>
            </div>
        )}

        <div className="grid w-full grid-cols-2 gap-6">
           <Button
            disabled={!isPlaying}
            onClick={() => handleAnswer(false)}
            className="flex h-32 flex-col items-center justify-center rounded-3xl bg-red-100 text-red-500 hover:bg-red-200 active:scale-95 disabled:opacity-50"
          >
            <X size={48} />
            <span className="text-2xl font-bold">NO</span>
          </Button>
          <Button
            disabled={!isPlaying}
            onClick={() => handleAnswer(true)}
            className="flex h-32 flex-col items-center justify-center rounded-3xl bg-green-100 text-green-500 hover:bg-green-200 active:scale-95 disabled:opacity-50"
          >
            <Check size={48} />
            <span className="text-2xl font-bold">YES</span>
          </Button>
        </div>
      </div>
    </GameUI>
  );
}