import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Login.css';
import Emnavbar from '../components/empty_navbar';
import { supabase } from '../authentication/supabase';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('invalid login credentials')) {
        alert('Incorrect password or user not found.');
      } else if (msg.includes('email not confirmed')) {
        alert('Please confirm your email before logging in.');
      } else {
        alert('Login failed: ' + error.message);
      }
      return;
    }
    const userId = data.user.id;
    localStorage.setItem('user_id', userId.toString());
    localStorage.setItem('user_email',email);
    localStorage.setItem("isLoggedIn", "true");
    alert(email);
    alert(localStorage.getItem('user_id'));
    alert('Logged in successfully!');
    navigate('/home');
  };

  return (
    <div>
      <Emnavbar />
      <form className="form-container form" onSubmit={handleSubmit}>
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
        <button type="submit">Login</button>
      </form>
      <button
        className="auth-switch-btn"
        style={{ color: 'red', backgroundColor: 'peachpuff', marginLeft: '650px' }}
        onClick={() => navigate('/signup')}
      >
        Don't have an account? Signup
      </button>
    </div>
  );
}

export default Login;
