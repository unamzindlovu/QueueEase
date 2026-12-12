import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

// Set up Axios to automatically attach the JWT token to every request
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  // On load, if we have a token, we can assume the user is logged in for now
  useEffect(() => {
    if (token) {
      // In a real app, you would fetch the user profile here using the token
      setUser({ loggedIn: true }); 
    }
  }, [token]);

    const login = async (username, password) => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/api/token/', {
        username,
        password,
      });
      const { access, refresh, role } = response.data; // Get role from response
      
      localStorage.setItem('token', access);
      localStorage.setItem('role', role); // Save role to local storage
      
      setToken(access);
      setUser({ loggedIn: true, role: role });
      return { success: true, role: role }; // Return role so the Login page can use it
    } catch (error) {
      return { success: false, message: "Invalid credentials" };
    }
  };

    const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};