import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface DashboardFrameProps {
  name: string;
  location: string;
  level: string;
  children: ReactNode;
}

export function DashboardFrame({ name, location, level, children }: DashboardFrameProps) {
  return (
    <motion.div 
      className="absolute inset-0 bg-[#FAF8F3] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="max-w-[120vh] mx-auto pt-[6vh] px-[6vh]">
        {/* Header */}
        <motion.div 
          className="flex items-end justify-between"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div>
            <h1 className="text-[3.5vh] font-bold tracking-tight text-[#0B2E4F]">
              {name}
            </h1>
            <div className="text-[1.6vh] text-[#2C2C2A]/60 mt-[0.5vh]">
              {location}
            </div>
            <div className="text-[1.6vh] text-[#2C2C2A]/60">
              {level}
            </div>
          </div>
        </motion.div>

        {/* Content */}
        <div className="mt-[4vh]">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
