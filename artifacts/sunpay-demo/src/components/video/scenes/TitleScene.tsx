import { motion } from 'framer-motion';

export function TitleScene() {
  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B2E4F]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          className="flex items-center gap-[1vh]"
        >
          <span className="text-[12vh] font-bold text-[#FAF8F3] tracking-tight">
            S<span className="relative">u<span className="absolute top-[1.5vh] right-0 w-[1.5vh] h-[1.5vh] bg-[#F4B43C] rounded-full"></span></span>nPay
          </span>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.6 }}
          className="text-[#F4B43C] text-[3.5vh] font-medium mt-[1vh]"
        >
          Solar that pays you back
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="text-[#FAF8F3]/60 text-[2vh] mt-[6vh] tracking-widest uppercase font-medium"
        >
          Eskom Homeflex · prosumer demo
        </motion.div>
      </div>

      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] rounded-full border-[1px] border-[#F4B43C]/20 pointer-events-none"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: 'easeOut' }}
      />
      <motion.div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vw] rounded-full border-[1px] border-[#F4B43C]/10 pointer-events-none"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.5, ease: 'easeOut', delay: 0.2 }}
      />
    </motion.div>
  );
}
