export default function SoundControl() {
  return (
    <div className="corner absolute flex items-center font-medium uppercase">
      <span>Scroll to wander</span><i aria-hidden="true" />
      <button
        id="sound"
        type="button"
        className="sound grid place-items-center"
        aria-pressed={false}
        aria-label="Ambient sound"
        disabled
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18V6L7.5 9.5Z" />
          <path className="waves" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
          <path className="mute" d="m16 10 4 4m0-4-4 4" />
        </svg>
      </button>
    </div>
  );
}
