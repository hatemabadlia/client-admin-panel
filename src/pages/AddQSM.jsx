// src/pages/admin/AddQSM.jsx
import React, { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, doc, setDoc } from "firebase/firestore";

export default function AddQSM() {
  const [specialities] = useState([
    { id: "pharmacie", name: "Pharmacie" },
    { id: "pharmacie_auxiliaire", name: "Pharmacie Auxiliaire" },
    { id: "pharmacie_industrielle", name: "Pharmacie Industrielle" }
  ]);

  const [selectedSpeciality, setSelectedSpeciality] = useState("");
  const [years, setYears] = useState([1, 2, 3, 4, 5]);
  const [selectedYear, setSelectedYear] = useState("");
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [jsonFile, setJsonFile] = useState(null);
  const [loadingModules, setLoadingModules] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch modules when speciality + year change
  useEffect(() => {
    if (!selectedSpeciality || !selectedYear) return;
    const fetchModules = async () => {
      try {
        setLoadingModules(true);
        const modulesRef = collection(
          db,
          "courses",
          selectedSpeciality,
          "years",
          `year_${selectedYear}`,
          "modules"
        );
        const modulesSnap = await getDocs(modulesRef);
        const modulesData = modulesSnap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setModules(modulesData);
        setLoadingModules(false);
      } catch (err) {
        console.error("Erreur récupération modules :", err);
        setLoadingModules(false);
      }
    };
    fetchModules();
  }, [selectedSpeciality, selectedYear]);

  const handleFileChange = (e) => {
    setJsonFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!selectedSpeciality || !selectedYear || !selectedModule || !jsonFile) {
      alert("Veuillez sélectionner spécialité, année, module et fichier JSON.");
      return;
    }

    try {
      const text = await jsonFile.text();
      const jsonData = JSON.parse(text);

      for (let [quizId, quizData] of Object.entries(jsonData)) {
        const quizRef = doc(
          db,
          "courses",
          selectedSpeciality,
          "years",
          `year_${selectedYear}`,
          "modules",
          selectedModule,
          "quizzes",
          quizId
        );
        await setDoc(quizRef, quizData);
      }

      setSuccessMsg("✅ QSM ajouté avec succès !");
      setJsonFile(null);
    } catch (err) {
      console.error("Erreur upload QSM :", err);
      alert("Erreur lors de l'upload du fichier JSON.");
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center">➕ Ajouter QSM</h1>

      {/* Speciality */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Spécialité :</label>
        <select
          className="w-full p-2 border rounded"
          value={selectedSpeciality}
          onChange={(e) => setSelectedSpeciality(e.target.value)}
        >
          <option value="">-- Choisir Spécialité --</option>
          {specialities.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Year */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Année :</label>
        <select
          className="w-full p-2 border rounded"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          <option value="">-- Choisir Année --</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}ʳᵉ Année
            </option>
          ))}
        </select>
      </div>

      {/* Module */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Module :</label>
        {loadingModules ? (
          <p>Chargement des modules...</p>
        ) : (
          <select
            className="w-full p-2 border rounded"
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
          >
            <option value="">-- Choisir Module --</option>
            {modules.map((mod) => (
              <option key={mod.id} value={mod.id}>
                {mod.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* JSON Upload */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">Fichier JSON QSM :</label>
        <input type="file" accept=".json" onChange={handleFileChange} />
      </div>

      <button
        className="w-full bg-yellow-500 text-white p-3 rounded hover:bg-yellow-600 transition"
        onClick={handleUpload}
      >
        📤 Ajouter QSM
      </button>

      {successMsg && (
        <p className="mt-4 text-green-600 font-semibold">{successMsg}</p>
      )}
    </div>
  );
}
