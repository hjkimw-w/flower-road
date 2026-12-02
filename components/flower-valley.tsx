'use client';

import { useValley } from '../hooks/use-valley';
import Hero from './hero';
import SiteHeader from './site-header';
import SoundControl from './sound-control';
import ValleyLoader from './valley-loader';

export default function FlowerValley() {
  const { container, phase, startHover, stopHover, audioReady, muted, toggleSound } = useValley();
  const unavailable = phase === 'unavailable';
  const visible = phase === 'ready' || unavailable;

  return (
    <>
      <div ref={container} id="valley" aria-hidden="true" className="fixed inset-0">
        <div className="js-canvas-container absolute inset-0" />
      </div>
      <div id="ui" inert={!visible} className={`fixed inset-0 z-2 pointer-events-none ${visible ? 'on' : ''}`}>
        <SiteHeader />
        <Hero onHoverStart={startHover} onHoverEnd={stopHover} />
        <SoundControl hidden={unavailable} enabled={audioReady && !unavailable} muted={muted} onToggle={toggleSound} />
      </div>
      <ValleyLoader loaded={phase !== 'loading'} />
      <p id="notice" role="status" className="notice fixed inset-x-0 z-2 text-center">
        {unavailable && 'The valley could not open. Check WebGL support and reload.'}
      </p>
    </>
  );
}
