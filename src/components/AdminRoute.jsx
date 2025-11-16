// src/components/AdminRoute.jsx (تأكد من أن هذا هو الكود المستخدم)

import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // ✅ يجب استخدامه لجلب المستخدم
import { db } from '../firebase/config'; // يجب استيراد Firestore
import { doc, getDoc } from 'firebase/firestore'; // إذا كنت تستخدم V9 SDK

const AdminRoute = ({ element: Element, ...rest }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth(); // 👈 نستخدم الـ Context هنا

  useEffect(() => {
    // 1. إذا لم يكن هناك مستخدم، ننهي التحميل ونبقى غير مدير
    if (!currentUser) {
      setLoading(false);
      return;
    }

    // 2. إذا كان هناك مستخدم، نتحقق من الدور (Role) في Firestore
    const userRef = doc(db, 'users', currentUser.uid); // افتراض استخدام V9 SDK
    getDoc(userRef)
      .then(docSnap => {
        if (docSnap.exists() && docSnap.data().role === 'admin') {
          setIsAdmin(true);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [currentUser]);

  if (loading) {
    return <div>Checking credentials...</div>;
  }

  // 3. قاعدة الحماية: إذا لم يكن المستخدم مسجل الدخول أو ليس مديراً، يتم توجيهه إلى /login
  if (!currentUser || !isAdmin) {
    return <Navigate to="/login" replace />;
  }

  // 4. إذا نجح التحقق، يتم عرض المكون الإداري
  return <Element {...rest} />;
};

export default AdminRoute;