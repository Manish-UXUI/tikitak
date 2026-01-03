import { useState, useEffect, useRef } from "react";
import { GameProps, GameUI } from "../GameUI";
import { Zap, AlertCircle } from "lucide-react";

export function ReactionTime({ isActive }: GameProps) {
  const [gameState, setGameState] = useState<"idle" | "waiting" | "ready" | "result" | "early" | "slow">("idle");
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [score, setScore] = useState(0); // Consecutive successes
  const [highScore, setHighScore] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const canTapToContinueRef = useRef(false);
  const canTapWaitingRef = useRef(false);

  useEffect(() => {
    if (!isActive) {
      resetGame();
    }
    return () => clearPendingTimeout();
  }, [isActive]);

  const clearPendingTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const resetGame = () => {
    clearPendingTimeout();
    setGameState("idle");
    setScore(0);
    setReactionTime(0);
  };

  const startGame = () => {
    setGameState("waiting");
    setReactionTime(0);
    // Score resets only on full game over/reset, not between rounds if successful
    if (gameState === "early" || gameState === "slow" || gameState === "idle") {
       setScore(0);
    }
    
    // Lock input immediately when entering waiting state
    canTapWaitingRef.current = false;
    
    // Unlock after 500ms to prevent tap-through from "continue" button
    setTimeout(() => {
      canTapWaitingRef.current = true;
    }, 500);
    
    const delay = Math.random() * 3000 + 1500; // 1.5s to 4.5s
    clearPendingTimeout();
    timeoutRef.current = setTimeout(() => {
      setGameState("ready");
      setStartTime(Date.now());
    }, delay);
  };

  const handleTap = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (gameState === "waiting") {
      // Only allow tap if lock is released (prevents tap-through from continue button)
      if (!canTapWaitingRef.current) return;
      
      // Too early
      clearPendingTimeout();
      setGameState("early");
      if (score > highScore) setHighScore(score);
      canTapToContinueRef.current = false;
      canTapWaitingRef.current = false;
    } else if (gameState === "ready") {
      // Success - record reaction time
      const time = Date.now() - startTime;
      setReactionTime(time);
      
      // Lock input immediately to prevent tap-through
      canTapToContinueRef.current = false;
      canTapWaitingRef.current = false;
      
      if (time > 1000) {
          // Too slow (allow 1s max)
          setGameState("slow");
          if (score > highScore) setHighScore(score);
      } else {
          setGameState("result");
          setScore(s => s + 1);
          if (score + 1 > highScore) setHighScore(score + 1);
          
          // Unlock after 500ms to allow "tap to continue"
          setTimeout(() => {
            canTapToContinueRef.current = true;
          }, 500);
      }
    } else if (gameState === "result") {
      // Only allow tap to continue if lock is released
      if (canTapToContinueRef.current) {
        canTapToContinueRef.current = false;
        startGame();
      }
    }
  };

  const getBackgroundColor = () => {
    switch (gameState) {
      case "waiting": return "#ffb8b8";
      case "ready": return "#b8f5d0";
      case "early": return "#ffd4a8";
      case "slow": return "#d4d4d4";
      case "result": return "#b8d4f5";
      default: return "#fef8f0";
    }
  };

  const getMessage = () => {
    switch (gameState) {
      case "waiting": return "Wait for Green...";
      case "ready": return "TAP NOW!";
      case "early": return "Too Early!";
      case "slow": return "Too Slow!";
      case "result": return `${reactionTime}ms`;
      default: return "Tap to Start";
    }
  };

  const isGameOver = gameState === "early" || gameState === "slow";

  return (
    <GameUI
      title="Reaction Time"
      instructions="Tap when the screen turns green!"
      score={reactionTime}
      highScore={highScore}
      isPlaying={gameState !== "idle" && !isGameOver}
      gameOver={isGameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#ffb8b8"
      hideHighScore={true}
      scoreLabel={reactionTime > 0 ? "Last" : ""}
    >
      <div 
        onMouseDown={handleTap}
        onTouchStart={handleTap}
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center transition-colors duration-100"
        style={{ backgroundColor: getBackgroundColor() }}
      >
        <div className="flex flex-col items-center gap-4 p-8 text-center">
            {gameState === "waiting" && <AlertCircle size={80} className="text-[#4a4034] opacity-50" />}
            {gameState === "ready" && <Zap size={80} className="text-[#4a4034]" />}
            
            <h2 className="text-5xl font-black text-[#4a4034] drop-shadow-sm">
                {getMessage()}
            </h2>
            
            {gameState === "result" && (
                <p className="mt-4 text-[#8b7a6a] animate-pulse">Tap to continue</p>
            )}
            
            {gameState === "idle" && (
                <p className="text-[#8b7a6a]">Tap "Play Now" to begin</p>
            )}
        </div>
      </div>
    </GameUI>
  );
}