import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="container flex flex-col gap-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-foreground">Probability Distributions Masterclass</p>
          <p>
            Draft Edition · Sean Wong, Enterprise Architect &amp; ACTA-certified Technical Trainer,
            Singapore. All sample data is simulated with published seeds.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
          <Link to="/books" className="hover:text-primary">Books</Link>
          <Link to="/tutorials" className="hover:text-primary">Tutorials</Link>
          <Link to="/game" className="hover:text-primary">3D Lab</Link>
          <Link to="/library" className="hover:text-primary">Library</Link>
          <Link to="/about" className="hover:text-primary">About</Link>
        </nav>
      </div>
    </footer>
  );
}
