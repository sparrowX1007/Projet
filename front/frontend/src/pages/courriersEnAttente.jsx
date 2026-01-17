import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { motion, AnimatePresence } from "framer-motion";

const MySwal = withReactContent(Swal);

export default function CourriersEnAttente({ darkMode }) {
  const [courriers, setCourriers] = useState([]);

  useEffect(() => {
    const token =sessionStorage.getItem("token");
    axios
      .get("http://localhost:5000/api/courriersArrive", { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        const enAttente = res.data.filter(c => !c.observations || c.observations === "En attente");
        setCourriers(enAttente);
      })
      .catch(err => console.error(err));
  }, []);

  const formatDate = (iso) => {
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleConfirmer = async (courrier) => {
    const token =sessionStorage.getItem("token");
    const { isConfirmed } = await MySwal.fire({
      title: `Confirmer le courrier #${courrier.numeroCR || "N/A"} ?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui, confirmer",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#16a34a",
    });

    if (isConfirmed) {
      try {
        await axios.put(
          `http://localhost:5000/api/courriersArrive/confirm/${courrier.numeroCR}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        MySwal.fire({ icon: "success", title: "Courrier confirmé !" });

        setCourriers(prev => prev.filter(c => c.numeroCR !== courrier.numeroCR));
      } catch (err) {
        MySwal.fire({ icon: "error", title: "Erreur", text: err.message });
      }
    }
  };

  return (
    <div className={`animate-fadeIn p-4 ${darkMode ? "bg-gray-900" : "bg-gray-100"} min-h-[480px] rounded-xl`}>
      <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? "text-gray-100" : "text-gray-800"}`}>
        ⏳ Courriers en Attente
      </h2>

      <div className="overflow-auto max-h-[450px] rounded-xl shadow-md">
        <table className={`min-w-full border-collapse ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`}>
          <thead className={`${darkMode ? "bg-red-800 text-white" : "bg-red-600 text-white"} text-left sticky top-0 z-10`}>
            <tr>
              <th className={`px-4 py-2 `}>N° CR</th>
              <th className={`px-4 py-2 `}>Objet</th>
              <th className={`px-4 py-2 `}>Date d'arrivée</th>
              <th className={`px-4 py-2 `}>Expéditeur</th>
              <th className={`px-4 py-2 `}>Service destinataire</th>
              <th className={`px-4 py-2 `}>Action</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {courriers.length > 0 ? (courriers.map(c => (
                <motion.tr
                  key={c.numeroCR}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10, transition: { duration: 0.3 } }}
                  className={darkMode ? "border-b border-gray-700" : "border-b border-gray-200"}
                >
                  <td className="px-4 py-2">{c.numeroCR || "N/A"}</td>
                  <td className="px-4 py-2">{c.objet}</td>
                  <td className="px-4 py-2">{formatDate(c.date)}</td>
                  <td className="px-4 py-2">{c.expediteur}</td>
                  <td className="px-4 py-2">{c.serviceDestinataire}</td>
                  <td className="px-4 py-2 text-center">
                    <button
                      onClick={() => handleConfirmer(c)}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-1 rounded-md text-sm transition-colors duration-200"
                    >
                      Confirmer
                    </button>
                  </td>
                </motion.tr>
              ))): (
              <tr>
                <td colSpan={5} className="text-center py-4">
                  Aucun courrier pour l'instant.
                </td>
              </tr>
            )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}
