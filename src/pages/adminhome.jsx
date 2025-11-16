import React from "react";
import { useNavigate } from "react-router-dom";

const AdminHome = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-xl">
        {/* 👤 User List */}
        <button
          onClick={() => navigate("/admin/users")}
          className="bg-blue-500 text-white p-4 rounded-xl hover:bg-blue-600 transition"
        >
          👤 User List
        </button>

        {/* 🚀 Free Trial Config */}
        <button
          onClick={() => navigate("/admin/trial")}
          className="bg-green-500 text-white p-4 rounded-xl hover:bg-green-600 transition"
        >
          🚀 Free Trial Config
        </button>
        {/* ➕ Add Course */}
        <button
          onClick={() => navigate("/admin/courses")}
          className="bg-purple-500 text-white p-4 rounded-xl hover:bg-purple-600 transition"
        >
          ➕ Add Course
        </button>

        {/* 📚 Add QSM */}
        <button
          onClick={() => navigate("/admin/add-qsm")}
          className="bg-yellow-500 text-white p-4 rounded-xl hover:bg-yellow-600 transition"
        >
          📚 Add QSM
        </button>

        {/* 📘 Add TD */}
        <button
          onClick={() => navigate("/admin/add-tdtp")}
          className="bg-cyan-500 text-white p-4 rounded-xl hover:bg-cyan-600 transition"
        >
          📘 Add TD TP
        </button>

        

        {/* 🧭 Add Session */}
        <button
          onClick={() => navigate("/admin/add-session")}
          className="bg-lime-500 text-white p-4 rounded-xl hover:bg-lime-600 transition"
        >
          🧭 Add Session
        </button>

        {/* 🪧 Espace Publicitaire */}
        <button
          onClick={() => navigate("/admin/espace-pub")}
          className="bg-pink-500 text-white p-4 rounded-xl hover:bg-pink-600 transition"
        >
          🪧 Espace Publicitaire
        </button>

        {/* 📊 Comptabilité */}
        <button
          onClick={() => navigate("/admin/comptabilite")}
          className="bg-indigo-500 text-white p-4 rounded-xl hover:bg-indigo-600 transition"
        >
          📊 Comptabilité
        </button>

        {/* 🖋 Change Landing Page */}
        <button
          onClick={() => navigate("/admin/change-landing")}
          className="bg-red-500 text-white p-4 rounded-xl hover:bg-red-600 transition"
        >
          🖋 Change Landing Page Details
        </button>

        {/* 🔑 Generate Activation Code */}
        <button
          onClick={() => navigate("/admin/generate-code")}
          className="bg-teal-500 text-white p-4 rounded-xl hover:bg-teal-600 transition"
        >
          🔑 Generate Activation Code
        </button>
      </div>
    </div>
  );
};

export default AdminHome;
