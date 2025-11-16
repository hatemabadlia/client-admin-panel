import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";

// --- STEP 1: Create your price logic function ---
// This function checks a user's year and returns the price.
const getSubscriptionPrice = (user) => {
  const year = user.year; // e.g., "2ᵉ Année"
  
  // List of student years that cost 1000
  const studentYears = [
    "1ᵉ Année", 
    "2ᵉ Année", 
    "3ᵉ Année", 
    "4ᵉ Année", 
    "5ᵉ Année",
    "6ᵉ Année" // (Added 6th year just in case)
  ];

  if (studentYears.includes(year)) {
    return 1000; // 1000 DA
  }
  
  // Check for 'Résidant'
  // (We check 'year' field. If 'Résidant' is in 'specialite', change this to user.specialite)
  if (year === "Résidant") { 
    return 250; // 250 DA
  }
  
  // Default price if no match (e.g., admin, other types)
  return 0; 
};


const Comptabilite = () => {
  const [users, setUsers] = useState([]); // State to hold your user list
  const [loading, setLoading] = useState(true);

  // --- STEP 2: Fetch your real user data ---
  useEffect(() => {
    // This function runs when the component loads
    const fetchUsers = async () => {
      setLoading(true);
      try {
        // !!! REPLACE THIS with your real database call (e.g., Firebase) !!!
        // Example for Firestore:
        // const querySnapshot = await getDocs(collection(db, "users"));
        // const userList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // --- This is MOCK data for the example. Delete this part. ---
        const mockUserData = [
          { id: 1, email: "user1@gmail.com", nom: "Zairi", prenom: "Akram", year: "2ᵉ Année", specialite: "Pharmacie", approved: true },
          { id: 2, email: "doctor@test.com", nom: "Doctor", prenom: "Test", year: "Résidant", specialite: "Chirurgie", approved: true },
          { id: 3, email: "student5@web.com", nom: "Student", prenom: "Five", year: "5ᵉ Année", specialite: "Médecine", approved: false },
          { id: 4, email: "test991@gmail.com", nom: "test999", prenom: "999", year: "2ᵉ Année", specialite: "Pharmacie", approved: true },
        ];
        // --- End of MOCK data ---

        // setUsers(userList); // <-- Use this for your REAL data
        setUsers(mockUserData); // <-- Use this for the MOCK data
        
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []); // The empty array [] means this runs only ONCE

  
  // --- STEP 3: Calculate totals automatically ---
  // useMemo will re-calculate ONLY when the 'users' list changes.
  const totalRevenue = useMemo(() => {
    // We filter for only 'approved' users, then sum their prices
    return users
      .filter(user => user.approved) // Only count approved users
      .reduce((total, user) => total + getSubscriptionPrice(user), 0);
  }, [users]);
  
  const activeSubscriptions = useMemo(() => {
    // Just count the number of approved users
    return users.filter(user => user.approved).length;
  }, [users]);

  const pendingSubscriptions = useMemo(() => {
    return users.filter(user => !user.approved).length;
  }, [users]);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading user data...
      </div>
    );
  }

  // --- STEP 4: Display the data in your component ---
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header and Back Button */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">📊 Comptabilité</h1>
          <Link
            to="/admin"
            className="bg-gray-500 text-white px-4 py-2 rounded-xl hover:bg-gray-600 transition"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        {/* 1. Stats Cards (now using calculated data) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-gray-500 text-sm font-semibold uppercase">Total Revenue (Approved)</h3>
            <p className="text-3xl font-bold mt-2">{totalRevenue} DA</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-gray-500 text-sm font-semibold uppercase">Active Subscriptions</h3>
            <p className="text-3xl font-bold mt-2">{activeSubscriptions}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-gray-500 text-sm font-semibold uppercase">Pending Approval</h3>
            <p className="text-3xl font-bold mt-2 text-yellow-600">{pendingSubscriptions}</p>
          </div>
        </div>

        {/* 2. User Subscription Table (Updated) */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4">User Subscriptions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="py-3 px-4 font-semibold">Email</th>
                  <th className="py-3 px-4 font-semibold">Full Name</th>
                  <th className="py-3 px-4 font-semibold">Year / Type</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{user.email}</td>
                    <td className="py-3 px-4">{user.nom} {user.prenom}</td>
                    <td className="py-3 px-4">{user.year}</td>
                    <td className="py-3 px-4 font-medium">
                      {getSubscriptionPrice(user)} DA
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium
                          ${user.approved ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}
                        `}
                      >
                        {user.approved ? "Approved" : "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comptabilite;