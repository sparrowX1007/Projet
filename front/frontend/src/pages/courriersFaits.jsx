import { useState, useEffect } from "react";
import axios from "axios";

export default function CourriersFaits({ darkMode }) {
  const [courriers, setCourriers] = useState([]);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    axios
      .get("http://localhost:5000/api/courriersArrive", { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        // Filtrer les courriers confirmés
        const confirmes = res.data.filter(c => c.observations === "confirmé");
        setCourriers(confirmes);
      })
      .catch(err => console.error(err));
  }, []);

  const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  return (
    <div className={`p-4 rounded-xl ${darkMode ? "bg-gray-900" : "bg-gray-100"} min-h-[480px]`}>
      <h2 className={`text-2xl font-semibold mb-4 ${darkMode ? "text-gray-100" : "text-gray-800"}`}>
        ✅ Courriers Vus et Faits
      </h2>

      <div className="overflow-auto max-h-[500px] rounded-xl shadow-md">
        <table className={`min-w-full border-collapse ${darkMode ? "text-gray-100" : "text-gray-900"}`}>
          <thead className={`${darkMode ? "bg-red-800 text-white" : "bg-red-600 text-white"} text-left sticky top-0 z-10`}>
            <tr>
              <th className="px-4 py-2 border-b">N° Courrier</th>
              <th className="px-4 py-2 border-b">Objet</th>
              <th className="px-4 py-2 border-b">Expéditeur</th>
              <th className="px-4 py-2 border-b">Service destinataire</th>
              <th className="px-4 py-2 border-b">Date confirmation</th>
            </tr>
          </thead>
          <tbody>
            {courriers.length > 0 ? (
              courriers.map(c => (
                <tr key={c.numeroCR} className={`${darkMode ? "bg-gray-800 border-b border-gray-700" : "bg-white border-b border-gray-200"}`}>
                  <td className="px-4 py-2">{c.numeroCR || "N/A"}</td>
                  <td className="px-4 py-2">{c.objet}</td>
                  <td className="px-4 py-2">{c.expediteur}</td>
                  <td className="px-4 py-2">{c.serviceDestinataire}</td>
                  <td className="px-4 py-2">{formatDate(c.dateConfirmation)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-4">
                  Aucun courrier confirmé pour l'instant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
