import { useState, useEffect } from "react";
import { GameProps, GameUI } from "../GameUI";
import { X, Circle, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

type Player = "X" | "O" | null;

export function TicTacToe({ isActive }: GameProps) {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true); // Player is always X
  const [winner, setWinner] = useState<Player | "Draw" | null>(null);
  const [score, setScore] = useState(0); // Wins
  const [aiScore, setAiScore] = useState(0); // Losses/AI Wins
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setScore(0);
      setAiScore(0);
      resetGame();
      setIsPlaying(false);
    }
  }, [isActive]);

  // AI Turn
  useEffect(() => {
    if (!isPlayerTurn && !winner && isPlaying) {
      const timer = setTimeout(() => {
        makeAiMove();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, winner, isPlaying]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setIsPlayerTurn(true);
    setIsGameOver(false);
    setIsPlaying(false); // Reset to idle if called directly? No, see below.
  };

  const startGame = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setIsPlayerTurn(true);
    setIsGameOver(false);
    setIsPlaying(true);
  };

  const handleTap = (index: number) => {
    if (board[index] || winner || !isPlayerTurn || !isPlaying) return;

    const newBoard = [...board];
    newBoard[index] = "X";
    setBoard(newBoard);
    
    checkWinner(newBoard, "X");
    setIsPlayerTurn(false);
  };

  const makeAiMove = () => {
    // Simple AI: 1. Win, 2. Block, 3. Center, 4. Random
    const available = board.map((val, idx) => val === null ? idx : null).filter((val) => val !== null) as number[];
    
    if (available.length === 0) return;

    let move = -1;

    // 1. Try to win
    move = findWinningMove(board, "O", available);
    
    // 2. Block player
    if (move === -1) {
      move = findWinningMove(board, "X", available);
    }

    // 3. Take center
    if (move === -1 && available.includes(4)) {
      move = 4;
    }

    // 4. Random
    if (move === -1) {
      const randomIndex = Math.floor(Math.random() * available.length);
      move = available[randomIndex];
    }

    const newBoard = [...board];
    newBoard[move] = "O";
    setBoard(newBoard);
    
    checkWinner(newBoard, "O");
    setIsPlayerTurn(true);
  };

  const findWinningMove = (currentBoard: Player[], player: "X" | "O", available: number[]) => {
    for (let i of available) {
      const tempBoard = [...currentBoard];
      tempBoard[i] = player;
      if (calculateWinner(tempBoard)) return i;
    }
    return -1;
  };

  const checkWinner = (currentBoard: Player[], lastPlayer: "X" | "O") => {
    const win = calculateWinner(currentBoard);
    if (win) {
      setWinner(win);
      if (win === "X") setScore(s => s + 1);
      else setAiScore(s => s + 1);
      
      // Delay game over screen slightly to show result
      setTimeout(() => setIsGameOver(true), 1000);
      
    } else if (!currentBoard.includes(null)) {
      setWinner("Draw");
      setTimeout(() => setIsGameOver(true), 1000);
    }
  };

  const calculateWinner = (squares: Player[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  return (
    <GameUI
      title="Tic Tac Toe"
      instructions="Beat the AI!"
      score={score}
      highScore={highScore}
      isPlaying={isPlaying}
      gameOver={isGameOver}
      onStart={startGame}
      onReset={startGame}
      accentColor="#b8f5e8"
      hideHighScore={true}
    >
      <div className="flex h-full w-full flex-col items-center justify-center" style={{ backgroundColor: '#d4f5e8' }}>
         
         {/* Score Board */}
         <div className="mb-8 flex gap-8">
            <div 
              className="flex flex-col items-center rounded-2xl px-6 py-3 shadow-md transition-all"
              style={{ 
                backgroundColor: isPlayerTurn && !winner ? '#b8e8d4' : 'white',
                border: isPlayerTurn && !winner ? '3px solid #80d4b8' : '3px solid transparent'
              }}
            >
                <span className="text-xs font-bold text-[#8b7a6a]">YOU (X)</span>
                <span className="text-2xl font-black text-[#4a4034]">{score}</span>
            </div>
            <div 
              className="flex flex-col items-center rounded-2xl px-6 py-3 shadow-md transition-all"
              style={{ 
                backgroundColor: !isPlayerTurn && !winner ? '#ffb8b8' : 'white',
                border: !isPlayerTurn && !winner ? '3px solid #ff9090' : '3px solid transparent'
              }}
            >
                <span className="text-xs font-bold text-[#8b7a6a]">CPU (O)</span>
                <span className="text-2xl font-black text-[#4a4034]">{aiScore}</span>
            </div>
         </div>

         {/* Grid */}
         <div className="grid grid-cols-3 gap-3 rounded-3xl p-3 shadow-lg" style={{ backgroundColor: '#c4d4e8' }}>
             {board.map((cell, i) => (
                 <motion.button
                    key={i}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleTap(i)}
                    className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/90 shadow-sm sm:h-24 sm:w-24"
                 >
                    {cell === "X" && <X size={48} className="text-[#80d4b8]" strokeWidth={3} />}
                    {cell === "O" && <Circle size={40} className="text-[#ff9090]" strokeWidth={3} />}
                 </motion.button>
             ))}
         </div>

         {/* Result Message (Only for animation before GameUI overlay) */}
         <div className="mt-8 h-12">
             {winner && !isGameOver && (
                 <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-2 rounded-full px-6 py-2 shadow-lg"
                    style={{ backgroundColor: '#4a4034' }}
                 >
                     {winner === "X" && <span className="font-bold text-[#80d4b8]">YOU WON!</span>}
                     {winner === "O" && <span className="font-bold text-[#ff9090]">CPU WON!</span>}
                     {winner === "Draw" && <span className="font-bold text-[#c4d4e8]">DRAW!</span>}
                 </motion.div>
             )}
             {!winner && isPlayerTurn && isPlaying && (
                 <span className="text-[#8b7a6a] animate-pulse">Your Turn</span>
             )}
             {!winner && !isPlayerTurn && isPlaying && (
                 <span className="text-[#8b7a6a]">Thinking...</span>
             )}
         </div>
      </div>
    </GameUI>
  );
}