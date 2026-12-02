interface HeroProps {
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

export default function Hero({ onHoverStart, onHoverEnd }: HeroProps) {
  return (
    <main className="hero absolute inset-x-0 top-1/2 flex flex-col items-center text-center">
      <h1>Flower Road</h1>
      <p className="cap">Rooted in nature.<br />Built for what’s next.</p>
      <a
        id="go"
        href="#"
        className="go grid place-items-center rounded-full"
        aria-label="See our work"
        onPointerEnter={onHoverStart}
        onPointerLeave={onHoverEnd}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) onHoverStart(); }}
        onBlur={onHoverEnd}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
      </a>
    </main>
  );
}
