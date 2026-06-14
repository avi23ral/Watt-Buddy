import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardFrame } from '../ui/DashboardFrame';

export function SiphoScene() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),   // b1
      setTimeout(() => setPhase(2), 7700),  // b2
      setTimeout(() => setPhase(3), 17600), // b3
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <DashboardFrame name="Welcome, Sipho & Lerato" location="Midrand, Gauteng" level="Getting Started · Level 1">
      <div className="grid grid-cols-12 gap-[4vh]">
        {/* Left Column: Hero & Projection */}
        <div className="col-span-7 space-y-[4vh]">
          {/* Hero Numbers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="text-[1.4vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold">Earned this month</div>
            <div className="text-[9vh] font-bold tracking-tight tabular-nums mt-[1vh] text-[#0B2E4F] leading-none">
              R 0
            </div>
            <div className="mt-[1.5vh] text-[#2C2C2A]/40 text-[1.6vh] font-medium">
              No solar yet — nothing earned today
            </div>
          </motion.div>

          {/* Dimmed Placeholder */}
          <motion.div 
            className="h-[20vh] bg-[#2C2C2A]/5 rounded-[16px] border border-[#2C2C2A]/10 mt-[4vh] flex items-center justify-center opacity-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
             <svg xmlns="http://www.w3.org/2000/svg" width="4vh" height="4vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#2C2C2A]/20"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 15h18v6H3z"/><path d="M7 19v-4"/></svg>
          </motion.div>

          <AnimatePresence>
            {phase >= 2 && (
              <motion.div 
                className="bg-[#FFFFFF] rounded-[16px] p-[4vh] border-[1px] border-[#EFEAE0] shadow-sm relative overflow-hidden"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                <div className="flex flex-col items-center text-center">
                  <div className="text-[1.4vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold mb-[1vh]">
                    Estimated earnings
                  </div>
                  <div className="text-[4vh] font-bold text-[#F4B43C] tabular-nums">
                    R 1 500 – R 2 250 / month
                  </div>

                  <div className="w-[30vh] h-[1px] bg-[#EFEAE0] my-[3vh]" />

                  <div className="flex items-center gap-[3vh]">
                    <div className="text-[3vh] font-bold text-[#2C2C2A]/40 line-through">R 4 269</div>
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", delay: 1 }}
                      className="bg-[#1A7A5E]/10 p-[1vh] rounded-full"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="2.5vh" height="2.5vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#1A7A5E]"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>
                    </motion.div>
                    <motion.div 
                      className="text-[3vh] font-bold text-[#1A7A5E]"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 }}
                    >
                      R 2 394
                    </motion.div>
                  </div>
                  <div className="text-[1.4vh] text-[#2C2C2A]/60 mt-[1.5vh]">monthly Eskom bill</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Right Column: Partners */}
        <div className="col-span-5 relative">
          <AnimatePresence>
            {phase >= 3 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-[4vh] pt-[4vh]"
              >
                <div>
                  <div className="text-[1.4vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold mb-[2vh]">Installers</div>
                  <div className="flex gap-[2vh]">
                    <motion.div className="flex-1 bg-[#FFFFFF] rounded-[12px] p-[2vh] border border-[#EFEAE0] flex items-center justify-center font-bold text-[#0B2E4F]" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}>
                      Versofy SOLAR
                    </motion.div>
                    <motion.div className="flex-1 bg-[#FFFFFF] rounded-[12px] p-[2vh] border border-[#EFEAE0] flex items-center justify-center font-bold text-[#0B2E4F]" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3 }}>
                      GoSolr
                    </motion.div>
                  </div>
                </div>

                <div>
                  <div className="text-[1.4vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold mb-[2vh]">Pre-approved finance</div>
                  <div className="grid grid-cols-2 gap-[2vh]">
                    <motion.div className="bg-[#FFFFFF] rounded-[12px] p-[2vh] border border-[#EFEAE0] flex items-center justify-center font-bold text-[#0B2E4F] text-[1.6vh]" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6 }}>Standard Bank</motion.div>
                    <motion.div className="bg-[#FFFFFF] rounded-[12px] p-[2vh] border border-[#EFEAE0] flex items-center justify-center font-bold text-[#0B2E4F] text-[1.6vh]" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.7 }}>Nedbank</motion.div>
                    <motion.div className="bg-[#FFFFFF] rounded-[12px] p-[2vh] border border-[#EFEAE0] flex items-center justify-center font-bold text-[#0B2E4F] text-[1.6vh]" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.8 }}>WesBank</motion.div>
                    <motion.div className="bg-[#FFFFFF] rounded-[12px] p-[2vh] border border-[#EFEAE0] flex items-center justify-center font-bold text-[#0B2E4F] text-[1.6vh]" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.9 }}>Capitec</motion.div>
                  </div>
                </div>

                <motion.div 
                  className="w-full bg-[#F4B43C] text-[#0B2E4F] rounded-full py-[1.5vh] text-center font-bold text-[1.8vh] cursor-default flex items-center justify-center gap-[1vh] mt-[2vh]"
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}
                >
                  See your install path
                  <svg width="2vh" height="2vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardFrame>
  );
}
