import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_URL}/analytics/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setStats(res.data))
    .catch(err => {
      console.error(err);
      if (err.response?.status === 403) {
        alert("You are not authorized to view this page.");
        navigate('/');
      }
    });
  }, [token, navigate]);

  if (!stats) return <div className="text-center mt-5">Loading analytics...</div>;

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary fw-bold">Admin Dashboard</h2>
        <div>
          <Link to="/" className="btn btn-outline-secondary me-2">Home</Link>
          <button onClick={logout} className="btn btn-danger">Logout</button>
        </div>
      </div>

      <div className="row mb-4">
        {/* Revenue Card */}
        <div className="col-md-4">
          <div className="card shadow-sm border-success">
            <div className="card-body text-center">
              <h6 className="text-muted text-uppercase mb-2">Total Revenue</h6>
              <h2 className="text-success fw-bold">R{stats.total_revenue}</h2>
            </div>
          </div>
        </div>

        {/* Total Appointments Card */}
        <div className="col-md-4">
          <div className="card shadow-sm border-primary">
            <div className="card-body text-center">
              <h6 className="text-muted text-uppercase mb-2">Total Bookings</h6>
              <h2 className="text-primary fw-bold">{stats.total_appointments}</h2>
            </div>
          </div>
        </div>

        {/* Completed Appointments Card */}
        <div className="col-md-4">
          <div className="card shadow-sm border-info">
            <div className="card-body text-center">
              <h6 className="text-muted text-uppercase mb-2">Completed Services</h6>
              <h2 className="text-info fw-bold">{stats.completed_appointments}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mt-5">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">Top Performing Staff</h5>
        </div>
        <div className="card-body">
          {stats.top_staff.length === 0 ? (
            <p className="text-muted">No completed appointments yet.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {stats.top_staff.map((staff, index) => (
                <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                  <span className="fw-bold">{staff.staff__username}</span>
                  <span className="badge bg-primary rounded-pill">{staff.completed_count} completed</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;