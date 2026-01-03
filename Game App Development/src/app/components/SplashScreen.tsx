import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Gamepad2 } from "lucide-react";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center text-[#4a4034]"
      style={{ backgroundColor: '#f5dcc4' }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: 260,
          damping: 20,
          duration: 1,
        }}
        className="flex flex-col items-center"
      >
        <div className="mb-6 rounded-3xl bg-white/60 p-8 shadow-lg backdrop-blur-sm">
          <Gamepad2 size={80} className="text-[#4a4034]" />
        </div>
        <motion.h1
          className="text-4xl font-black tracking-tighter"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          TIKI-TAK
        </motion.h1>
        <motion.p
          className="mt-2 text-lg font-medium text-[#8b7a6a]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Swipe to Play
        </motion.p>
      </motion.div>

      <motion.div
        className="absolute bottom-10 h-1.5 w-48 overflow-hidden rounded-full"
        style={{ backgroundColor: 'rgba(139, 122, 106, 0.2)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.div
          className="h-full"
          style={{ backgroundColor: '#4a4034' }}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.5, delay: 1, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}