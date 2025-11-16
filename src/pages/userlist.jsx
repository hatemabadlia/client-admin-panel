// src/pages/AdminUsersList.jsx
import React, { useEffect, useState } from 'react';
import { db, Timestamp } from '../firebase/config';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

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
    setUsers(usersData);
  };

  const approveUser = async (id) => {
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { approved: true });
    fetchUsers();
  };

  const unapproveUser = async (id) => {
    const confirm = window.confirm("Tu veux vraiment désactiver cet utilisateur ?");
    if (!confirm) return;

    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { approved: false, paused: false, subscription: null });
    fetchUsers();
  };

  const applyTrial = async (id, hours = 48) => {
    const endTime = Timestamp.fromDate(new Date(Date.now() + hours * 3600 * 1000));
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { approved: true, trialUntil: endTime });
    fetchUsers();
  };

  useEffect(() => { fetchUsers(); }, []);

  const filteredUsers = users.filter(user => `${user.nom} ${user.prenom}`.toLowerCase().includes(searchTerm.toLowerCase()));

  const tabs = {
    approved: filteredUsers.filter(u => u.approved && !u.subscription),
    unapproved: filteredUsers.filter(u => !u.approved),
    subscribed: filteredUsers.filter(u => u.subscription)
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Gestion des utilisateurs</h1>
      <input type="text" placeholder="🔍 Rechercher par nom..." className="mb-4 w-full px-4 py-2 border rounded" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
      <div className="mb-6 flex gap-4">
        <button onClick={() => setActiveTab('approved')} className={`px-4 py-2 rounded ${activeTab === 'approved' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>✅ Approuvés</button>
        <button onClick={() => setActiveTab('unapproved')} className={`px-4 py-2 rounded ${activeTab === 'unapproved' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>❌ En attente</button>
        <button onClick={() => setActiveTab('subscribed')} className={`px-4 py-2 rounded ${activeTab === 'subscribed' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>💼 Abonnés (1 an)</button>
      </div>

      <div className="space-y-4">
        {tabs[activeTab].map(user => (
          <div key={user.id} className="border p-4 rounded flex justify-between items-center shadow">
            <div>
              <p><strong>Nom:</strong> {user.nom} {user.prenom}</p>
              <p><strong>Email:</strong> {user.email}</p>
              {user.subscription && <p><strong>📅 Abonné jusqu’à:</strong> {user.subscription.toDate().toLocaleString()}</p>}
              {user.trialUntil && <p><strong>⏳ Trial until:</strong> {user.trialUntil.toDate().toLocaleString()}</p>}
            </div>
            <div className="flex gap-2">
              {activeTab === 'unapproved' && (
                <>
                  <button onClick={() => approveUser(user.id)} className="bg-green-500 text-white px-3 py-1 rounded">✅ Approuver</button>
                  <button onClick={() => applyTrial(user.id)} className="bg-yellow-500 text-white px-3 py-1 rounded">🕒 Free Trial 48h</button>
                </>
              )}
              {activeTab !== 'unapproved' && (
                <button onClick={() => unapproveUser(user.id)} className="bg-red-600 text-white px-3 py-1 rounded">🚫 Désactiver</button>
              )}
            </div>
          </div>
        ))}
        {tabs[activeTab].length === 0 && <p className="text-gray-500 text-center mt-4">Aucun utilisateur trouvé.</p>}
      </div>
    </div>
  );
};

export default UsersList;
