import { useState, useEffect, useRef } from "react";
import { GameProps, GameUI } from "../GameUI";
import { motion, AnimatePresence } from "motion/react";

export function TowerStack({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // Game State
  const [stack, setStack] = useState<{ width: number; x: number }[]>([]);
  const [currentBlock, setCurrentBlock] = useState({ x: 0, width: 200, direction: 1 });
  
  const requestRef = useRef<number>(0);
  const speedRef = useRef(3);
  const widthRef = useRef(200);
  
  const CONTAINER_WIDTH = 300; // Visual width of area

  useEffect(() => {
    if (!isActive) {
      setIsPlaying(false);
      setGameOver(false);
      cancelAnimationFrame(requestRef.current);
    }
  }, [isActive]);

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setStack([]);
    widthRef.current = 150; // Start width
    speedRef.current = 3;
    setCurrentBlock({ x: 0, width: 150, direction: 1 });
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const gameLoop = () => {
    setCurrentBlock(prev => {
      let nextX = prev.x + prev.direction * speedRef.current;
      
      // Bounce
      if (nextX > (CONTAINER_WIDTH / 2) - (prev.width / 2)) {
         nextX = (CONTAINER_WIDTH / 2) - (prev.width / 2);
         prev.direction = -1;
      } else if (nextX < -(CONTAINER_WIDTH / 2) + (prev.width / 2)) {
         nextX = -(CONTAINER_WIDTH / 2) + (prev.width / 2);
         prev.direction = 1;
      }

      return { ...prev, x: nextX };
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const handleTap = () => {
    if (gameOver) return;
    if (!isPlaying) return;

    // Stop block
    const placedX = currentBlock.x;
    const placedWidth = currentBlock.width;
    
    // Check against previous block
    let newWidth = placedWidth;
    let newX = placedX;

    if (stack.length > 0) {
       const prevBlock = stack[stack.length - 1];
       const diff = placedX - prevBlock.x;
       
       // Calculate overlap
       if (Math.abs(diff) >= prevBlock.width) {
          // Missed completely
          handleGameOver();
          return;
       }
       
       // Trim
       newWidth = prevBlock.width - Math.abs(diff);
       // New center is shifted
       newX = prevBlock.x + (diff / 2);
    }

    // Add to stack
    const newStack = [...stack, { width: newWidth, x: newX }];
    setStack(newStack);
    
    // Update Score
    setScore(newStack.length);
    
    // Setup next block
    widthRef.current = newWidth;
    speedRef.current += 0.2; // Increase speed
    setCurrentBlock({ 
        x: -100, // Start from left?
        width: newWidth, 
        direction: 1 
    });
  };

  const handleGameOver = () => {
    setGameOver(true);
    setIsPlaying(false);
    cancelAnimationFrame(requestRef.current);
    if (score > highScore) setHighScore(score);
  };

  return (
    <GameUI
      title="Tower Stack"
      instructions="Stop the block to stack it!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#f5b896"
      hideHighScore={true}
    >
      <div 
        onMouseDown={handleTap}
        onTouchStart={handleTap}
        className="relative flex h-full w-full cursor-pointer flex-col items-center justify-end overflow-hidden pb-20"
        style={{ backgroundColor: '#e8d8f5' }}
      >
         {/* Stack Container */}
         <div className="relative flex w-full flex-col-reverse items-center" style={{ height: '60%' }}>
             {/* Current Moving Block (if playing) */}
             {isPlaying && !gameOver && (
                <div 
                  className="absolute bottom-[calc(100%)] h-12 shadow-lg"
                  style={{ 
                      width: currentBlock.width, 
                      transform: `translateX(${currentBlock.x}px)`,
                      bottom: `${stack.length * 48}px`,
                      backgroundColor: '#f5b8d4',
                  }}
                />
             )}

             {/* Placed Blocks */}
             {stack.map((block, i) => (
                 <div 
                    key={i}
                    className="absolute h-12 opacity-90 ring-2 ring-white/40"
                    style={{ 
                        width: block.width, 
                        transform: `translateX(${block.x}px)`,
                        bottom: `${i * 48}px`,
                        backgroundColor: '#b8d4f5',
                    }}
                 />
             ))}

             {/* Base */}
             <div className="absolute -bottom-12 h-12 w-[150px] blur-sm" style={{ backgroundColor: '#c4b8d4' }} />
         </div>
         
         <div className="absolute bottom-8 text-[#8b7a6a] font-bold">
            TAP TO DROP
         </div>
      </div>
    </GameUI>
  );
}