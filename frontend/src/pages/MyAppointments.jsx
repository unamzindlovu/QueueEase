import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useContext(AuthContext);

  // Fetch appointments when the page loads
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
      console.error("Error fetching appointments:", err);
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    
    try {
      await axios.delete(`http://127.0.0.1:8000/api/appointments/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refresh the list after deleting
      fetchAppointments();
    } catch (err) {
      console.error("Error cancelling:", err);
      alert("Failed to cancel appointment.");
    }
  };

  if (loading) return <div className="text-center mt-5">Loading your appointments...</div>;

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Appointments</h2>
        <Link to="/" className="btn btn-outline-secondary">Back to Home</Link>
      </div>

      {appointments.length === 0 ? (
        <div className="alert alert-info">You don't have any appointments booked yet.</div>
      ) : (
        <div className="row">
          {appointments.map(apt => (
            <div className="col-md-6 mb-4" key={apt.id}>
              <div className="card shadow-sm">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <span className="fw-bold">{apt.reference_code}</span>
                  <span className={`badge ${apt.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-success'}`}>
                    {apt.status}
                  </span>
                </div>
                <div className="card-body">
                  <h5 className="card-title text-primary">{apt.service_name}</h5>
                  <p className="card-text mb-1"><strong>Date:</strong> {apt.date}</p>
                  <p className="card-text mb-1"><strong>Time:</strong> {apt.start_time.substring(0, 5)}</p>
                  <p className="card-text text-muted small">Assigned to: {apt.staff_name}</p>
                  
                  {/* SHOW QUEUE POSITION IF CHECKED IN */}
                  {apt.status === 'CONFIRMED' && apt.queue_position && (
                    <div className="alert alert-info mt-3 text-center">
                      <h5 className="mb-0">You are #{apt.queue_position} in the queue</h5>
                    </div>
                  )}
                  
                  {apt.status === 'PENDING' && (
                    <button 
                      onClick={() => handleCancel(apt.id)} 
                      className="btn btn-outline-danger btn-sm mt-3 w-100"
                    >
                      Cancel Appointment
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;