import React, { useEffect, useMemo, useState } from "react";
import { db, storage } from "../firebase/config";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  ChevronDown,
  ChevronUp,
  BookOpen,
  Plus,
  Trash2,
  UploadCloud,
  FolderPlus,
} from "lucide-react";

// تخصصاتك الفعلية
const SPECIALTIES = [
  "pharmacie",
  "pharmacie_auxiliaire",
  "pharmacie_industrielle",
];

export default function CoursesManager() {
  const [specialty, setSpecialty] = useState("pharmacie");
  const [year, setYear] = useState(1);

  const [modules, setModules] = useState([]);
  const [lessonsByModule, setLessonsByModule] = useState({});

  const [newModuleName, setNewModuleName] = useState("");
  const [newLesson, setNewLesson] = useState({}); // { [moduleId]: {title, description} }
  const [files, setFiles] = useState({}); // { [moduleId]: File }
  const [uploading, setUploading] = useState({}); // { [moduleId]: boolean }
  const [open, setOpen] = useState({}); // { [moduleId]: boolean } => accordion
  const [toast, setToast] = useState("");

  const yearPath = useMemo(() => `year_${year}`, [year]);

  // Toast helper
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  // === Fetch Modules ===
  const fetchModules = async () => {
    const modulesRef = collection(
      db,
      "courses",
      specialty,
      "years",
      yearPath,
      "modules"
    );
    const snap = await getDocs(modulesRef);
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setModules(data);

    // preload lessons for each module
    data.forEach((m) => fetchLessons(m.id));
  };

  // === Fetch Lessons for a Module ===
  const fetchLessons = async (moduleId) => {
    const lessonsRef = collection(
      db,
      "courses",
      specialty,
      "years",
      yearPath,
      "modules",
      moduleId,
      "lessons"
    );
    const snap = await getDocs(lessonsRef);
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setLessonsByModule((prev) => ({ ...prev, [moduleId]: data }));
  };

  useEffect(() => {
    fetchModules();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [specialty, year]);

  // === Add Module (optional) ===
  const addModule = async () => {
    const name = newModuleName.trim();
    if (!name) return alert("Nom du module requis");
    await addDoc(
      collection(db, "courses", specialty, "years", yearPath, "modules"),
      { name }
    );
    setNewModuleName("");
    await fetchModules();
    showToast("✅ Module ajouté avec succès");
  };

  // === Delete Module (with its lessons) ===
  const deleteModule = async (moduleId) => {
    // حذف الدروس أولاً (حذف تكراري بسيط)
    const lessonsRef = collection(
      db,
      "courses",
      specialty,
      "years",
      yearPath,
      "modules",
      moduleId,
      "lessons"
    );
    const lessonsSnap = await getDocs(lessonsRef);
    await Promise.all(
      lessonsSnap.docs.map((ls) =>
        deleteDoc(
          doc(
            db,
            "courses",
            specialty,
            "years",
            yearPath,
            "modules",
            moduleId,
            "lessons",
            ls.id
          )
        )
      )
    );

    // ثم حذف الموديول
    await deleteDoc(
      doc(db, "courses", specialty, "years", yearPath, "modules", moduleId)
    );
    await fetchModules();
    showToast("🗑 Module supprimé");
  };

  // === Add Lesson ===
  const addLesson = async (moduleId) => {
    const payload = newLesson[moduleId] || {};
    if (!payload.title?.trim()) return alert("Titre requis");

    setUploading((p) => ({ ...p, [moduleId]: true }));
    try {
      let fileUrl = "";
      let fileType = "";
      const file = files[moduleId];
      if (file) {
        const storageRef = ref(
          storage,
          `lessons/${specialty}/${yearPath}/${moduleId}/${file.name}`
        );
        await uploadBytes(storageRef, file);
        fileUrl = await getDownloadURL(storageRef);
        fileType = file.type;
      }

      await addDoc(
        collection(
          db,
          "courses",
          specialty,
          "years",
          yearPath,
          "modules",
          moduleId,
          "lessons"
        ),
        {
          title: payload.title.trim(),
          description: payload.description?.trim() || "",
          fileUrl,
          fileType,
          createdAt: new Date().toISOString(),
        }
      );

      setNewLesson((prev) => ({ ...prev, [moduleId]: { title: "", description: "" } }));
      setFiles((prev) => ({ ...prev, [moduleId]: null }));
      await fetchLessons(moduleId);
      showToast("✅ Leçon ajoutée");
    } catch (e) {
      console.error(e);
      alert("Erreur lors de l'ajout de la leçon");
    } finally {
      setUploading((p) => ({ ...p, [moduleId]: false }));
    }
  };

  // === Delete Lesson ===
  const deleteLesson = async (moduleId, lessonId) => {
    await deleteDoc(
      doc(
        db,
        "courses",
        specialty,
        "years",
        yearPath,
        "modules",
        moduleId,
        "lessons",
        lessonId
      )
    );
    await fetchLessons(moduleId);
    showToast("🗑 Leçon supprimée");
  };

  // toggle accordion
  const toggleOpen = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  // years buttons (pharmacie: 1..5, autres قد تكون 1..3، ماشي مشكلة إذا فاضية)
  const yearOptions = [1, 2, 3, 4, 5];

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">📚 Gestion des Cours</h1>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 bg-black text-white px-4 py-2 rounded-xl shadow-lg">
          {toast}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <label className="block mb-2 font-semibold">Spécialité</label>
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="border p-2 rounded w-full"
          >
            {SPECIALTIES.map((sp) => (
              <option key={sp} value={sp}>
                {sp}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2 font-semibold">Année</label>
          <div className="flex gap-2 flex-wrap">
            {yearOptions.map((y) => (
              <button
                key={y}
                onClick={() => setYear(y)}
                className={`px-3 py-2 rounded border ${
                  year === y ? "bg-blue-600 text-white border-blue-600" : "bg-white"
                }`}
              >
                {y}ᵉ
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Module (optional) */}
      <div className="mb-6 p-4 border rounded-2xl bg-gray-50">
        <div className="flex items-center gap-2 mb-3">
          <FolderPlus className="w-5 h-5" />
          <h2 className="font-semibold">Ajouter un module</h2>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Nom du module"
            value={newModuleName}
            onChange={(e) => setNewModuleName(e.target.value)}
            className="border p-2 rounded w-full"
          />
          <button
            onClick={addModule}
            className="px-4 py-2 rounded bg-green-600 text-white flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>
      </div>

      {/* Modules */}
      {modules.length === 0 ? (
        <div className="text-center text-gray-600 py-10">
          Aucun module trouvé pour {specialty} — {yearPath}.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {modules.map((m) => {
            const isOpen = !!open[m.id];
            const lessons = lessonsByModule[m.id] || [];
            return (
              <div key={m.id} className="rounded-2xl border shadow-sm bg-white">
                {/* Card Header */}
                <button
                  onClick={() => toggleOpen(m.id)}
                  className="w-full flex items-center justify-between p-4"
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-2 rounded-full bg-blue-50">
                      <BookOpen className="w-5 h-5 text-blue-700" />
                    </div>
                    <div>
                      <div className="font-semibold">{m.name}</div>
                      <div className="text-xs text-gray-500">
                        {lessons.length} leçon(s)
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Supprimer ce module et ses leçons ?")) {
                          deleteModule(m.id);
                        }
                      }}
                      className="p-2 rounded hover:bg-red-50"
                      title="Supprimer le module"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5" />
                    ) : (
                      <ChevronDown className="w-5 h-5" />
                    )}
                  </div>
                </button>

                {/* Accordion Content */}
                {isOpen && (
                  <div className="p-4 border-t space-y-4">
                    {/* Add Lesson */}
                    <div className="rounded-xl border p-3 bg-gray-50">
                      <div className="font-medium mb-2">Ajouter une leçon</div>
                      <input
                        type="text"
                        placeholder="Titre"
                        value={newLesson[m.id]?.title || ""}
                        onChange={(e) =>
                          setNewLesson((prev) => ({
                            ...prev,
                            [m.id]: {
                              ...prev[m.id],
                              title: e.target.value,
                            },
                          }))
                        }
                        className="border p-2 rounded w-full mb-2"
                      />
                      <textarea
                        placeholder="Description"
                        value={newLesson[m.id]?.description || ""}
                        onChange={(e) =>
                          setNewLesson((prev) => ({
                            ...prev,
                            [m.id]: {
                              ...prev[m.id],
                              description: e.target.value,
                            },
                          }))
                        }
                        className="border p-2 rounded w-full mb-2"
                        rows={3}
                      />
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,video/mp4"
                        onChange={(e) =>
                          setFiles((prev) => ({
                            ...prev,
                            [m.id]: e.target.files?.[0] || null,
                          }))
                        }
                        className="border p-2 rounded w-full mb-3"
                      />
                      <button
                        onClick={() => addLesson(m.id)}
                        disabled={!!uploading[m.id]}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded text-white ${
                          uploading[m.id] ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        <UploadCloud className="w-4 h-4" />
                        {uploading[m.id] ? "Uploading..." : "Ajouter la leçon"}
                      </button>
                    </div>

                    {/* Lessons List */}
                    <div className="space-y-2">
                      {lessons.length === 0 ? (
                        <div className="text-sm text-gray-500">
                          Pas encore de leçons.
                        </div>
                      ) : (
                        lessons.map((ls) => (
                          <div
                            key={ls.id}
                            className="border rounded-xl p-3 flex items-start justify-between gap-3"
                          >
                            <div>
                              <div className="font-semibold">{ls.title}</div>
                              {ls.description && (
                                <div className="text-sm text-gray-600">
                                  {ls.description}
                                </div>
                              )}
                              {ls.fileUrl && (
                                <a
                                  href={ls.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm underline"
                                >
                                  📥 Ouvrir le fichier
                                </a>
                              )}
                            </div>
                            <button
                              onClick={() => deleteLesson(m.id, ls.id)}
                              className="p-2 rounded hover:bg-red-50"
                              title="Supprimer la leçon"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
