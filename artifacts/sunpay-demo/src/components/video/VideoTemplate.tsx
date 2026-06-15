import { AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { IntroScene } from './scenes/IntroScene';
import { ThaboScene } from './scenes/ThaboScene';
import { NalediScene } from './scenes/NalediScene';
import { SiphoScene } from './scenes/SiphoScene';
import { OutroScene } from './scenes/OutroScene';
import { Caption } from './ui/Caption';
import cueSheet from '../../../cue-sheet.json';

export const SCENE_DURATIONS = cueSheet.sceneDurationsMs;

export default function VideoTemplate() {
  const { currentSceneKey } = useVideoPlayer({
    durations: SCENE_DURATIONS,
  });

  return (
    <div
      className="w-full h-screen overflow-hidden relative"
      style={{ backgroundColor: 'var(--color-bg-dark)' }}
    >
      <AnimatePresence mode="popLayout">
        {currentSceneKey === 'intro' && <IntroScene key="intro" />}
        {currentSceneKey === 'thabo' && <ThaboScene key="thabo" />}
        {currentSceneKey === 'naledi' && <NalediScene key="naledi" />}
        {currentSceneKey === 'sipho' && <SiphoScene key="sipho" />}
        {currentSceneKey === 'outro' && <OutroScene key="outro" />}
      </AnimatePresence>

      <Caption sceneKey={currentSceneKey} />
    </div>
  );
}
