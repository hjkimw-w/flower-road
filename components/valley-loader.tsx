export default function ValleyLoader({ loaded }: { loaded: boolean }) {
  return (
    <div
      id="loader"
      className={`loader fixed inset-0 z-3 grid place-items-center bg-black pointer-events-none ${loaded ? 'gone' : ''}`}
      role="status"
      aria-label="Loading the valley"
      aria-hidden={loaded}
    >
      <span className="rounded-full" />
    </div>
  );
}
