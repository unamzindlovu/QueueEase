import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="landing-page">
      {/* FULL-WIDTH HERO SECTION */}
      <div 
        className="hero-section text-white d-flex align-items-center justify-content-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1920')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          width: '100vw',
          minHeight: '100vh',
          marginLeft: 'calc(-50vw + 50%)', // Breaks out of any container
        }}
      >
        <div className="container text-center">
          <h1 className="display-1 fw-bold mb-3" style={{ letterSpacing: '-1px' }}>
            EXPERIENCE THE BEST MEN'S GROOMING
          </h1>
          <p className="lead mb-4 fs-4">
            Precision fades, hot towel shaves, and a queue system that respects your time.
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link to="/login" className="btn btn-primary btn-lg px-5 py-3">Book Now</Link>
            <Link to="/register" className="btn btn-outline-light btn-lg px-5 py-3">Register</Link>
          </div>
        </div>
      </div>

      {/* FEATURES SECTION */}
      <div className="container my-5 py-5">
        <h2 className="text-center fw-bold mb-5 display-5">Why QueueEase?</h2>
        <div className="row text-center g-4">
          <div className="col-md-4">
            <div className="card h-100 p-4">
              <h3 className="text-primary"> Expert Barbers</h3>
              <p className="text-muted">Skilled professionals specializing in fades, beard trims, and classic cuts.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card h-100 p-4">
              <h3 className="text-primary"> Live Queue</h3>
              <p className="text-muted">Check in online, see your position in line, and arrive just in time.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card h-100 p-4">
              <h3 className="text-primary"> Rated by Customers</h3>
              <p className="text-muted">Real ratings from real clients help you choose the right barber.</p>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer-custom text-center">
        <div className="container">
          <p className="mb-1 fw-bold text-dark">
            QueueEase — Men's Grooming & Maintenance Lounge
          </p>
          <p className="mb-1">
            📞 <a href="tel:+27123456789">+27 12 345 6789</a> | 
            ✉️ <a href="mailto:hello@queueease.co.za">hello@queueease.co.za</a>
          </p>
          <p className="mb-0 small text-muted">
            © 2026 QueueEase. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;