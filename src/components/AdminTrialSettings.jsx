import React, { useEffect, useState } from 'react';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config'; // adjust your import if needed

const AdminTrialSettings = () => {
  const [trialActive, setTrialActive] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrialConfig = async () => {
      const trialRef = doc(db, 'config', 'trial');
      const trialSnap = await getDoc(trialRef);
      if (trialSnap.exists()) {
        const data = trialSnap.data();
        setTrialActive(data.trial_active);
        setStartDate(data.start?.toDate().toISOString().slice(0, 10));
        setEndDate(data.end?.toDate().toISOString().slice(0, 10));
      }
      setLoading(false);
    };

    fetchTrialConfig();
  }, []);

  const handleSave = async () => {
    try {
      const trialRef = doc(db, 'config', 'trial');
      await setDoc(trialRef, {
        trial_active: trialActive,
        start: Timestamp.fromDate(new Date(startDate)),
        end: Timestamp.fromDate(new Date(endDate)),
      });
      alert('Trial settings saved successfully ✅');
    } catch (error) {
      console.error(error);
      alert('Error saving settings');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="max-w-md mx-auto p-4 border rounded-xl mt-10 shadow-md bg-white">
      <h2 className="text-xl font-bold mb-4">⚙️ Global Trial Settings</h2>

      <label className="block mb-2 font-medium">
        <input
          type="checkbox"
          checked={trialActive}
          onChange={(e) => setTrialActive(e.target.checked)}
          className="mr-2"
        />
        Enable Global Trial Period
      </label>

      <label className="block mt-4 mb-1">Start Date:</label>
      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        className="w-full border p-2 rounded"
      />

      <label className="block mt-4 mb-1">End Date:</label>
      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        className="w-full border p-2 rounded"
      />

      <button
        onClick={handleSave}
        className="mt-6 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full"
      >
        💾 Save Settings
      </button>
    </div>
  );
};

export default AdminTrialSettings;
