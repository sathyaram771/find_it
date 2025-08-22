import React, { useState } from 'react';
import '../styles/Signup.css';
import { useNavigate } from 'react-router-dom';
import Emnavbar from '../components/empty_navbar';
import { supabase } from '../authentication/supabase';

function Signup() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    // Check if user already exists in Supabase Auth
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser) {
      alert('User already registered with this email.');
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      alert(authError.message);
      return;
    }

    // Insert to users table
    const { error: insertError } = await supabase
      .from('users')
      .insert([{ name, email, password }]);

    if (insertError) {
      alert(insertError.message);
    } else {
      alert('Account created successfully. Please confirm your email before logging in.');
      navigate('/');
    }
  };

  return (
    <div>
      <Emnavbar />
      <form className="form-container form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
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
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <button type="submit">Signup</button>
      </form>
      <button
        className="auth-switch-btn"
        style={{ color: 'red', backgroundColor: 'peachpuff', marginLeft: '650px' }}
        onClick={() => navigate('/')}
      >
        Already have Account? Login
      </button>
    </div>
  );
}

export default Signup;
