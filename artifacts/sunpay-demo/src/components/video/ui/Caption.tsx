import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import cueSheet from '../../../../cue-sheet.json';

const SCENE_START_SEC: Record<string, number> = cueSheet.sceneStartSec;
const CAPTION_LEAD_SEC = cueSheet.captionLeadSec;
const CAPTION_TAIL_SEC = cueSheet.captionTailSec;
const VO = cueSheet.vo;

export function Caption({ sceneKey }: { sceneKey: string }) {
  const [activeCaption, setActiveCaption] = useState<string | null>(null);

  const sceneStart = SCENE_START_SEC[sceneKey];
  const sceneVOs = VO.filter(vo => vo.scene === sceneKey);

  const timerEvents = sceneVOs.flatMap(vo => {
    const startMs = (vo.startSec - sceneStart - CAPTION_LEAD_SEC) * 1000;
    const endMs = (vo.startSec - sceneStart + vo.durSec + CAPTION_TAIL_SEC) * 1000;
    
    return [
      { time: Math.max(0, startMs), callback: () => setActiveCaption(vo.caption) },
      { time: Math.max(0, endMs), callback: () => setActiveCaption(null) }
    ];
  });

  useSceneTimer(timerEvents);

  return (
    <div className="absolute bottom-[12%] w-full flex justify-center z-50 pointer-events-none">
      <AnimatePresence>
        {activeCaption && (
          <motion.div
            key={activeCaption}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="max-w-[70vw] text-center"
            style={{ 
              backgroundColor: 'rgba(11, 46, 79, 0.6)', 
              color: 'var(--color-bg-light)', 
              borderRadius: '8px', 
              padding: '0.8vh 1.6vh',
              fontSize: '2.6vh',
              fontWeight: 500
            }}
          >
            {activeCaption}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
