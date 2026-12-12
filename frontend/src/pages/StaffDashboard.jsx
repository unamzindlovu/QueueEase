import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const StaffDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useContext(AuthContext);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/appointments/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error:", err);
      setLoading(false);
    }
  };

  const handleCheckIn = async (id) => {
    try {
      // We will build this endpoint in Django in the next step
      await axios.post(`http://127.0.0.1:8000/api/appointments/${id}/check_in/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Customer checked in successfully!");
      fetchAppointments(); // Refresh the list
    } catch (err) {
      console.error(err);
      alert("Failed to check in. Check the console.");
    }
  };

  if (loading) return <div className="text-center mt-5">Loading schedule...</div>;

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary">Staff Dashboard</h2>
        <div>
          <Link to="/" className="btn btn-outline-secondary me-2">Home</Link>
          <button onClick={logout} className="btn btn-danger">Logout</button>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">Today's Schedule</h5>
        </div>
        <div className="card-body">
          {appointments.length === 0 ? (
            <p className="text-muted">No appointments scheduled.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Ref Code</th>
                    <th>Service</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(apt => (
                    <tr key={apt.id}>
                      <td>{apt.start_time.substring(0, 5)}</td>
                      <td><span className="badge bg-secondary">{apt.reference_code}</span></td>
                      <td>{apt.service_name}</td>
                      <td>Customer ID: {apt.customer}</td>
                      <td>
                        <span className={`badge ${apt.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-success'}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td>
                        {apt.status === 'PENDING' && (
                          <button 
                            onClick={() => handleCheckIn(apt.id)} 
                            className="btn btn-sm btn-primary"
                          >
                            Check In
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;