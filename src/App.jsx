// src/App.jsx (التعديل النهائي)

import './App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import UsersList from './pages/userlist';
// ... (بقية الاستيرادات)

import AdminTrialSettings from './components/AdminTrialSettings';
import AdminHome from './pages/adminhome';
import Courses from './pages/Courses';
import ImportModules from './utils/ImportModules';
import GenerateCode from './pages/GenerateCode';
import AddQSM from './pages/AddQSM';
import AddTDTP from './pages/tdtp';
import AdminLogin from './components/AdminLogin'; // ✅ استيراد صفحة تسجيل الدخول
import AdminRoute from './components/AdminRoute'; // ✅ استيراد المسار المحمي
import GeneralStats from './pages/genralStat';

function App() {
  return (
     <BrowserRouter>
      <Routes>
        
        {/* ✅ مسار تسجيل الدخول (عام) */}
        <Route path="/login" element={<AdminLogin />} />
        
        {/* 🔒 المسارات المحمية للمدير فقط */}
        <Route path="/admin" element={<AdminRoute element={AdminHome} />} />
        <Route path="/admin/add-qsm" element={<AdminRoute element={AddQSM} />} />
        <Route path="/admin/users" element={<AdminRoute element={UsersList} />} />
        <Route path="/admin/trial" element={<AdminRoute element={AdminTrialSettings} />} />
        <Route path="/admin/courses" element={<AdminRoute element={Courses} />} />
        <Route path='/admin/generate-code' element={<AdminRoute element={GenerateCode} />} />
        <Route path="/admin/add-tdtp" element={<AdminRoute element={AddTDTP} />} />
        <Route path="/admin/comptabilite" element={<AdminRoute element={GeneralStats} />} />
        
        {/* ✅ المسارات الأخرى */}
        <Route path="/" element={<AdminHome />} /> 
        <Route path="/import" element={<ImportModules />} />


      </Routes>
    </BrowserRouter>
  )
}

export default App