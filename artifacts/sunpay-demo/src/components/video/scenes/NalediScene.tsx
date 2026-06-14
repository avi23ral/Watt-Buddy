import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardFrame } from '../ui/DashboardFrame';
import { StatCard } from '../ui/StatCard';
import { BrainBadge } from '../ui/BrainBadge';
import { EarningPowerBar } from '../ui/EarningPowerBar';

export function NalediScene() {
  const [phase, setPhase] = useState(0);
  const [cash, setCash] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),   // b1
      setTimeout(() => setPhase(2), 8900),  // b2
      setTimeout(() => setPhase(3), 18200), // b3
      setTimeout(() => setPhase(4), 29000), // b4
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  useEffect(() => {
    if (phase >= 1) {
      let startTime: number;
      let animationFrame: number;
      const target = 4511;
      const duration = 1500;
      
      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = timestamp - startTime;
        const t = Math.min(progress / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        
        setCash(Math.round(eased * target));
        
        if (t < 1) {
          animationFrame = requestAnimationFrame(animate);
        }
      };
      
      animationFrame = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(animationFrame);
    }
    return undefined;
  }, [phase]);

  const formatZar = (val: number) => {
    return `R ${val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
  };

  return (
    <DashboardFrame name="Good afternoon, Naledi" location="Bishopscourt, Western Cape" level="Dispatch Ready · Level 5">
      <div className="grid grid-cols-12 gap-[4vh]">
        {/* Left Column: Hero & Chart */}
        <div className="col-span-7 space-y-[4vh]">
          {/* Hero Numbers */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="text-[1.4vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold">Earned this month</div>
            <div className="text-[9vh] font-bold tracking-tight tabular-nums mt-[1vh] text-[#0B2E4F] leading-none">
              {formatZar(cash)}
            </div>
            <div className="mt-[1.5vh] inline-flex items-center gap-[1vh] bg-[#F4B43C]/10 text-[#F4B43C] rounded-full px-[1.5vh] py-[0.8vh] text-[1.4vh] font-bold">
              <svg xmlns="http://www.w3.org/2000/svg" width="1.6vh" height="1.6vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
              credited today
            </div>
          </motion.div>

          <AnimatePresence>
            {/* Tomorrow's Forecast */}
            {phase >= 2 && (
              <motion.div 
                className="flex items-center justify-between gap-[2vh] rounded-[12px] border border-[#0B2E4F]/10 bg-[#0B2E4F]/[0.03] px-[2.5vh] py-[2vh]"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <div className="flex items-center gap-[2vh]">
                  <BrainBadge />
                  <div className="text-[1.6vh] text-[#0B2E4F]">
                    <span className="font-bold">Tomorrow's peak:</span> 17:30–19:30
                  </div>
                </div>
                <div className="flex items-center gap-[1vh] text-[1.4vh] text-[#2C2C2A]/60">
                  <svg xmlns="http://www.w3.org/2000/svg" width="2vh" height="2vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>
                  9% cloud cover
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {/* Battery SoC & Math */}
            {phase >= 3 && (
              <motion.div 
                className="bg-[#FFFFFF] rounded-[16px] p-[3vh] border-[1px] border-[#EFEAE0] shadow-sm relative overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="flex justify-between items-end mb-[2vh]">
                  <div>
                    <h3 className="text-[1.6vh] font-bold text-[#0B2E4F]">Battery SoC</h3>
                    <p className="text-[1.4vh] text-[#2C2C2A]/60">11am–5pm</p>
                  </div>
                  <div className="text-[3.5vh] font-bold text-[#1A7A5E] tabular-nums">96%</div>
                </div>

                <div className="h-[12vh] relative mt-[2vh] flex items-end">
                  <motion.div 
                    className="absolute bottom-0 left-0 w-full border-t-[2px] border-[#1A7A5E]"
                    initial={{ height: "0%" }}
                    animate={{ height: "96%" }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  >
                    <div className="w-full h-full bg-gradient-to-t from-[#1A7A5E]/20 to-transparent" />
                  </motion.div>
                </div>

                <motion.div 
                  className="mt-[3vh] pt-[2vh] border-t border-[#0B2E4F]/10 font-mono text-[1.4vh]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  <div className="flex flex-col items-end space-y-[0.5vh]">
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 }}>2.7 kWh dispatchable</motion.div>
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.8 }}>× R5.50 peak rate</motion.div>
                    <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 2.4 }}>× 30 days</motion.div>
                    <motion.div 
                      className="flex items-center gap-[1vh] mt-[1vh]"
                      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 3.0 }}
                    >
                      <span className="text-[1.2vh] font-sans font-medium text-[#0B2E4F]/60">dispatch</span>
                      <span className="text-[2.2vh] font-bold text-[#1A7A5E] tracking-tight">≈ R 446 / month</span>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Right Column: CTA & Partners */}
        <div className="col-span-5 relative">
          <AnimatePresence>
            {phase >= 4 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-[2vh] pt-[4vh]"
              >
                <div className="w-full bg-[#F4B43C] text-[#0B2E4F] rounded-full py-[1.5vh] text-center font-bold text-[1.8vh] cursor-default flex items-center justify-center gap-[1vh]">
                  Connect your inverter
                  <svg width="2vh" height="2vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>

                <div className="flex gap-[1.5vh]">
                  <div className="flex-1 bg-[#FFFFFF] rounded-[12px] p-[1.5vh] border border-[#EFEAE0] flex items-center gap-[1.5vh]">
                    <div className="w-[4vh] h-[4vh] rounded-full bg-[#0B2E4F]/5 flex items-center justify-center font-bold text-[#0B2E4F] text-[1.4vh]">Sy</div>
                    <div>
                      <div className="font-bold text-[#0B2E4F] text-[1.4vh]">Sunsynk</div>
                      <div className="text-[1vh] text-[#0B2E4F]/50">She buys nothing new</div>
                    </div>
                  </div>
                  <div className="flex-1 bg-[#FFFFFF] rounded-[12px] p-[1.5vh] border border-[#EFEAE0] flex items-center gap-[1.5vh]">
                    <div className="w-[4vh] h-[4vh] rounded-full bg-[#0B2E4F]/5 flex items-center justify-center font-bold text-[#0B2E4F] text-[1.4vh]">SE</div>
                    <div>
                      <div className="font-bold text-[#0B2E4F] text-[1.4vh]">SolarEdge</div>
                      <div className="text-[1vh] text-[#0B2E4F]/50">She buys nothing new</div>
                    </div>
                  </div>
                </div>

                <EarningPowerBar current="R 4 511" target="R 11 278" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardFrame>
  );
}
