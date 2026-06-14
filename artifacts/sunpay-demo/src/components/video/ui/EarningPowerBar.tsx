import { motion } from 'framer-motion';

export function EarningPowerBar({ current, target }: { current: string, target: string }) {
  return (
    <div className="bg-[#FFFFFF] rounded-[16px] p-[2.5vh] border-[1px] border-[#EFEAE0] shadow-sm mt-[2vh]">
      <div className="flex items-baseline justify-between mb-[1vh]">
        <h3 className="text-[1.6vh] font-bold text-[#0B2E4F]">Your earning power</h3>
      </div>
      
      <div className="relative h-[1vh] rounded-full bg-[#EFEAE0] overflow-hidden mt-[1vh]">
        <motion.div 
          className="absolute top-0 left-0 h-full bg-[#1A7A5E] rounded-full"
          initial={{ width: '33%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 1 }}
        />
      </div>

      <div className="flex items-center justify-between mt-[1.5vh]">
        <div>
          <div className="text-[1.2vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold">Now</div>
          <div className="font-bold tabular-nums text-[#0B2E4F] text-[2vh]">{current}</div>
        </div>
        
        <svg xmlns="http://www.w3.org/2000/svg" width="2vh" height="2vh" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#2C2C2A]/40">
          <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
        </svg>

        <div className="text-right">
          <div className="text-[1.2vh] uppercase tracking-[0.06em] text-[#2C2C2A]/60 font-bold">At Grid Hero</div>
          <motion.div 
            className="font-bold tabular-nums text-[#1A7A5E] text-[2vh]"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
          >{target}</motion.div>
        </div>
      </div>
    </div>
  );
}
