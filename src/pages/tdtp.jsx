import React, { useState, useEffect } from "react";
import { db } from "../firebase/config";
import { collection, getDocs, doc, setDoc } from "firebase/firestore";

export default function AddTDTP() {
  const [specialities] = useState([
    { id: "pharmacie", name: "Pharmacie" },
    { id: "pharmacie_auxiliaire", name: "Pharmacie Auxiliaire" },
    { id: "pharmacie_industrielle", name: "Pharmacie Industrielle" },
  ]);

  const [selectedSpeciality, setSelectedSpeciality] = useState("");
  const [years] = useState([1, 2, 3, 4, 5]);
  const [selectedYear, setSelectedYear] = useState("");
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [jsonFile, setJsonFile] = useState(null);
  const [loadingModules, setLoadingModules] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Load modules dynamically based on speciality & year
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
        const snap = await getDocs(modulesRef);
        const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setModules(data);
      } catch (error) {
        console.error("Erreur de chargement des modules:", error);
      } finally {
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
      alert("⚠️ Veuillez sélectionner tous les champs et choisir un fichier JSON.");
      return;
    }

    try {
      const text = await jsonFile.text();
      const jsonData = JSON.parse(text);

      for (let [tdId, tdData] of Object.entries(jsonData)) {
        const tdRef = doc(
          db,
          "courses",
          selectedSpeciality,
          "years",
          `year_${selectedYear}`,
          "modules",
          selectedModule,
          "td_tp",
          tdId
        );
        await setDoc(tdRef, tdData);
      }

      setSuccessMsg("✅ TD/TP ajouté avec succès !");
      setJsonFile(null);
    } catch (error) {
      console.error("Erreur upload TD/TP :", error);
      alert("Erreur lors de l'upload du fichier JSON.");
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center">🧪 Ajouter TD / TP</h1>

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
        <label className="block font-semibold mb-1">Fichier JSON TD/TP :</label>
        <input type="file" accept=".json" onChange={handleFileChange} />
      </div>

      <button
        onClick={handleUpload}
        className="w-full bg-purple-500 text-white p-3 rounded hover:bg-purple-600 transition"
      >
        📤 Ajouter TD / TP
      </button>

      {successMsg && (
        <p className="mt-4 text-green-600 font-semibold text-center">{successMsg}</p>
      )}
    </div>
  );
}
