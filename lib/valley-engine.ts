import type { RootState } from '@react-three/fiber';

export interface ValleyScene {
  canvas: HTMLCanvasElement;
  renderer: RootState['gl'];
  valleyScene: Pick<RootState, 'scene' | 'camera'>;
  render: () => void;
  startHoverTransition: () => void;
  stopHoverTransition: () => void;
  destroy: () => void;
}

interface ValleyAudio {
  isInitialized: boolean;
  getMuteState: () => boolean;
  audioManager: { audioContext: AudioContext } | null;
  initAudio: () => Promise<void>;
  toggleMute: () => boolean;
  muteBackgroundMusic: () => void;
  stopBackgroundMusic: () => void;
}

export type GetValleyAudio = () => ValleyAudio;

type ValleyConstructor = new (container: HTMLElement, onLoad: () => void, onIntro: () => void) => ValleyScene;
type ConnectFrames = (scene: ValleyScene) => Promise<() => void>;

declare global {
  interface Window {
    webpackChunkFlowerRoad?: Array<[number[], object, (loadModule: (id: number) => unknown) => void]>;
    __GE?: { et: () => ValleyConstructor; Y: () => GetValleyAudio };
    FlowerRoadFrames?: { connect: ConnectFrames };
  }
}

function loadScript(path: string) {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = path;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error(`Failed to load ${path}`));
    };
    document.head.append(script);
  });
}

async function loadEngine() {
  if (!window.webpackChunkFlowerRoad) await loadScript('/valley/engine.js');
  // The bridge uses the original webpack module IDs and must load second.
  if (!window.FlowerRoadFrames) await loadScript('/valley/fiber.js');
  if (!window.__GE) {
    window.webpackChunkFlowerRoad?.push([[90001], {}, requireModule => requireModule(889)]);
  }
  if (!window.__GE || !window.FlowerRoadFrames) throw new Error('Valley engine unavailable');
  return { Valley: window.__GE.et(), getAudio: window.__GE.Y(), connect: window.FlowerRoadFrames.connect };
}

let loading: ReturnType<typeof loadEngine> | undefined;

/** Shares one engine download across mounts, including React development-mode remounts. */
export function loadValleyEngine() {
  loading ??= loadEngine().catch(error => {
    loading = undefined;
    throw error;
  });
  return loading;
}
