import React, { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc, Timestamp } from 'firebase/firestore';

import { db } from "../firebase/config";




const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('approved');

  const fetchUsers = async () => {
    const usersCollection = collection(db, 'users');
    const snapshot = await getDocs(usersCollection);
    const usersData = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Check and update expired trials
    const now = new Date();
    const updates = [];

    for (const user of usersData) {
      if (user.trialUntil && user.trialUntil.toDate() < now && user.approved && !user.subscription) {
        // Trial expired, unapprove user
        const userRef = doc(db, 'users', user.id);
        updates.push(updateDoc(userRef, { 
          approved: false,
          trialExpired: true 
        }));
        user.approved = false;
        user.trialExpired = true;
      }
    }

    await Promise.all(updates);
    setUsers(usersData);
  };

  const approveUser = async (id) => {
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { 
      approved: true,
      trialExpired: false 
    });
    fetchUsers();
  };

  const unapproveUser = async (id) => {
    const confirm = window.confirm("Tu veux vraiment désactiver cet utilisateur ?");
    if (!confirm) return;

    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { 
      approved: false, 
      paused: false, 
      subscription: null,
      trialUntil: null 
    });
    fetchUsers();
  };

  const applyTrial = async (id, hours = 48) => {
    const endTime = Timestamp.fromDate(new Date(Date.now() + hours * 3600 * 1000));
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { 
      approved: true, 
      trialUntil: endTime,
      trialExpired: false 
    });
    fetchUsers();
  };

  const extendTrial = async (id, hours = 48) => {
    const endTime = Timestamp.fromDate(new Date(Date.now() + hours * 3600 * 1000));
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { 
      approved: true,
      trialUntil: endTime,
      trialExpired: false 
    });
    fetchUsers();
  };

  useEffect(() => { 
    fetchUsers();
    // Auto-refresh every minute to check expired trials
    const interval = setInterval(fetchUsers, 60000);
    return () => clearInterval(interval);
  }, []);

  const filteredUsers = users.filter(user => 
    `${user.nom} ${user.prenom} ${user.email}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const now = new Date();
  
  const tabs = {
    approved: filteredUsers.filter(u => u.approved && !u.subscription && !u.trialUntil),
    activeTrial: filteredUsers.filter(u => u.approved && u.trialUntil && u.trialUntil.toDate() > now && !u.subscription),
    expiredTrial: filteredUsers.filter(u => u.trialUntil && (!u.approved || u.trialUntil.toDate() < now) && !u.subscription),
    unapproved: filteredUsers.filter(u => !u.approved && !u.trialUntil && !u.trialExpired),
    subscribed: filteredUsers.filter(u => u.subscription)
  };

  const getTrialTimeLeft = (trialUntil) => {
    if (!trialUntil) return null;
    const end = trialUntil.toDate();
    const diff = end - now;
    if (diff < 0) return "Expiré";
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours}h ${minutes}m restantes`;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Gestion des utilisateurs</h1>
      
      <input 
        type="text" 
        placeholder="🔍 Rechercher par nom ou email..." 
        className="mb-6 w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
        value={searchTerm} 
        onChange={e => setSearchTerm(e.target.value)} 
      />
      
      <div className="mb-6 flex gap-3 flex-wrap">
        <button 
          onClick={() => setActiveTab('approved')} 
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'approved' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300'}`}>
          ✅ Approuvés ({tabs.approved.length})
        </button>
        <button 
          onClick={() => setActiveTab('activeTrial')} 
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'activeTrial' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300'}`}>
          🕒 Trial Actif ({tabs.activeTrial.length})
        </button>
        <button 
          onClick={() => setActiveTab('expiredTrial')} 
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'expiredTrial' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300'}`}>
          ⏰ Trial Expiré ({tabs.expiredTrial.length})
        </button>
        <button 
          onClick={() => setActiveTab('unapproved')} 
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'unapproved' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300'}`}>
          ❌ En attente ({tabs.unapproved.length})
        </button>
        <button 
          onClick={() => setActiveTab('subscribed')} 
          className={`px-4 py-2 rounded-lg font-medium transition ${activeTab === 'subscribed' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 hover:bg-gray-300'}`}>
          💼 Abonnés ({tabs.subscribed.length})
        </button>
      </div>

      <div className="space-y-4">
        {tabs[activeTab].map(user => {
          const isTrialActive = user.trialUntil && user.trialUntil.toDate() > now;
          const isTrialExpired = user.trialUntil && user.trialUntil.toDate() < now;
          
          return (
            <div key={user.id} className="border border-gray-200 p-5 rounded-lg flex justify-between items-center shadow-sm hover:shadow-md transition">
              <div className="flex-1">
                <p className="text-lg font-semibold">{user.nom} {user.prenom}</p>
                <p className="text-gray-600"><strong>Email:</strong> {user.email}</p>
                
                {user.subscription && (
                  <p className="text-green-600 font-medium mt-1">
                    📅 Abonné jusqu'à: {user.subscription.toDate().toLocaleDateString('fr-FR')}
                  </p>
                )}
                
                {isTrialActive && (
                  <div className="mt-2">
                    <p className="text-yellow-600 font-medium">
                      🕒 Trial actif: {getTrialTimeLeft(user.trialUntil)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Fin: {user.trialUntil.toDate().toLocaleString('fr-FR')}
                    </p>
                  </div>
                )}
                
                {isTrialExpired && (
                  <div className="mt-2">
                    <p className="text-red-600 font-medium">
                      ⏰ Trial expiré le: {user.trialUntil.toDate().toLocaleString('fr-FR')}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 flex-wrap justify-end">
                {activeTab === 'unapproved' && (
                  <>
                    <button 
                      onClick={() => approveUser(user.id)} 
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition">
                      ✅ Approuver
                    </button>
                    <button 
                      onClick={() => applyTrial(user.id)} 
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium transition">
                      🕒 Trial 48h
                    </button>
                  </>
                )}
                
                {activeTab === 'expiredTrial' && (
                  <>
                    <button 
                      onClick={() => extendTrial(user.id)} 
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg font-medium transition">
                      ➕ Prolonger 48h
                    </button>
                    <button 
                      onClick={() => approveUser(user.id)} 
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition">
                      ✅ Approuver
                    </button>
                  </>
                )}
                
                {(activeTab === 'approved' || activeTab === 'activeTrial' || activeTab === 'subscribed') && (
                  <button 
                    onClick={() => unapproveUser(user.id)} 
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition">
                    🚫 Désactiver
                  </button>
                )}
                
                {activeTab === 'activeTrial' && (
                  <button 
                    onClick={() => extendTrial(user.id)} 
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition">
                    ➕ +48h
                  </button>
                )}
              </div>
            </div>
          );
        })}
        
        {tabs[activeTab].length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Aucun utilisateur trouvé dans cette catégorie.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersList;