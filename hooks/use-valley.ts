import { useEffect, useRef, useState } from 'react';
import { loadValleyEngine, type GetValleyAudio, type ValleyScene } from '../lib/valley-engine';

type Phase = 'loading' | 'intro' | 'ready' | 'unavailable';

/** Mounts the valley into its container and exposes the controls used by the hero. */
export function useValley() {
  const container = useRef<HTMLDivElement>(null);
  const scene = useRef<ValleyScene | null>(null);
  const audio = useRef<GetValleyAudio | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [audioReady, setAudioReady] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    let active = true;
    let introDone = false;
    let disconnect: (() => void) | undefined;

    function release() {
      disconnect?.();
      disconnect = undefined;
      audio.current?.().muteBackgroundMusic();
      audio.current?.().stopBackgroundMusic();
      audio.current = null;
      scene.current?.destroy();
      scene.current?.canvas.remove();
      scene.current = null;
    }

    async function start() {
      const { Valley, getAudio, connect } = await loadValleyEngine();
      if (!active || !container.current) return;
      const valley = new Valley(container.current,
        () => { if (active) setPhase('intro'); },
        () => {
          if (!active || introDone) return;
          introDone = true;
          setPhase('ready');
        },
      );
      scene.current = valley;
      const detach = await connect(valley);
      if (!active) { detach(); return; }
      disconnect = detach;
      audio.current = getAudio;
      await getAudio().initAudio();
      if (active) {
        setAudioReady(getAudio().isInitialized);
        setMuted(getAudio().getMuteState());
      }
    }

    start().catch(() => {
      if (active) {
        active = false;
        release();
        setPhase('unavailable');
      }
    });
    return () => { active = false; release(); };
  }, []);

  async function toggleSound() {
    const getAudio = audio.current;
    if (!getAudio?.().isInitialized) return;
    const context = getAudio().audioManager?.audioContext;
    try {
      if (context?.state === 'suspended') await context.resume();
      if (audio.current === getAudio) setMuted(getAudio().toggleMute());
    } catch {
      if (audio.current !== getAudio) return;
      getAudio().muteBackgroundMusic();
      setMuted(true);
    }
  }

  return {
    container, phase, muted, audioReady, toggleSound,
    startHover: () => scene.current?.startHoverTransition(),
    stopHover: () => scene.current?.stopHoverTransition(),
  };
}
