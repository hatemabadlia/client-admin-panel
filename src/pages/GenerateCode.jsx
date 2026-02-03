import React, { useState, useEffect } from "react";
import { db } from "../firebase/config";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  getDocs,
  Timestamp,
  doc,
  updateDoc,
} from "firebase/firestore";

export default function AdminActivationCodes() {
  const [codes, setCodes] = useState([]);

  const generateCode = async () => {
    const randomCode = Array.from({ length: 12 }, () =>
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[
        Math.floor(Math.random() * 62)
      ]
    ).join("");

    await addDoc(collection(db, "activationCodes"), {
      code: randomCode,
      createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromDate(
        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      ),
      valid: true,
      usedAt: null, // ✅ Track when it gets used
    });

    fetchCodes();
  };

  const fetchCodes = async () => {
    // ✅ Removed the 7-day filter, fetches all codes
    const q = query(
      collection(db, "activationCodes"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    setCodes(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    fetchCodes();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Codes d'activation</h1>
      <button
        onClick={generateCode}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mb-4"
      >
        Générer un code
      </button>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 border">Code</th>
            <th className="p-2 border">Créé le</th>
            <th className="p-2 border">Utilisé le</th>
            <th className="p-2 border">Statut</th>
          </tr>
        </thead>
        <tbody>
          {codes.map((c) => (
            <tr key={c.id}>
              <td className="border p-2 font-mono">{c.code}</td>
              <td className="border p-2">
                {c.createdAt?.toDate().toLocaleDateString()}
              </td>
              <td className="border p-2">
                {c.usedAt ? c.usedAt.toDate().toLocaleDateString() : "—"}
              </td>
              <td
                className={`border p-2 font-bold ${
                  c.valid ? "text-green-600" : "text-red-600"
                }`}
              >
                {c.valid ? "Valide" : "Utilisé"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}