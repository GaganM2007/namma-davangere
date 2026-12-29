import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>Namma Davangere</strong> — Local Event &amp; Festival Information Portal (Davangere
          District, Karnataka)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <span>Public Portal (No Login Required)</span>
          <Link to="/about" style={{ fontWeight: 700 }}>
            About Us
          </Link>
          <Link to="/admin" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Admin Login →
          </Link>
        </div>
      </div>
    </footer>
  );
}
