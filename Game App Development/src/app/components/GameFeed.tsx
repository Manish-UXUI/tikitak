import { useState, useRef, useEffect } from "react";
import { TapTheDot } from "./games/TapTheDot";
import { ReactionTime } from "./games/ReactionTime";
import { QuickOrder } from "./games/QuickOrder";
import { MathSprint } from "./games/MathSprint";
import { WhackAMole } from "./games/WhackAMole";
import { FlappyBird } from "./games/FlappyBird";
import { TowerStack } from "./games/TowerStack";
import { CosmicDodger } from "./games/CosmicDodger";
import { TicTacToe } from "./games/TicTacToe";
import { ColorTruth } from "./games/ColorTruth";
import { EvenOdd } from "./games/EvenOdd";
import { ArrowBigDown } from "lucide-react";
import { motion } from "motion/react";

const GAMES = [
  { id: "tap-dot", component: TapTheDot, color: "bg-[#ffd4d4]" },
  { id: "tower", component: TowerStack, color: "bg-[#ffe4c4]" },
  { id: "reaction", component: ReactionTime, color: "bg-[#ffd9e8]" },
  { id: "tictactoe", component: TicTacToe, color: "bg-[#d4f5e8]" },
  { id: "quick-order", component: QuickOrder, color: "bg-[#d4f0ff]" },
  { id: "cosmic", component: CosmicDodger, color: "bg-[#e8d4ff]" },
  { id: "math", component: MathSprint, color: "bg-[#ffe8d4]" },
  { id: "mole", component: WhackAMole, color: "bg-[#fff4d4]" },
  { id: "flappy", component: FlappyBird, color: "bg-[#d4e8ff]" },
  { id: "color", component: ColorTruth, color: "bg-[#ffd4e8]" },
  { id: "even-odd", component: EvenOdd, color: "bg-[#d4ffee]" },
];

// Create enough copies for infinite scroll
const INFINITE_GAMES = [...GAMES, ...GAMES, ...GAMES, ...GAMES, ...GAMES];

export function GameFeed() {
  const [activeGameIndex, setActiveGameIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isJumpingRef = useRef(false);

  // Intersection Observer to detect active game
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isJumpingRef.current) {
            const index = Number(entry.target.getAttribute("data-index"));
            setActiveGameIndex(index);
          }
        });
      },
      {
        root: container,
        threshold: 0.6, // Needs to be 60% visible to count as active
      }
    );

    const children = container.querySelectorAll(".game-slide");
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, []);

  // Handle infinite scroll - seamlessly loop back
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (isJumpingRef.current) return;

      const scrollTop = container.scrollTop;
      const scrollHeight = container.scrollHeight;
      const clientHeight = container.clientHeight;
      const slideHeight = clientHeight;
      const currentSlide = Math.round(scrollTop / slideHeight);
      const totalSlides = INFINITE_GAMES.length;

      // When we get to the last few games, jump back seamlessly
      // Check if we're past the 3rd repetition (index 33+)
      if (currentSlide >= GAMES.length * 3) {
        isJumpingRef.current = true;
        // Jump back to equivalent position in first repetition
        const gameInCycle = currentSlide % GAMES.length;
        const newPosition = gameInCycle * slideHeight;
        
        // Disable snap temporarily for smooth jump
        container.style.scrollSnapType = 'none';
        container.scrollTop = newPosition;
        
        // Re-enable snap after jump
        requestAnimationFrame(() => {
          setTimeout(() => {
            container.style.scrollSnapType = 'y mandatory';
            isJumpingRef.current = false;
          }, 50);
        });
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative h-full w-full bg-black">
      {/* Progress Bar (Simulated "Preload") */}
      <div className="absolute top-0 left-0 right-0 z-50 flex gap-1 p-2">
         {GAMES.map((_, i) => (
             <div 
               key={i}
               className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                 i <= activeGameIndex % GAMES.length ? "bg-white" : "bg-white/20"
               }`}
             />
         ))}
      </div>

      {/* Main Scroll Container */}
      <div 
        ref={containerRef}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll scroll-smooth"
        style={{ scrollbarWidth: "none" }} // Hide scrollbar
      >
        {INFINITE_GAMES.map((GameObj, i) => (
          <div
            key={`${GameObj.id}-${i}`}
            data-index={i}
            className={`game-slide relative h-full w-full snap-start snap-always overflow-hidden ${GameObj.color}`}
          >
             {/* Render Game Component only if nearby to save resources? 
                 Actually user wants "preload at least 3". 
                 React renders are cheap if the game is not "Active" (we pass isActive). 
             */}
             <GameObj.component isActive={activeGameIndex === i} />

             {/* Hint to swipe */}
             {i === 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 0 }}
                  animate={{ opacity: 1, y: 10 }}
                  transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-400"
                >
                   <div className="flex flex-col items-center gap-1">
                      <span className="text-xs font-bold uppercase tracking-widest">Swipe Up</span>
                      <ArrowBigDown size={24} />
                   </div>
                </motion.div>
             )}
          </div>
        ))}
      </div>
    </div>
  );
}