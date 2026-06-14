import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { DashboardFrame } from '../ui/DashboardFrame';
import { StatCard } from '../ui/StatCard';
import { BrainBadge } from '../ui/BrainBadge';
import { EarningPowerBar } from '../ui/EarningPowerBar';

export function ThaboScene() {
  const [phase, setPhase] = useState(0);
  const [cash, setCash] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 400),   // b1 starts
      setTimeout(() => setPhase(2), 9200),  // b2 starts
      setTimeout(() => setPhase(3), 20100), // b3 starts
      setTimeout(() => setPhase(4), 29800), // b4 starts
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  useEffect(() => {
    if (phase >= 1) {
      let startTime: number;
      let animationFrame: number;
      const target = 1568;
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
    <DashboardFrame name="Good afternoon, Thabo" location="Linden, Gauteng" level="Solar Saver · Level 3">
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

          {/* Mini Cards */}
          <motion.div 
            className="grid grid-cols-2 gap-[2vh] max-w-[50vh]"
            initial={{ opacity: 0 }}
            animate={phase >= 1 ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <StatCard label="Peak solar today" value="6.0 kW" sub="Highest output today" tone="signal" />
            <StatCard label="Available now" value="R 42" sub="Credited today" tone="accent" />
          </motion.div>

          {/* Chart silhouette area */}
          <motion.div 
            className="h-[20vh] relative border-b border-[#EFEAE0] flex items-end opacity-40 mt-[4vh]"
            initial={{ opacity: 0 }}
            animate={phase >= 1 ? { opacity: 0.4 } : { opacity: 0 }}
          >
            <div className="w-full h-full bg-gradient-to-t from-[#F4B43C]/20 to-transparent absolute bottom-0 rounded-t-lg" style={{ clipPath: 'polygon(0 100%, 10% 80%, 20% 30%, 30% 10%, 40% 5%, 50% 10%, 60% 30%, 70% 80%, 80% 90%, 90% 95%, 100% 100%)' }} />
            <div className="w-full h-[60%] bg-gradient-to-t from-[#0B2E4F]/20 to-transparent absolute bottom-0 rounded-t-lg" style={{ clipPath: 'polygon(0 100%, 10% 90%, 30% 85%, 50% 90%, 70% 70%, 90% 80%, 100% 100%)' }} />
          </motion.div>
        </div>

        {/* Right Column: Brain & Partner */}
        <div className="col-span-5 relative">
          
          <AnimatePresence>
            {/* Brain Insight */}
            {phase >= 2 && (
              <motion.div 
                className="bg-[#F4B43C]/[0.06] border-l-[3px] border-l-[#F4B43C] rounded-r-[16px] p-[3vh] mb-[2vh]"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                <BrainBadge />
                
                <p className="text-[2vh] font-bold text-[#0B2E4F] mt-[2vh] leading-snug">
                  Your inverter sent 15.0 kWh of surplus solar to the grid yesterday — uncredited, because you're not SSEG-registered.
                </p>

                {/* Flow Diagram */}
                <div className="mt-[3vh] flex items-center justify-between text-[#0B2E4F]/60">
                  <div className="flex flex-col items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="3vh" height="3vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/><path d="M3 9h18"/><path d="M3 15h18"/></svg>
                    <span className="text-[1.2vh] mt-[0.5vh] font-medium">Solar</span>
                  </div>
                  
                  <div className="flex-1 px-[2vh] relative">
                    <div className="h-[2px] bg-[#0B2E4F]/20 w-full relative">
                      <motion.div className="absolute right-0 top-1/2 -translate-y-1/2 -translate-x-[0.5vh] w-[1vh] h-[1vh] border-t-[2px] border-r-[2px] border-[#0B2E4F]/20 rotate-45" />
                      <motion.div 
                        className="absolute -top-[2.5vh] left-1/2 -translate-x-1/2 bg-[#0B2E4F] text-[#FAF8F3] text-[1.2vh] px-[1vh] py-[0.2vh] rounded-full font-bold tabular-nums"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                      >
                        15.0 kWh
                      </motion.div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center relative">
                    <div className="relative">
                      <svg xmlns="http://www.w3.org/2000/svg" width="3vh" height="3vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
                      <motion.div 
                        className="absolute inset-0 flex items-center justify-center text-[#C73E1D]"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", delay: 1 }}
                      >
                        <svg width="4vh" height="4vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/></svg>
                      </motion.div>
                    </div>
                    <span className="text-[1.2vh] mt-[0.5vh] font-medium text-[#C73E1D]">Uncredited</span>
                  </div>
                </div>

                {/* Math buildup */}
                {phase >= 3 && (
                  <motion.div 
                    className="mt-[3vh] pt-[2vh] border-t border-[#0B2E4F]/10 font-mono text-[1.4vh]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="flex flex-col items-end space-y-[0.5vh]">
                      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>15.0 kWh/day</motion.div>
                      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }}>× R0.80 export credit</motion.div>
                      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4 }}>× 30 days</motion.div>
                      <motion.div 
                        className="w-[15vh] h-[1px] bg-[#0B2E4F]/20 my-[1vh]" 
                        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} style={{ originX: 1 }} transition={{ delay: 2.0 }}
                      />
                      <motion.div 
                        className="flex items-center gap-[1vh]"
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6 }}
                      >
                        <span className="text-[1.2vh] font-sans font-medium text-[#0B2E4F]/60">left on the table</span>
                        <span className="text-[2.2vh] font-bold text-[#F4B43C] tracking-tight">R 359 / month</span>
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA & Partners */}
          <AnimatePresence>
            {phase >= 4 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-[2vh]"
              >
                <div className="w-full bg-[#F4B43C] text-[#0B2E4F] rounded-full py-[1.5vh] text-center font-bold text-[1.8vh] cursor-default flex items-center justify-center gap-[1vh]">
                  Start SSEG registration
                  <svg width="2vh" height="2vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </div>

                <div className="flex gap-[1.5vh]">
                  <div className="flex-1 bg-[#FFFFFF] rounded-[12px] p-[1.5vh] border border-[#EFEAE0] flex items-center gap-[1.5vh]">
                    <div className="w-[4vh] h-[4vh] rounded-full bg-[#0B2E4F]/5 flex items-center justify-center font-bold text-[#0B2E4F] text-[1.4vh]">E</div>
                    <div>
                      <div className="font-bold text-[#0B2E4F] text-[1.4vh]">Eskom</div>
                      <div className="text-[1vh] text-[#0B2E4F]/50">No money down</div>
                    </div>
                  </div>
                  <div className="flex-1 bg-[#FFFFFF] rounded-[12px] p-[1.5vh] border border-[#EFEAE0] flex items-center gap-[1.5vh]">
                    <div className="w-[4vh] h-[4vh] rounded-full bg-[#0B2E4F]/5 flex items-center justify-center font-bold text-[#0B2E4F] text-[1.4vh]">S</div>
                    <div>
                      <div className="font-bold text-[#0B2E4F] text-[1.4vh]">SAPVIA</div>
                      <div className="text-[1vh] text-[#0B2E4F]/50">No money down</div>
                    </div>
                  </div>
                </div>

                <EarningPowerBar current="R 1 568" target="R 3 921" />
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </DashboardFrame>
  );
}
