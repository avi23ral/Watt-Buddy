import { motion } from 'framer-motion';

export function Trans1Scene() {
  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[#0B2E4F]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="text-[#FAF8F3] text-[5vh] font-medium"
      >
        Some are already further up the ladder.
      </motion.div>
      
      <div className="absolute bottom-[20vh] w-full flex justify-center opacity-30">
        <div className="w-[10vw] h-[2px] bg-[#F4B43C] relative">
          <motion.div 
            className="absolute left-0 bottom-full h-[4vh] w-[2px] bg-[#F4B43C]"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            style={{ originY: 1 }}
          />
          <motion.div 
            className="absolute right-0 bottom-full h-[4vh] w-[2px] bg-[#F4B43C]"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            style={{ originY: 1 }}
          />
           <motion.div 
            className="absolute left-0 bottom-[4vh] h-[2px] w-full bg-[#F4B43C]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
            style={{ originX: 0 }}
          />
        </div>
      </div>
    </motion.div>
  );
}
