import Hero from '../components/hero';
import SiteHeader from '../components/site-header';
import SoundControl from '../components/sound-control';

export default function Home() {
  return (
    <div id="ui" className="fixed inset-0 z-2 pointer-events-none on">
      <SiteHeader />
      <Hero />
      <SoundControl />
    </div>
  );
}
