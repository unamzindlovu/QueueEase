import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { API_URL } from '../config';

const BookAppointment = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [service, setService] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [date, setDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch service AND staff list
  useEffect(() => {
    axios.get(`http://127.0.0.1:8000/api/services/${id}/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setService(res.data))
      .catch(err => setError("Could not load service."));

    axios.get('http://127.0.0.1:8000/api/staff/', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        setStaffList(res.data);
        if (res.data.length > 0) setSelectedStaff(res.data[0].id);
      })
      .catch(err => console.error("Could not load staff"));
  }, [id, token]);

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;
    setDate(selectedDate);
    setSelectedTime('');

    if (selectedDate) {
      setAvailableSlots(['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!date || !selectedTime || !selectedStaff) {
      return setError("Please select a staff member, date, and time.");
    }

    try {
      await axios.post('http://127.0.0.1:8000/api/appointments/', {
        service: service.id,
        staff: selectedStaff,
        date: date,
        start_time: selectedTime + ':00',
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSuccess("Appointment booked successfully!");
      setTimeout(() => navigate('/'), 2000); 
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.non_field_errors) {
        setError("This time slot is already booked. Please choose another time or staff member.");
      } else {
        setError("Failed to book. The time slot might be taken, or the server is down.");
      }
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
          <div className="card shadow-sm border-primary">
            <div className="card-body">
              <h3 className="text-primary">{service.name}</h3>
              <p className="text-muted">{service.description}</p>
              <h4 className="text-success">R{service.price}</h4>
              <p>{service.duration_minutes} minutes</p>
            </div>
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="mb-4">Select Date & Staff</h3>
              
              {error && <div className="alert alert-danger">{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}

              <form onSubmit={handleBook}>
                
                {/* STAFF SELECTION CARDS */}
                <div className="mb-4">
                  <label className="form-label fw-bold mb-2">Choose Staff Member:</label>
                  <div className="row g-2">
                    {staffList.map(staff => (
                      <div className="col-md-6" key={staff.id}>
                        <div 
                          className={`card h-100 ${selectedStaff === staff.id ? 'border-primary border-3 shadow' : 'border-light'}`}
                          onClick={() => setSelectedStaff(staff.id)}
                          style={{ cursor: 'pointer', transition: 'all 0.2s', backgroundColor: selectedStaff === staff.id ? '#f0f8ff' : 'white' }}
                        >
                          <div className="card-body p-3">
                            <h6 className="mb-1 text-primary">
                              {staff.first_name || staff.username}
                            </h6>
                            <p className="small text-muted mb-1">
                              <strong>Specialty:</strong> {staff.specialty || 'General'}
                            </p>
                            <p className="small text-warning mb-2">
                              {staff.average_rating ? `★ ${staff.average_rating} / 5` : 'No ratings yet'}
                            </p>
                            <p className="small text-muted mb-0" style={{ fontSize: '0.8rem' }}>
                              {staff.bio || 'No bio available.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Choose Date:</label>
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
                    <label className="form-label fw-bold">Available Times:</label>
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