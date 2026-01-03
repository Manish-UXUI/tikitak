import { useState } from "react";
import { SplashScreen } from "./components/SplashScreen";
import { GameFeed } from "./components/GameFeed";
import { AnimatePresence } from "motion/react";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#d4e8f5] text-[#4a4034]">
      <AnimatePresence mode="wait">
        {showSplash ? (
          <SplashScreen key="splash" onComplete={() => setShowSplash(false)} />
        ) : (
          <GameFeed key="feed" />
        )}
      </AnimatePresence>
    </div>
  );
}