import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const BookAppointment = () => {
  const { id } = useParams(); // Get the service ID from the URL
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [service, setService] = useState(null);
  const [date, setDate] = useState('');
  const [staff, setStaff] = useState([]); // For now, we'll just pick the first available staff
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

    // Fetch the service details when the page loads
  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/services/${id}/`, {
      headers: { Authorization: `Bearer ${token}` } // Add this header
    })
      .then(res => setService(res.data))
      .catch(err => {
        console.error("Error fetching service:", err.response?.data);
        setError("Could not load service. Are you logged in?");
      });
  }, [id, token]);

  // A simplified function to generate time slots for testing
  // In a real app, this would call a dedicated Django API endpoint that calculates free time
  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setDate(selectedDate);
    setSelectedTime('');

    // For this version, we will just generate standard 1-hour slots from 9am to 5pm
    // We will build the real backend availability logic in the next step
    if (selectedDate) {
      setAvailableSlots(['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!date || !selectedTime) {
      return setError("Please select a date and time.");
    }

    try {
      // Send the booking to Django
      await axios.post('http://127.0.0.1:8000/api/appointments/', {
        service: service.id,
        date: date,
        start_time: selectedTime + ':00',
        end_time: '17:00:00', // Hardcoded end time for now
        staff: 2, // Assuming staff1 is ID 2 based on our admin setup
        status: 'PENDING'
      }, {
        headers: { Authorization: `Bearer ${token}` } // Send the JWT token!
      });
      
      setSuccess("Appointment booked successfully!");
      setTimeout(() => navigate('/'), 2000); // Go back to home after 2 seconds
    } catch (err) {
      console.error(err);
      setError("Failed to book. The time slot might be taken, or the server is down.");
    }
  };

  if (!service) return <div className="text-center mt-5">Loading...</div>;

  return (
    <div className="container mt-5">
      <button className="btn btn-outline-secondary mb-4" onClick={() => navigate('/')}>
        &larr; Back to Home
      </button>

      <div className="row">
        <div className="col-md-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3>{service.name}</h3>
              <p className="text-muted">{service.description}</p>
              <h4 className="text-success">R{service.price}</h4>
              <p>{service.duration_minutes} minutes</p>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="mb-4">Select a Date & Time</h3>
              
              {error && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <form onSubmit={handleBook}>
                <div className="mb-3">
                  <label className="form-label">Choose Date:</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={date} 
                    onChange={handleDateChange} 
                    required 
                  />
                </div>

                {date && (
                  <div className="mb-4">
                    <label className="form-label">Available Times:</label>
                    <div className="d-flex flex-wrap gap-2">
                      {availableSlots.map(time => (
                        <button
                          type="button"
                          key={time}
                          className={`btn ${selectedTime === time ? 'btn-primary' : 'btn-outline-primary'}`}
                          onClick={() => setSelectedTime(time)}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button type="submit" className="btn btn-success w-100 mt-3" disabled={!selectedTime}>
                  Confirm Booking
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;