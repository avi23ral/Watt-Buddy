import { motion } from 'framer-motion';

export function Trans2Scene() {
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
        And some haven't started yet.
      </motion.div>
    </motion.div>
  );
}
