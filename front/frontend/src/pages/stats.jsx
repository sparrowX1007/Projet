import { useEffect, useState } from "react";
import {
  FaTachometerAlt,
  FaInbox,
  FaPaperPlane,
  FaHistory,
  FaUserCircle,
  FaSignOutAlt,
  FaSearch,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaPlus,
  FaBell,
  FaChevronDown,
  FaBars,
  FaEye,
  FaShareSquare,
  FaLocationArrow,
  FaTimesCircle
} from "react-icons/fa";
import axios from "axios";
import {LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer} from "recharts";

export default function Stats({userType, darkMode}) {
    const [stats, setStats] = useState(null);

    useEffect(()=>{
        const token = sessionStorage.getItem("token");

        axios.get("http://localhost:5000/api/stats", {
            headers: {Authorization: `Bearer ${token}`}
        })
        .then(res =>setStats(res.data))
        .catch(err => console.error(err));
    }, []);

    if(!stats){
        return (<div className="flex flex-row gap-3">
                  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="4"></circle>
                    <path d="M22 12a10 10 0 00-10-10" stroke={`${darkMode ? "#fff" : "red"}`} strokeWidth="4" strokeLinecap="round"></path>
                  </svg>
                  <p>Chargement des données</p>
                </div> )
    }

    const cardStyle = `rounded-xl p-5 shadow-lg flex items-center gap-4 transition-all
                       ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-800"}`;
    return (
  <div className="animate-fadeIn space-y-6">
    <h5 className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
      📊 Tableau de bord
    </h5>

    {/* GRID PRINCIPALE : STATS + GRAPH */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* ──────────────── COLONNE STATISTIQUES ──────────────── */}
      <div className="space-y-6">
        {/*------ROW 1 ------*/}
        <div className="grid grid-cols-3 gap-2">
          <div className={cardStyle}>
            <FaInbox className="text-3xl text-blue-500" />
            <div>
              <p className="text-sm opacity-70">Courriers Arrivés</p>
              <p className="text-2xl font-bold">{stats?.arrive.total}</p>
            </div>
          </div>

          <div className={cardStyle}>
            <FaPaperPlane className="text-3xl text-red-500" />
            <div>
              <p className="text-sm opacity-70">Courriers Départs</p>
              <p className="text-2xl font-bold">{stats?.depart.total}</p>
            </div>
          </div>

          <div className={cardStyle}>
            <FaShareSquare className="text-3xl text-purple-500" />
            <div>
              <p className="text-sm opacity-70">Transmis</p>
              <p className="text-2xl font-bold">{stats?.arrive.transmis}</p>
            </div>
          </div>
        </div>

        {/*----ROW 2-----*/}
        <div className="grid grid-cols-3 gap-2">
          <div className={cardStyle}>
            <FaClock className="text-3xl text-yellow-500" />
            <div>
              <p className="text-sm opacity-70">Non transmis</p>
              <p className="text-2xl font-bold">{stats?.arrive.nonTransmis}</p>
            </div>
          </div>

          <div className={cardStyle}>
            <FaLocationArrow className="text-3xl text-green-500" />
            <div>
              <p className="text-sm opacity-70">Envoyés</p>
              <p className="text-2xl font-bold">{stats?.depart.envoye}</p>
            </div>
          </div>

          <div className={cardStyle}>
            <FaTimesCircle className="text-3xl text-red-500" />
            <div>
              <p className="text-sm opacity-70">Non envoyés</p>
              <p className="text-2xl font-bold">{stats?.depart.nonEnvoye}</p>
            </div>
          </div>
        </div>

        {/* Directeur */}
        {userType === "directeur" && (
          <div className="grid grid-cols-2 gap-2">
            <div className={cardStyle}>
              <FaCheckCircle className="text-3xl text-green-500" />
              <div>
                <p className="text-sm opacity-70">Confirmés</p>
                <p className="text-2xl font-bold">{stats?.directeur.confirme}</p>
              </div>
            </div>

            <div className={cardStyle}>
              <FaClock className="text-3xl text-orange-500" />
              <div>
                <p className="text-sm opacity-70">En attente</p>
                <p className="text-2xl font-bold">{stats?.directeur.enAttente}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ──────────────── COLONNE GRAPHIQUE ──────────────── */}
      <div className={`${darkMode ? "bg-gray-800" : "bg-white"} rounded-xl shadow-lg p-4`}>
        <h3 className={`text-xl font-bold mb-4 ${darkMode ? "text-white" : "text-gray-800"}`}>
          📈 Nombre des Courriers par mois
        </h3>

        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={stats?.mois}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />

            <Line type="monotone" dataKey="arrive" stroke="#3b82f6" strokeWidth={3} />
            <Line type="monotone" dataKey="depart" stroke="#ef4444" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div> {/* fin grid */}
  </div>
);
}