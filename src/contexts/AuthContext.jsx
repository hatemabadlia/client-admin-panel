// src/contexts/AuthContext.jsx (مثال مبسط)

import React, { useContext, useState, useEffect } from 'react';
import { auth } from '../firebase/config'; // تأكد من استيراد auth من ملفك
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = React.createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // يستمع لتغير حالة المصادقة (تسجيل دخول أو خروج)
    const unsubscribe = onAuthStateChanged(auth, user => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe; // تنظيف المستمع عند إزالة المكون
  }, []);

  const value = {
    currentUser
    // يمكنك إضافة وظائف تسجيل الدخول/الخروج هنا
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children} 
    </AuthContext.Provider>
  );
}