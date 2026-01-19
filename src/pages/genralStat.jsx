import React, { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

import { db } from "../firebase/config";


const GeneralStats = () => {
  const [stats, setStats] = useState({
    users: {
      total: 0,
      approved: 0,
      unapproved: 0,
      activeTrial: 0,
      expiredTrial: 0,
      subscribed: 0,
      bySpeciality: {}
    },
    codes: {
      total: 0,
      valid: 0,
      used: 0,
      expired: 0
    },
    courses: {
      pharmacie: { total: 0, byYear: {} },
      pharmacie_auxiliaire: { total: 0, byYear: {} },
      pharmacie_industrielle: { total: 0, byYear: {} }
    }
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Fetch Users Stats
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const now = new Date();
      let userStats = {
        total: 0,
        approved: 0,
        unapproved: 0,
        activeTrial: 0,
        expiredTrial: 0,
        subscribed: 0,
        bySpeciality: {}
      };

      usersSnapshot.docs.forEach(doc => {
        const user = doc.data();
        userStats.total++;

        // Count by speciality
        if (user.specialite) {
          userStats.bySpeciality[user.specialite] = (userStats.bySpeciality[user.specialite] || 0) + 1;
        }

        // Count by status
        if (user.subscription) {
          userStats.subscribed++;
        } else if (user.trialUntil) {
          const trialEnd = user.trialUntil.toDate();
          if (trialEnd > now && user.approved) {
            userStats.activeTrial++;
          } else {
            userStats.expiredTrial++;
          }
        } else if (user.approved) {
          userStats.approved++;
        } else {
          userStats.unapproved++;
        }
      });

      // Fetch Activation Codes Stats
      const codesSnapshot = await getDocs(collection(db, 'activationCodes'));
      let codeStats = {
        total: 0,
        valid: 0,
        used: 0,
        expired: 0
      };

      codesSnapshot.docs.forEach(doc => {
        const code = doc.data();
        codeStats.total++;

        if (code.valid === false) {
          codeStats.used++;
        } else if (code.expiresAt && code.expiresAt.toDate() < now) {
          codeStats.expired++;
        } else {
          codeStats.valid++;
        }
      });

      // Fetch Courses Stats
      const specialties = ['pharmacie', 'pharmacie_auxiliaire', 'pharmacie_industrielle'];
      let courseStats = {
        pharmacie: { total: 0, byYear: {} },
        pharmacie_auxiliaire: { total: 0, byYear: {} },
        pharmacie_industrielle: { total: 0, byYear: {} }
      };

      for (const specialty of specialties) {
        const coursePath = `courses/${specialty}/years`;
        const yearsSnapshot = await getDocs(collection(db, coursePath));

        for (const yearDoc of yearsSnapshot.docs) {
          const yearId = yearDoc.id;
          const modulesPath = `courses/${specialty}/years/${yearId}/modules`;
          
          try {
            const modulesSnapshot = await getDocs(collection(db, modulesPath));
            const moduleCount = modulesSnapshot.docs.length;
            
            courseStats[specialty].total += moduleCount;
            courseStats[specialty].byYear[yearId] = moduleCount;
          } catch (error) {
            console.log(`No modules found for ${specialty}/${yearId}`);
          }
        }
      }

      setStats({
        users: userStats,
        codes: codeStats,
        courses: courseStats
      });

    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // Refresh every 5 minutes
    const interval = setInterval(fetchStats, 300000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <div className={`bg-white rounded-xl shadow-lg p-6 border-l-4 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
    </div>
  );

  const totalCourses = stats.courses.pharmacie.total + 
                        stats.courses.pharmacie_auxiliaire.total + 
                        stats.courses.pharmacie_industrielle.total;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📊 Tableau de Bord</h1>
          <p className="text-gray-600">Statistiques générales de la plateforme</p>
          <button 
            onClick={fetchStats}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition">
            🔄 Actualiser
          </button>
        </div>

        {/* Users Statistics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">👥 Utilisateurs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard 
              title="Total Utilisateurs" 
              value={stats.users.total} 
              icon="👥" 
              color="border-blue-500"
            />
            <StatCard 
              title="Approuvés" 
              value={stats.users.approved} 
              icon="✅" 
              color="border-green-500"
            />
            <StatCard 
              title="En Attente" 
              value={stats.users.unapproved} 
              icon="❌" 
              color="border-red-500"
            />
            <StatCard 
              title="Trial Actif" 
              value={stats.users.activeTrial} 
              icon="🕒" 
              color="border-yellow-500"
            />
            <StatCard 
              title="Trial Expiré" 
              value={stats.users.expiredTrial} 
              icon="⏰" 
              color="border-orange-500"
            />
            <StatCard 
              title="Abonnés" 
              value={stats.users.subscribed} 
              icon="💼" 
              color="border-purple-500"
            />
          </div>

          {/* Users by Speciality */}
          <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">📚 Utilisateurs par Spécialité</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(stats.users.bySpeciality).map(([speciality, count]) => (
                <div key={speciality} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-gray-600 text-sm font-medium mb-1">{speciality}</p>
                  <p className="text-2xl font-bold text-gray-800">{count}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activation Codes Statistics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🎟️ Codes d'Activation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Total Codes" 
              value={stats.codes.total} 
              icon="🎟️" 
              color="border-blue-500"
            />
            <StatCard 
              title="Codes Valides" 
              value={stats.codes.valid} 
              icon="✅" 
              color="border-green-500"
            />
            <StatCard 
              title="Codes Utilisés" 
              value={stats.codes.used} 
              icon="✔️" 
              color="border-purple-500"
            />
            <StatCard 
              title="Codes Expirés" 
              value={stats.codes.expired} 
              icon="⏰" 
              color="border-red-500"
            />
          </div>
        </div>

        {/* Courses Statistics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">📖 Cours et Modules</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <StatCard 
              title="Total Modules" 
              value={totalCourses} 
              icon="📚" 
              color="border-blue-500"
            />
          </div>

          {/* Courses by Speciality */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pharmacie */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">💊</span>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Pharmacie</h3>
                  <p className="text-sm text-gray-500">{stats.courses.pharmacie.total} modules</p>
                </div>
              </div>
              <div className="space-y-2">
                {Object.entries(stats.courses.pharmacie.byYear).map(([year, count]) => (
                  <div key={year} className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
                    <span className="text-gray-700 font-medium">{year.replace('year_', 'Année ')}</span>
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pharmacie Auxiliaire */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">🏥</span>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Pharmacie Auxiliaire</h3>
                  <p className="text-sm text-gray-500">{stats.courses.pharmacie_auxiliaire.total} modules</p>
                </div>
              </div>
              <div className="space-y-2">
                {Object.entries(stats.courses.pharmacie_auxiliaire.byYear).map(([year, count]) => (
                  <div key={year} className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
                    <span className="text-gray-700 font-medium">{year.replace('year_', 'Année ')}</span>
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pharmacie Industrielle */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center mb-4">
                <span className="text-3xl mr-3">🏭</span>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Pharmacie Industrielle</h3>
                  <p className="text-sm text-gray-500">{stats.courses.pharmacie_industrielle.total} modules</p>
                </div>
              </div>
              <div className="space-y-2">
                {Object.entries(stats.courses.pharmacie_industrielle.byYear).map(([year, count]) => (
                  <div key={year} className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
                    <span className="text-gray-700 font-medium">{year.replace('year_', 'Année ')}</span>
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-medium mb-2 opacity-90">Taux d'Activation</h3>
            <p className="text-4xl font-bold">
              {stats.users.total > 0 ? Math.round(((stats.users.approved + stats.users.activeTrial + stats.users.subscribed) / stats.users.total) * 100) : 0}%
            </p>
            <p className="text-sm mt-2 opacity-75">Utilisateurs actifs</p>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-medium mb-2 opacity-90">Codes Disponibles</h3>
            <p className="text-4xl font-bold">{stats.codes.valid}</p>
            <p className="text-sm mt-2 opacity-75">Prêts à être utilisés</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <h3 className="text-lg font-medium mb-2 opacity-90">Contenu Total</h3>
            <p className="text-4xl font-bold">{totalCourses}</p>
            <p className="text-sm mt-2 opacity-75">Modules de cours</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralStats;