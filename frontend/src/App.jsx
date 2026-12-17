import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext, useEffect, useState } from 'react';
import Login from './pages/Login';
import BookAppointment from './pages/BookAppointment';
import MyAppointments from './pages/MyAppointments';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Register from './pages/Register';
import Landing from './pages/Landing';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { API_URL } from './config';

// --- The Home Page Component ---
const Home = () => {
  const { logout } = useContext(AuthContext);
  const [services, setServices] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/api/services/`)
      .then(response => setServices(response.data))
      .catch(err => setError("Failed to connect to the backend."));
  }, []);

  return (
    <div className="container mt-5">
      <div className="navbar-custom d-flex justify-content-between align-items-center mb-5">
        <div>
          <h1 className="display-4 mb-1 fw-bold">QueueEase</h1>
          <p className="lead mb-0" style={{ color: 'var(--qe-text)' }}>Smart Appointment Booking & Queue Management</p>
        </div>
        <div>
          {localStorage.getItem('role') === 'ADMIN' && (
            <Link to="/admin-dashboard" className="btn btn-outline-primary me-2">Admin Dashboard</Link>
          )}
          <Link to="/my-appointments" className="btn btn-outline-primary me-2">My Appointments</Link>
          <button onClick={logout} className="btn btn-danger">Logout</button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <h2 className="mb-4 fw-bold text-dark">Our Services</h2>
      <div className="row">
        {services.length === 0 ? <p>No services available right now.</p> : 
          services.map(service => (
            <div className="col-md-4 mb-4" key={service.id}>
              <div className="card h-100">
                {service.image_url && (
                  <img 
                    src={service.image_url} 
                    className="card-img-top" 
                    alt={service.name} 
                    style={{ height: '180px', objectFit: 'cover' }} 
                  />
                )}
                <div className="card-body p-4 d-flex flex-column">
                  <h5 className="card-title text-dark fw-bold mb-2">{service.name}</h5>
                  <p className="card-text text-muted small flex-grow-1">{service.description || "Professional grooming service."}</p>
                  <div className="d-flex justify-content-between align-items-center mt-3 mb-3">
                    <span className="fs-4 fw-bold text-success">R{service.price}</span>
                    <span className="badge bg-light text-dark border">{service.duration_minutes} mins</span>
                  </div>
                  <Link to={`/book/${service.id}`} className="btn btn-primary w-100">Book Now</Link>
                </div>
              </div>
            </div>
          ))
        }
      </div>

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

const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* PUBLIC LANDING PAGE */}
          <Route path="/" element={<Landing />} />
          
          {/* PROTECTED CUSTOMER HOME */}
          <Route path="/home" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          
          <Route path="/book/:id" element={
            <ProtectedRoute>
              <BookAppointment />
            </ProtectedRoute>
          } />
          <Route path="/my-appointments" element={
            <ProtectedRoute>
              <MyAppointments />
            </ProtectedRoute>
          } />
          <Route path="/staff" element={
            <ProtectedRoute>
              <StaffDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin-dashboard" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;