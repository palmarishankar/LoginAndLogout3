import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

axios.defaults.withCredentials = true;

const App=()=>{
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/auth/status');
      if (response.data.authenticated) {
        setIsAuthenticated(true);
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const endpoint = isLogin ? '/login' : '/register';
      const response = await axios.post(`http://localhost:5000/api/auth${endpoint}`, {
        email,
        password
      });

      setMessage(response.data.message);
      
      if (isLogin) {
        setIsAuthenticated(true);
        setUser(response.data.user);
      } else {
        setIsLogin(true);
        setMessage('Registration successful. Please log in.');
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'An error occurred');
    }
    setEmail("")
    setPassword("")
  };

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/logout');
      setIsAuthenticated(false);
      setUser(null);
      setMessage('Logged out successfully');
    } catch (error) {
      setMessage('Error logging out');
    }
    setEmail("")
    setPassword("")
  };

  if (isAuthenticated) {
    return (
      <div className="App">
        <div className="auth-container">
          <h2>Welcome, {user?.email}!</h2>
          <p>You are logged in.</p>
          <button onClick={handleLogout} className="btn btn-logout">
            Logout
          </button>
          {message && <p className="message">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="auth-container">
        <h2>{isLogin ? 'Login' : 'Register'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        <p>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span 
            className="toggle-auth" 
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Register' : 'Login'}
          </span>
        </p>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
}

export default App;