import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { API_URL } from '../config';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  const { token } = useContext(AuthContext);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get(`${API_URL}/appointments/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching appointments:", err);
      setLoading(false);
    }
  };

  const handleCancelSubmit = async () => {
    try {
      await axios.post(`${API_URL}/appointments/${cancelId}/cancel/`, 
        { reason: cancelReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCancelId(null); 
      setCancelReason('');
      fetchAppointments(); 
    } catch (err) {
      console.error("Error cancelling:", err);
      alert("Failed to cancel appointment.");
    }
  };

  const handleRate = async (id, rating) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/appointments/${id}/rate/`, 
        { rating },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAppointments();
    } catch (err) {
      console.error("Rating failed:", err);
      alert("Failed to submit rating.");
    }
  };

  const upcomingAppointments = appointments.filter(a => ['PENDING', 'CONFIRMED'].includes(a.status));
  const historyAppointments = appointments.filter(a => ['COMPLETED', 'CANCELLED'].includes(a.status));

  const AppointmentCard = ({ apt }) => (
    <div className="col-md-6 mb-4" key={apt.id}>
      <div className="card shadow-sm h-100">
        <div className="card-header d-flex justify-content-end align-items-center">
          <span className={`badge ${
            apt.status === 'PENDING' ? 'bg-warning text-dark' : 
            apt.status === 'CONFIRMED' ? 'bg-primary' : 
            apt.status === 'COMPLETED' ? 'bg-success' : 'bg-danger'
          }`}>
            {apt.status}
          </span>
        </div>
        <div className="card-body d-flex flex-column">
          <h5 className="card-title text-primary">{apt.service_name}</h5>
          <p className="card-text mb-1"><strong>Date:</strong> {apt.date}</p>
          <p className="card-text mb-1"><strong>Time:</strong> {apt.start_time.substring(0, 5)}</p>
          <p className="card-text text-muted small">Assigned to: {apt.staff_name}</p>
          
          {apt.status === 'CONFIRMED' && apt.queue_position && (
            <div className="alert alert-info mt-3 text-center">
              <h5 className="mb-0">You are #{apt.queue_position} in the queue</h5>
            </div>
          )}

          {apt.status === 'CANCELLED' && apt.cancellation_reason && (
            <div className="alert alert-danger mt-3 small">
              <strong>Cancelled by {apt.cancelled_by}:</strong> {apt.cancellation_reason}
            </div>
          )}

          {apt.status === 'COMPLETED' && (
            <div className="mt-3 text-center">
              {apt.rating ? (
                <div className="text-warning fs-5">
                  {'★'.repeat(apt.rating)}
                  <span className="text-muted fs-6">{'☆'.repeat(5 - apt.rating)}</span>
                  <small className="text-muted d-block mt-1">You rated this service {apt.rating}/5</small>
                </div>
              ) : (
                <div>
                  <p className="small text-muted mb-1">Rate your service:</p>
                  <div className="d-flex justify-content-center gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button 
                        key={star}
                        onClick={() => handleRate(apt.id, star)}
                        className="btn btn-sm btn-outline-warning p-1"
                        style={{ fontSize: '1.2rem', lineHeight: '1' }}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-auto">
            {apt.status === 'PENDING' && (
              <button 
                onClick={() => setCancelId(apt.id)} 
                className="btn btn-outline-danger btn-sm w-100 mt-3"
              >
                Cancel Appointment
              </button>
            )}
          </div>

          <p className="text-muted small mt-3 mb-0" style={{ fontSize: '0.7rem' }}>
            Ref: {apt.reference_code}
          </p>
        </div>
      </div>
    </div>
  );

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
        <>
          <h4 className="mb-3 text-secondary border-bottom pb-2">Upcoming Appointments</h4>
          {upcomingAppointments.length === 0 ? (
            <p className="text-muted mb-5">No upcoming appointments.</p>
          ) : (
            <div className="row mb-5">
              {upcomingAppointments.map(apt => <AppointmentCard key={apt.id} apt={apt} />)}
            </div>
          )}

          <h4 className="mb-3 text-secondary border-bottom pb-2">Haircut History</h4>
          {historyAppointments.length === 0 ? (
            <p className="text-muted">No past appointments yet.</p>
          ) : (
            <div className="row">
              {historyAppointments.map(apt => <AppointmentCard key={apt.id} apt={apt} />)}
            </div>
          )}
        </>
      )}

      {cancelId && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Cancel Appointment</h5>
                <button type="button" className="btn-close" onClick={() => setCancelId(null)}></button>
              </div>
              <div className="modal-body">
                <p>Please tell us why you are cancelling:</p>
                <select className="form-select mb-3" onChange={(e) => setCancelReason(e.target.value)}>
                  <option value="">Select a reason...</option>
                  <option value="Schedule conflict">Schedule conflict</option>
                  <option value="Feeling unwell">Feeling unwell</option>
                  <option value="Found another salon">Found another salon</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setCancelId(null)}>Close</button>
                <button className="btn btn-danger" onClick={handleCancelSubmit} disabled={!cancelReason}>Confirm Cancellation</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;