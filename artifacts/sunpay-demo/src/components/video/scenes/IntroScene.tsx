import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const GOLD = '#F4B43C';
const LIGHT = '#FAF8F3';

function SunPayLogo({ size = 12 }: { size?: number }) {
  return (
    <span
      className="font-bold text-[#FAF8F3] tracking-tight"
      style={{ fontSize: `${size}vh` }}
    >
      S
      <span className="relative">
        u
        <span
          className="absolute right-0 rounded-full bg-[#F4B43C]"
          style={{
            top: `${size * 0.13}vh`,
            width: `${size * 0.13}vh`,
            height: `${size * 0.13}vh`,
          }}
        />
      </span>
      nPay
    </span>
  );
}

export function IntroScene() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(0), 0),
      setTimeout(() => setPhase(1), 6000),
      setTimeout(() => setPhase(2), 12200),
    ];
    return () => timers.forEach((t) => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-[#0B2E4F] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* rising sun glow */}
      <motion.div
        className="absolute bottom-[-40vh] left-1/2 -translate-x-1/2 w-[160vh] h-[160vh] rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(244,180,60,0.35), rgba(244,180,60,0.05) 45%, transparent 65%)',
        }}
        initial={{ y: '30%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 5, ease: 'easeOut' }}
      />

      <AnimatePresence mode="wait">
        {phase === 0 && (
          <motion.div
            key="hook"
            className="relative z-10 flex flex-col items-center text-center px-[10vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="text-[2.6vh] uppercase tracking-[0.4em] font-bold"
              style={{ color: GOLD }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              South Africa&rsquo;s
            </motion.div>
            <motion.div
              className="text-[13vh] font-bold leading-[0.95] tracking-tight mt-[1.5vh]"
              style={{ color: LIGHT }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              Solar
              <br />
              Revolution
            </motion.div>
            <motion.div
              className="text-[3vh] font-medium mt-[3vh]"
              style={{ color: GOLD }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.3 }}
            >
              Your roof pays you back.
            </motion.div>
          </motion.div>
        )}

        {phase === 1 && (
          <motion.div
            key="meet"
            className="relative z-10 flex flex-col items-center text-center"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <SunPayLogo size={14} />
            <motion.div
              className="text-[3.4vh] font-medium mt-[2vh] max-w-[120vh]"
              style={{ color: LIGHT }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
            >
              turns your sunshine into{' '}
              <span style={{ color: GOLD }} className="font-bold">
                real rands
              </span>
            </motion.div>
            <motion.div
              className="flex gap-[2vh] mt-[5vh]"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.8 } } }}
            >
              {['R', 'R', 'R', 'R', 'R'].map((r, i) => (
                <motion.div
                  key={i}
                  className="w-[7vh] h-[7vh] rounded-full flex items-center justify-center text-[3.4vh] font-bold"
                  style={{ backgroundColor: GOLD, color: '#0B2E4F' }}
                  variants={{
                    hidden: { opacity: 0, y: 20, scale: 0.5 },
                    show: { opacity: 1, y: 0, scale: 1 },
                  }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                >
                  {r}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {phase === 2 && (
          <motion.div
            key="ladder"
            className="relative z-10 flex flex-col items-center text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="text-[5.5vh] font-bold tracking-tight"
              style={{ color: LIGHT }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              The Energy Ladder
            </motion.div>
            <div className="flex items-end gap-[1.6vh] mt-[5vh] h-[26vh]">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <motion.div
                  key={i}
                  className="w-[6vh] rounded-t-[1vh]"
                  style={{
                    height: `${30 + i * 11}%`,
                    backgroundColor: GOLD,
                    transformOrigin: 'bottom',
                  }}
                  initial={{ scaleY: 0, opacity: 0.3 }}
                  animate={{ scaleY: 1, opacity: 1 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.5 + i * 0.18,
                    ease: 'easeOut',
                  }}
                />
              ))}
            </div>
            <motion.div
              className="text-[2.8vh] font-medium mt-[4vh]"
              style={{ color: GOLD }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 2 }}
            >
              See where you stand — and your next move up.
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
