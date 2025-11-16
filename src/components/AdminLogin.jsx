// src/pages/AdminLogin.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase/config'; // تأكد من استيراد auth
import { signInWithEmailAndPassword } from 'firebase/auth';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      // محاولة تسجيل الدخول باستخدام Firebase Auth
      await signInWithEmailAndPassword(auth, email, password);
      
      // بعد نجاح تسجيل الدخول، سيقوم AdminRoute بالتحقق من الدور تلقائيًا
      // ننتقل إلى لوحة الإدارة
      navigate('/admin', { replace: true });

    } catch (err) {
      // عرض رسالة الخطأ للمستخدم
      setError('Login failed: Invalid email, password, or account status.');
      console.error(err);
    }
  };

  return (
    <div className="login-container">
      <h2>Admin Login</h2>
      <form onSubmit={handleLogin}>
        <div>
          <label>Email:</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>
        <div>
          <label>Password:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default AdminLogin;