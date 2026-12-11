import { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch data from our Django API
    axios.get('http://127.0.0.1:8000/api/services/')
      .then(response => {
        setServices(response.data);
      })
      .catch(err => {
        console.error(err);
        setError("Failed to connect to the backend. Is it running?");
      });
  }, []);

  return (
    <div className="container mt-5">
      <div className="text-center mb-5">
        <h1 className="display-4 text-primary">QueueEase</h1>
        <p className="lead">Smart Appointment Booking & Queue Management</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <h2 className="mb-4">Our Services</h2>
      <div className="row">
        {services.length === 0 ? (
          <p>No services available right now.</p>
        ) : (
          services.map(service => (
            <div className="col-md-4 mb-4" key={service.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">{service.name}</h5>
                  <p className="card-text text-muted">{service.description || "No description provided."}</p>
                  <h6 className="text-success">R{service.price}</h6>
                  <p className="small text-muted">{service.duration_minutes} mins</p>
                  <button className="btn btn-primary w-100 mt-3">Book Now</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;