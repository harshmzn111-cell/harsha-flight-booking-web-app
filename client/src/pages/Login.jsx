import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const backendURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post(`${backendURL}/api/auth/login`, {
        email,
        password,
      });

      // Store token in localStorage
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('email', response.data.email);

      alert('Login successful!');
      console.log(response.data);
      navigate('/dashboard');
     
    } catch (err) {
      const errorMsg = err.response?.data?.msg || 'Login failed!';
      setError(errorMsg);
      alert(errorMsg);
      console.error(err.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>Login</h2>
        <form onSubmit={handleLogin} className="auth-form">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="error-message" style={{color: 'red', fontSize: '12px'}}>{error}</p>}
          <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <a href="/register">Register</a></p>
        <p style={{marginTop: '10px', textAlign: 'center', fontSize: '12px'}}>
          <a href="/forgot-password" style={{color: '#0066cc', textDecoration: 'underline'}}>Forgot Password?</a>
        </p>
      </div>
    </div>
  );
};

export default Login;
