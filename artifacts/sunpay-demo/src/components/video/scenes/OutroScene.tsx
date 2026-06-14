import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export function OutroScene() {
  const [counters, setCounters] = useState({ fin: 0, hw: 0, sw: 0, reg: 0 });

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;
    const duration = 1500;

    const easeOutCubic = (x: number): number => 1 - Math.pow(1 - x, 3);

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const t = Math.min(progress / duration, 1);
      const eased = easeOutCubic(t);

      setCounters({
        fin: Math.round(eased * 4),
        hw: Math.round(eased * 7),
        sw: Math.round(eased * 3),
        reg: Math.round(eased * 3)
      });

      if (t < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    const timeout = setTimeout(() => {
      animationFrame = requestAnimationFrame(animate);
    }, 800);

    return () => {
      clearTimeout(timeout);
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B2E4F] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div 
        className="absolute top-[30%] w-[100vw] h-[100vw] rounded-full bg-gradient-to-t from-[#F4B43C]/20 to-transparent pointer-events-none opacity-50"
        initial={{ y: '50%', scale: 0.8 }}
        animate={{ y: '0%', scale: 1 }}
        transition={{ duration: 4, ease: 'easeOut' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-[#FAF8F3] text-[6vh] font-bold tracking-tight leading-tight"
        >
          17 partners. Real AI. Every step earns.
        </motion.div>

        <motion.div 
          className="flex gap-[4vw] mt-[6vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="flex flex-col items-center">
            <span className="text-[4vh] font-bold text-[#F4B43C] tabular-nums">{counters.fin}</span>
            <span className="text-[1.8vh] text-[#FAF8F3]/60 uppercase tracking-wider mt-[1vh]">Finance</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[4vh] font-bold text-[#F4B43C] tabular-nums">{counters.hw}</span>
            <span className="text-[1.8vh] text-[#FAF8F3]/60 uppercase tracking-wider mt-[1vh]">Hardware</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[4vh] font-bold text-[#F4B43C] tabular-nums">{counters.sw}</span>
            <span className="text-[1.8vh] text-[#FAF8F3]/60 uppercase tracking-wider mt-[1vh]">Software</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[4vh] font-bold text-[#F4B43C] tabular-nums">{counters.reg}</span>
            <span className="text-[1.8vh] text-[#FAF8F3]/60 uppercase tracking-wider mt-[1vh]">Regulatory</span>
          </div>
        </motion.div>

        <motion.div 
          className="mt-[10vh] flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2.5 }}
        >
          <span className="text-[4vh] font-bold text-[#FAF8F3] tracking-tight flex items-center gap-[1vh]">
            S<span className="relative">u<span className="absolute top-[0.5vh] right-0 w-[0.6vh] h-[0.6vh] bg-[#F4B43C] rounded-full"></span></span>nPay
          </span>
          <span className="text-[#F4B43C] text-[1.8vh] font-medium mt-[0.5vh]">
            Solar that pays you back.
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
