export default function SiteHeader() {
  return (
    <header className="absolute inset-x-0 top-0 flex items-center justify-between">
      <a className="logo font-medium" href="#">Flower Road</a>
      <nav aria-label="Main" className="flex items-center font-medium uppercase">
        <a href="#">Work</a>
        <a href="#">About</a>
        <a href="#">Journal</a>
        <a className="pill inline-flex items-center rounded-full" href="#">Let’s talk</a>
      </nav>
    </header>
  );
}
