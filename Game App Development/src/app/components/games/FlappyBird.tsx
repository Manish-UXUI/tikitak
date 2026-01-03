import { useState, useEffect, useRef } from "react";
import { GameProps, GameUI } from "../GameUI";

export function FlappyBird({ isActive }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // Game State
  const [birdY, setBirdY] = useState(300);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState<{ x: number; topHeight: number }[]>([]);
  
  const gameLoopRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  
  // Constants
  const GRAVITY = 0.6;
  const JUMP_STRENGTH = -8;
  const PIPE_SPEED = 3;
  const PIPE_SPAWN_RATE = 1500; // ms
  const PIPE_GAP = 180;
  const BIRD_SIZE = 30; // visual size
  const BIRD_HITBOX = 20; // collision size
  const PIPE_WIDTH = 60;
  
  useEffect(() => {
    if (!isActive) {
      stopGame();
    }
  }, [isActive]);

  const stopGame = () => {
    setIsPlaying(false);
    setGameOver(false);
    cancelAnimationFrame(gameLoopRef.current);
  };

  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setScore(0);
    setBirdY(300);
    setBirdVelocity(0);
    setPipes([]);
    lastTimeRef.current = Date.now();
    
    // Spawn first pipe
    spawnPipe(400); // Start a bit away
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  };

  const spawnPipe = (offset: number) => {
    const minHeight = 100;
    const maxHeight = 400; // based on container height roughly 600-700
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
    
    setPipes(prev => [...prev, { x: 400 + offset, topHeight }]);
  };

  const gameLoop = () => {
    if (!isPlaying) return;

    // We can't easily use delta time for physics in this simple implementation without glitches
    // so we assume 60fps roughly. For a production game, use delta time.
    
    setBirdY(y => {
       const nextY = y + birdVelocity;
       // Floor collision (approx 600px height)
       if (nextY > 600) return 600; 
       return nextY;
    });

    setBirdVelocity(v => v + GRAVITY);

    setPipes(currentPipes => {
        let newPipes = currentPipes
            .map(p => ({ ...p, x: p.x - PIPE_SPEED }))
            .filter(p => p.x > -100);

        // Spawn new pipes
        const lastPipe = newPipes[newPipes.length - 1];
        if (lastPipe && (400 - lastPipe.x) > 250) { // spacing
            const minHeight = 50;
            const maxHeight = 350;
            const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
            newPipes.push({ x: 500, topHeight });
        }
        
        // Initial spawn if empty (shouldn't happen with logic above but safety)
        if (newPipes.length === 0) {
             newPipes.push({ x: 500, topHeight: 200 });
        }

        return newPipes;
    });
    
    checkCollisions();
    
    if (isPlaying) {
        gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
  };
  
  // Need to use refs for collision checking inside loop to avoid closure staleness?
  // Actually, standard React state in animation frame is tricky due to closures.
  // Best practice: Use Refs for all mutable game state, then sync to State for render.
  // But for this simple task, we can use the "updater" pattern or just Refs.
  // Let's switch to Refs for physics to ensure smoothness and correctness.
  
  // REFACTOR TO REFS FOR PHYSICS
  const birdYRef = useRef(300);
  const birdVelRef = useRef(0);
  const pipesRef = useRef<{ x: number; topHeight: number; passed: boolean }[]>([]);
  const scoreRef = useRef(0);
  const isGameOverRef = useRef(false);

  const startGameRef = () => {
      setIsPlaying(true);
      setGameOver(false);
      setScore(0);
      
      birdYRef.current = 300;
      birdVelRef.current = 0;
      pipesRef.current = [{ x: 500, topHeight: 200, passed: false }];
      scoreRef.current = 0;
      isGameOverRef.current = false;
      
      gameLoopRef.current = requestAnimationFrame(loopRef);
  };

  const loopRef = () => {
      if (isGameOverRef.current) return;

      // Update Bird
      birdVelRef.current += GRAVITY;
      birdYRef.current += birdVelRef.current;

      // Update Pipes
      pipesRef.current.forEach(p => {
          p.x -= PIPE_SPEED;
      });

      // Remove off-screen
      if (pipesRef.current.length > 0 && pipesRef.current[0].x < -100) {
          pipesRef.current.shift();
      }

      // Spawn new
      const lastPipe = pipesRef.current[pipesRef.current.length - 1];
      if (lastPipe && lastPipe.x < 250) { // 500 (start) - 250 (gap)
           const min = 50;
           const max = 350;
           const h = Math.floor(Math.random() * (max - min)) + min;
           pipesRef.current.push({ x: 500, topHeight: h, passed: false });
      }

      // Check Collision
      const birdRect = { 
          t: birdYRef.current, 
          b: birdYRef.current + BIRD_SIZE, 
          l: 50 + 5, // centered horizontally somewhat? let's say bird is at x=50 fixed relative to screen
          r: 50 + BIRD_SIZE - 5 
      };

      // Floor/Ceiling
      if (birdYRef.current > 550 || birdYRef.current < -50) {
          handleCrash();
          return;
      }

      // Pipes
      pipesRef.current.forEach(p => {
          // Pipe Rects
          // Top Pipe
          const topRect = { l: p.x, r: p.x + PIPE_WIDTH, t: 0, b: p.topHeight };
          // Bottom Pipe
          const botRect = { l: p.x, r: p.x + PIPE_WIDTH, t: p.topHeight + PIPE_GAP, b: 600 };

          // Hit?
          if (checkRectCollide(birdRect, topRect) || checkRectCollide(birdRect, botRect)) {
              handleCrash();
              return;
          }
          
          // Score
          if (!p.passed && p.x + PIPE_WIDTH < 50) {
              p.passed = true;
              scoreRef.current += 1;
              setScore(scoreRef.current);
          }
      });
      
      if (!isGameOverRef.current) {
           // Sync to React State for render (throttle this? No, 60fps react render is fine for this simple app)
           setBirdY(birdYRef.current);
           setPipes([...pipesRef.current]); 
           gameLoopRef.current = requestAnimationFrame(loopRef);
      }
  };

  const checkRectCollide = (r1: any, r2: any) => {
      return !(r2.l > r1.r || r2.r < r1.l || r2.t > r1.b || r2.b < r1.t);
  };

  const handleCrash = () => {
      isGameOverRef.current = true;
      setGameOver(true);
      setIsPlaying(false);
      if (scoreRef.current > highScore) setHighScore(scoreRef.current);
      cancelAnimationFrame(gameLoopRef.current);
  };

  const jump = () => {
      if (!isPlaying || gameOver) return;
      birdVelRef.current = JUMP_STRENGTH;
  };

  return (
    <GameUI
      title="Flappy Bird"
      instructions="Tap to fly!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={gameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#b8d4f5"
      hideHighScore={true}
    >
      <div 
        onMouseDown={jump}
        onTouchStart={jump}
        className="relative h-full w-full cursor-pointer overflow-hidden"
        style={{ backgroundColor: '#d4e8ff' }}
      >
        {/* Bird */}
        <div 
            className="absolute left-[50px] z-10 h-[30px] w-[30px] rounded-full shadow-md ring-2"
            style={{ 
              top: birdY, 
              transform: `rotate(${Math.min(birdVelRef.current * 3, 30)}deg)`,
              backgroundColor: '#ffd4a8',
              borderColor: '#4a4034'
            }}
        >
             <div className="absolute right-1 top-1 h-3 w-3 rounded-full bg-white">
                 <div className="absolute right-1 top-1 h-1 w-1 rounded-full bg-black" />
             </div>
             <div className="absolute -right-2 top-4 h-2 w-4 rounded-full ring-1" style={{ backgroundColor: '#ff9090', borderColor: '#4a4034' }} />
        </div>

        {/* Pipes */}
        {pipes.map((p, i) => (
            <div key={i}>
                {/* Top Pipe */}
                <div 
                    className="absolute w-[60px] ring-2"
                    style={{ 
                      left: p.x, 
                      top: 0, 
                      height: p.topHeight, 
                      borderBottomLeftRadius: 8, 
                      borderBottomRightRadius: 8,
                      backgroundColor: '#b8f5d0',
                      borderColor: '#4a4034'
                    }}
                >
                    <div className="absolute bottom-4 left-2 right-2 h-full bg-white/20" />
                    <div className="absolute bottom-0 h-8 w-[64px] -translate-x-[2px] rounded-sm border-2" style={{ backgroundColor: '#b8f5d0', borderColor: '#4a4034' }} />
                </div>
                
                {/* Bottom Pipe */}
                <div 
                    className="absolute w-[60px] ring-2"
                    style={{ 
                      left: p.x, 
                      top: p.topHeight + PIPE_GAP, 
                      bottom: 0, 
                      borderTopLeftRadius: 8, 
                      borderTopRightRadius: 8,
                      backgroundColor: '#b8f5d0',
                      borderColor: '#4a4034'
                    }}
                >
                    <div className="absolute top-4 left-2 right-2 h-full bg-white/20" />
                    <div className="absolute top-0 h-8 w-[64px] -translate-x-[2px] rounded-sm border-2" style={{ backgroundColor: '#b8f5d0', borderColor: '#4a4034' }} />
                </div>
            </div>
        ))}
        
        {/* Ground */}
        <div className="absolute bottom-0 z-20 h-12 w-full border-t-4" style={{ backgroundColor: '#ffe8d4', borderColor: '#8b7a6a' }}>
             <div className="h-full w-full bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#00000010_10px,#00000010_20px)]" />
        </div>
      </div>
    </GameUI>
  );
}