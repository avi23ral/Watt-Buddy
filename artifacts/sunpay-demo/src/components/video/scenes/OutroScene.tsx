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
      const t = Math.min((timestamp - startTime) / duration, 1);
      const eased = easeOutCubic(t);
      setCounters({
        fin: Math.round(eased * 4),
        hw: Math.round(eased * 7),
        sw: Math.round(eased * 3),
        reg: Math.round(eased * 3),
      });
      if (t < 1) animationFrame = requestAnimationFrame(animate);
    };

    const timeout = setTimeout(() => {
      animationFrame = requestAnimationFrame(animate);
    }, 900);

    return () => {
      clearTimeout(timeout);
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, []);

  const stats = [
    { key: 'fin', label: 'Finance', val: counters.fin },
    { key: 'hw', label: 'Hardware', val: counters.hw },
    { key: 'sw', label: 'Software', val: counters.sw },
    { key: 'reg', label: 'Regulatory', val: counters.reg },
  ];

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B2E4F] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="absolute bottom-[-40vh] left-1/2 -translate-x-1/2 w-[160vh] h-[160vh] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(244,180,60,0.30), rgba(244,180,60,0.05) 45%, transparent 65%)',
        }}
        initial={{ y: '30%', scale: 0.9 }}
        animate={{ y: '0%', scale: 1 }}
        transition={{ duration: 4, ease: 'easeOut' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-[10vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-[#FAF8F3] text-[6.5vh] font-bold tracking-tight leading-tight"
        >
          Real numbers. <span className="text-[#F4B43C]">17 real partners.</span>
        </motion.div>

        <motion.div
          className="flex gap-[5vw] mt-[6vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {stats.map((s) => (
            <div key={s.key} className="flex flex-col items-center">
              <span className="text-[5vh] font-bold text-[#F4B43C] tabular-nums">
                {s.val}
              </span>
              <span className="text-[1.8vh] text-[#FAF8F3]/60 uppercase tracking-wider mt-[1vh]">
                {s.label}
              </span>
            </div>
          ))}
        </motion.div>

        <motion.div
          className="mt-[9vh] flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2.3 }}
        >
          <span className="text-[5vh] font-bold text-[#FAF8F3] tracking-tight">
            S
            <span className="relative">
              u
              <span className="absolute top-[0.7vh] right-0 w-[0.8vh] h-[0.8vh] bg-[#F4B43C] rounded-full" />
            </span>
            nPay
          </span>
          <span className="text-[#F4B43C] text-[2.6vh] font-medium mt-[1vh]">
            The solar revolution starts with you.
          </span>
        </motion.div>
      </div>

      {/* fade to black over the final 2 seconds (scene is 12.5s) */}
      <motion.div
        className="absolute inset-0 bg-black pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 1] }}
        transition={{ duration: 12.5, times: [0, 0.84, 1], ease: 'linear' }}
      />
    </motion.div>
  );
}
