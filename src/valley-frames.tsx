import { createRoot, useFrame } from '@react-three/fiber';
import type { ValleyScene } from '../lib/valley-engine';

function ValleyFrame({ draw }: { draw: () => void }) {
  // A positive priority lets the original composer draw the final image.
  useFrame(draw, 1);
  return null;
}

/** Connects Fiber to a running Gladeye valley, reusing its camera, renderer and clock. */
export async function connect(valley: ValleyScene) {
  const { canvas, renderer, valleyScene } = valley;
  const draw = valley.render;
  const root = createRoot(canvas);
  await root.configure({
    gl: renderer,
    scene: valleyScene.scene,
    camera: valleyScene.camera,
    dpr: renderer.getPixelRatio(),
    flat: renderer.toneMapping === 0,
    linear: renderer.outputColorSpace === 'srgb-linear',
    frameloop: 'never',
    onCreated({ advance }) {
      // The engine already schedules frames for the camera, scroll and audio.
      valley.render = () => advance(performance.now() / 1000, false);
    },
  });
  root.render(<ValleyFrame draw={draw} />);
  return () => root.unmount();
}
