import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const StaffDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useContext(AuthContext);
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    fetchData();
    fetchAvailability();
  }, []);

  const fetchData = async () => {
    try {
      const [aptRes, queueRes] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/appointments/', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://127.0.0.1:8000/api/queue/', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setAppointments(aptRes.data);
      setQueue(queueRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Error:", err);
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    try {
      // We can just check the current user's data from the API
      // (For simplicity, we will just assume true on load if the API doesn't have a specific endpoint for this yet)
      // Actually, let's rely on the toggle response to update the state.
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckIn = async (id) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/appointments/${id}/check_in/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Customer checked in successfully!");
      fetchData(); 
    } catch (err) {
      console.error(err);
      alert("Failed to check in.");
    }
  };

  const handleComplete = async (id) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/queue/${id}/complete/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Service completed!");
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to complete service.");
    }
  };

    const handleAccept = async (id) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/appointments/${id}/accept/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData(); 
    } catch (err) {
      console.error(err);
      alert("Failed to accept appointment.");
    }
  };

  const handleDecline = async (id) => {
    if (!window.confirm("Are you sure you want to decline this appointment?")) return;
    try {
      await axios.post(`http://127.0.0.1:8000/api/appointments/${id}/decline/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData(); 
    } catch (err) {
      console.error(err);
      alert("Failed to decline appointment.");
    }
  };

  const toggleAvailability = async () => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/toggle-availability/', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsAvailable(response.data.is_available);
      alert(`You are now ${response.data.is_available ? 'ONLINE' : 'OFFLINE'}`);
    } catch (err) {
      console.error(err);
      alert("Failed to change availability.");
    }
  };

  // Calculate daily workload
  const totalAppointments = appointments.length;
  const estimatedHours = ((totalAppointments * 30) / 60).toFixed(1);

  if (loading) return <div className="text-center mt-5">Loading dashboard...</div>;

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary">Staff Dashboard</h2>
        <div>
          {/* NEW AVAILABILITY BUTTON */}
          <button 
            onClick={toggleAvailability} 
            className={`btn me-2 ${isAvailable ? 'btn-success' : 'btn-secondary'}`}
          >
            {isAvailable ? '🟢 Available' : '🔴 Unavailable'}
          </button>

          <Link to="/" className="btn btn-outline-secondary me-2">Home</Link>
          <button onClick={logout} className="btn btn-danger">Logout</button>
        </div>
      </div>

      {/* WORKLOAD SUMMARY */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card bg-light border-0 shadow-sm">
            <div className="card-body">
              <h5 className="text-muted mb-1">Today's Workload</h5>
              <h3 className="mb-0 text-dark">
                {totalAppointments} Appointments <span className="text-muted fs-5">(~{estimatedHours} hours)</span>
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* LEFT COLUMN: TODAY'S SCHEDULE */}
        <div className="col-md-7">
          <div className="card shadow-sm mb-4">
            <div className="card-header bg-dark text-white">
              <h5 className="mb-0">Today's Schedule</h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Time</th>
                      <th>Service & Ref</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-muted">No appointments scheduled for today.</td>
                      </tr>
                    ) : (
                      appointments.map(apt => (
                        <tr key={apt.id}>
                          <td className="fw-bold">{apt.start_time.substring(0, 5)}</td>
                          <td>
                            <div>{apt.service_name}</div>
                            <small className="text-muted">{apt.reference_code}</small>
                            
                            {apt.status === 'CANCELLED' && apt.cancellation_reason && (
                              <div className="text-danger small mt-1">
                                <strong>Reason:</strong> {apt.cancellation_reason}
                              </div>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${
                              apt.status === 'PENDING' ? 'bg-warning text-dark' : 
                              apt.status === 'CONFIRMED' ? 'bg-success' : 
                              apt.status === 'CANCELLED' ? 'bg-danger' : 'bg-secondary'
                            }`}>
                              {apt.status}
                            </span>
                          </td>
                            <td>
                            {/* If PENDING, show Accept/Decline */}
                            {apt.status === 'PENDING' && (
                              <div className="d-flex gap-1">
                                <button onClick={() => handleAccept(apt.id)} className="btn btn-sm btn-success">
                                  Accept
                                </button>
                                <button onClick={() => handleDecline(apt.id)} className="btn btn-sm btn-outline-danger">
                                  Decline
                                </button>
                              </div>
                            )}

                            {/* If CONFIRMED, show Check In */}
                            {apt.status === 'CONFIRMED' && (
                              <button onClick={() => handleCheckIn(apt.id)} className="btn btn-sm btn-primary">
                                Check In
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE QUEUE */}
        <div className="col-md-5">
          <div className="card shadow-sm border-info">
            <div className="card-header bg-info text-white">
              <h5 className="mb-0">Live Queue</h5>
            </div>
            <div className="card-body">
              {queue.length === 0 ? (
                <p className="text-muted text-center">Queue is empty.</p>
              ) : (
                <div className="list-group">
                  {queue.map((entry, index) => (
                    <div key={entry.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <h5 className="mb-1">#{index + 1} - {entry.customer_name}</h5>
                        <small className="text-muted">{entry.service_name} ({entry.reference_code})</small>
                      </div>
                      <button onClick={() => handleComplete(entry.id)} className="btn btn-sm btn-success">
                        Complete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;