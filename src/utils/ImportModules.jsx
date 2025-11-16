import React from "react";
import { db } from "../firebase/config";
import { collection, addDoc } from "firebase/firestore";
import modulesData from "../data/moudules.json";

const ImportModules = () => {
  const handleImport = async () => {
    try {
      // ندور على التخصصات
      for (const [specialty, years] of Object.entries(modulesData)) {
        // specialty = "pharmacie", "pharmacie_auxiliaire", ...
        for (const [year, modules] of Object.entries(years)) {
          for (const moduleName of modules) {
            await addDoc(
  collection(db, "courses", specialty, "years", `year_${year}`, "modules"),
  { name: moduleName }
);

            console.log(
              `✅ Module ajouté: ${moduleName} (${specialty} - Year ${year})`
            );
          }
        }
      }
      alert("✅ Tous les modules ont été importés !");
    } catch (error) {
      console.error("❌ Erreur import:", error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Importer les Modules</h1>
      <button
        onClick={handleImport}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        📥 Importer vers Firestore
      </button>
    </div>
  );
};

export default ImportModules;
