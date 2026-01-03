import { useState, useEffect, useRef } from "react";
import { GameProps, GameUI } from "../GameUI";
import { Car, AlertTriangle } from "lucide-react";

export function CosmicDodger({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // 0 = Left, 1 = Center, 2 = Right
  const [lane, setLane] = useState(1);
  const [obstacles, setObstacles] = useState<{ lane: number; y: number }[]>([]);
  
  const requestRef = useRef<number>(0);
  const speedRef = useRef(5);
  const scoreRef = useRef(0);
  const lastSpawnRef = useRef(0);

  useEffect(() => {
    if (!isActive) {
      stopGame();
    }
  }, [isActive]);

  const stopGame = () => {
    setIsPlaying(false);
    setGameOver(false);
    cancelAnimationFrame(requestRef.current);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    scoreRef.current = 0;
    setLane(1);
    setObstacles([]);
    speedRef.current = 5;
    lastSpawnRef.current = 0;
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const gameLoop = () => {
    setObstacles(prev => {
        // Move obstacles
        let next = prev.map(o => ({ ...o, y: o.y + speedRef.current })).filter(o => o.y < 800);
        
        // Spawn new
        if (Date.now() - lastSpawnRef.current > (1500 - (speedRef.current * 50))) {
            const spawnLane = Math.floor(Math.random() * 3);
            next.push({ lane: spawnLane, y: -100 });
            lastSpawnRef.current = Date.now();
        }
        
        return next;
    });

    // Score & Difficulty
    scoreRef.current += 0.05;
    setScore(Math.floor(scoreRef.current));
    speedRef.current = 5 + (scoreRef.current / 500); // Slowly increase speed

    // Collision Check needs to happen with latest state
    // Ideally use refs for lane, but let's try to use the functional update or check in render?
    // Actually, checking collision in render loop is bad practice but works for simple games if we force update.
    // Better: use a ref for lane.
    
    requestRef.current = requestAnimationFrame(gameLoop);
  };

  // Ref for collision
  const laneRef = useRef(1);
  useEffect(() => { laneRef.current = lane; }, [lane]);

  // Collision Effect
  useEffect(() => {
     if (!isPlaying) return;
     
     // Check collision
     const playerY = 550; // Fixed player Y
     const hit = obstacles.some(obs => {
         return obs.lane === laneRef.current && obs.y > 500 && obs.y < 600;
     });

     if (hit) {
         handleGameOver();
     }
  }, [obstacles, isPlaying]);

  const handleGameOver = () => {
    setGameOver(true);
    setIsPlaying(false);
    cancelAnimationFrame(requestRef.current);
    if (Math.floor(scoreRef.current) > highScore) setHighScore(Math.floor(scoreRef.current));
  };

  const moveLeft = (e: any) => {
      e.stopPropagation();
      setLane(l => Math.max(0, l - 1));
  };

  const moveRight = (e: any) => {
      e.stopPropagation();
      setLane(l => Math.min(2, l + 1));
  };

  return (
    <GameUI
      title="Cosmic Dodger"
      instructions="Tilt or tap to dodge asteroids!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#d4b8f5"
      hideHighScore={true}
    >
      <div className="relative h-full w-full overflow-hidden bg-slate-900">
          {/* Lanes */}
          <div className="absolute inset-0 flex">
              <div className="h-full flex-1 border-r border-slate-800/50" />
              <div className="h-full flex-1 border-r border-slate-800/50" />
              <div className="h-full flex-1" />
          </div>

          {/* Starfield / Particles */}
          <div className="absolute inset-0 opacity-20">
              {[...Array(20)].map((_, i) => (
                  <div 
                    key={i}
                    className="absolute h-1 w-1 rounded-full bg-white"
                    style={{ 
                        left: `${Math.random() * 100}%`, 
                        top: `${Math.random() * 100}%` 
                    }} 
                  />
              ))}
          </div>

          {/* Player */}
          <div 
             className="absolute bottom-20 transition-all duration-200 ease-out"
             style={{ 
                 left: `${(lane * 33.33) + 16.66}%`, 
                 transform: 'translateX(-50%)' 
             }}
          >
              <div className="flex h-16 w-10 items-center justify-center rounded-lg bg-violet-500 shadow-[0_0_15px_rgba(139,92,246,0.6)]">
                 <Car className="text-white" />
              </div>
              <div className="mt-2 h-4 w-10 rounded-full bg-violet-500/30 blur-md" />
          </div>

          {/* Obstacles */}
          {obstacles.map((obs, i) => (
              <div 
                key={i}
                className="absolute"
                style={{ 
                    left: `${(obs.lane * 33.33) + 16.66}%`, 
                    top: obs.y,
                    transform: 'translateX(-50%)' 
                }}
              >
                 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500 shadow-lg">
                    <AlertTriangle size={24} className="text-white" />
                 </div>
              </div>
          ))}

          {/* Controls Overlay */}
          <div className="absolute inset-0 z-10 flex">
              <div 
                className="h-full flex-1 active:bg-white/5" 
                onMouseDown={moveLeft}
                onTouchStart={moveLeft}
              />
              <div 
                className="h-full flex-1 active:bg-white/5" 
                onMouseDown={moveRight}
                onTouchStart={moveRight}
              />
          </div>
      </div>
    </GameUI>
  );
}