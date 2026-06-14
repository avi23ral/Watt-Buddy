import { motion, AnimatePresence } from 'framer-motion';
import { useVideoPlayer } from '@/lib/video';
import { TitleScene } from './scenes/TitleScene';
import { ThaboScene } from './scenes/ThaboScene';
import { Trans1Scene } from './scenes/Trans1Scene';
import { NalediScene } from './scenes/NalediScene';
import { Trans2Scene } from './scenes/Trans2Scene';
import { SiphoScene } from './scenes/SiphoScene';
import { OutroScene } from './scenes/OutroScene';
import { Caption } from './ui/Caption';

export const SCENE_DURATIONS = {
  title: 3000,
  thabo: 41000,
  trans1: 3000,
  naledi: 38000,
  trans2: 3000,
  sipho: 26000,
  outro: 6000,
};

export default function VideoTemplate() {
  const { currentSceneKey } = useVideoPlayer({
    durations: SCENE_DURATIONS,
  });

  return (
    <div
      className="w-full h-screen overflow-hidden relative"
      style={{ backgroundColor: 'var(--color-bg-dark)' }}
    >
      {/* mode="popLayout" = new snaps in while old animates out */}
      <AnimatePresence mode="popLayout">
        {currentSceneKey === 'title' && <TitleScene key="title" />}
        {currentSceneKey === 'thabo' && <ThaboScene key="thabo" />}
        {currentSceneKey === 'trans1' && <Trans1Scene key="trans1" />}
        {currentSceneKey === 'naledi' && <NalediScene key="naledi" />}
        {currentSceneKey === 'trans2' && <Trans2Scene key="trans2" />}
        {currentSceneKey === 'sipho' && <SiphoScene key="sipho" />}
        {currentSceneKey === 'outro' && <OutroScene key="outro" />}
      </AnimatePresence>

      <Caption sceneKey={currentSceneKey as keyof typeof SCENE_DURATIONS} />
    </div>
  );
}
