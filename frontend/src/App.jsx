import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext, useEffect, useState } from 'react';
import Login from './pages/Login';
import BookAppointment from './pages/BookAppointment';
import MyAppointments from './pages/MyAppointments';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Register from './pages/Register';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

// --- The Home Page Component ---
const Home = () => {
  const { logout } = useContext(AuthContext);
  const [services, setServices] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/services/')
      .then(response => setServices(response.data))
      .catch(err => setError("Failed to connect to the backend."));
  }, []);

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h1 className="display-4 text-primary">QueueEase</h1>
          <p className="lead">Smart Appointment Booking & Queue Management</p>
        </div>
        <div>
          {/* Check if the logged-in user is an admin to show the dashboard link */}
          {localStorage.getItem('role') === 'ADMIN' && (
            <Link to="/admin-dashboard" className="btn btn-outline-primary me-2">Admin Dashboard</Link>
          )}
          <Link to="/my-appointments" className="btn btn-outline-primary me-2">My Appointments</Link>
          <button onClick={logout} className="btn btn-outline-danger">Logout</button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <h2 className="mb-4">Our Services</h2>
      <div className="row">
        {services.length === 0 ? <p>No services available right now.</p> : 
          services.map(service => (
            <div className="col-md-4 mb-4" key={service.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">{service.name}</h5>
                  <p className="card-text text-muted">{service.description || "No description provided."}</p>
                  <h6 className="text-success">R{service.price}</h6>
                  <p className="small text-muted">{service.duration_minutes} mins</p>
                  <Link to={`/book/${service.id}`} className="btn btn-primary w-100 mt-3">Book Now</Link>
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
};

// --- A Wrapper to protect pages that require login ---
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// --- The Main App Component ---
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={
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