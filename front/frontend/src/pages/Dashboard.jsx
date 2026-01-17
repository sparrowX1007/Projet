import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { createPortal } from "react-dom";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import {
  FaTachometerAlt, FaInbox, FaPaperPlane, FaCheckCircle, FaClock,
  FaUserCircle, FaSignOutAlt, FaBell, FaChevronDown, FaShareSquare,
  FaLocationArrow, FaChartLine
} from "react-icons/fa";

import logo from "../assets/ny-havana.png";
import CourrierEntrant from "./courrierEntrant";
import CourrierSortant from "./courrierSortant";
import CourriersEnAttente from "./courriersEnAttente";
import CourriersFaits from "./courriersFaits";
import CourrierEnvoye from "./CourrierEnvoye";
import CourrierTransmis from "./CourrierTransmis";
import AdminUsers from "./adminUser";
import Stats from "./stats";

const MySwal = withReactContent(Swal);

// Dark mode toggle
function DarkModeToggle({ darkMode, setDarkMode }) {
  return (
    <button
      aria-label="Toggle dark mode"
      onClick={() => {
        const next = !darkMode;
        setDarkMode(next);
        try { localStorage.setItem("nyh_dark", next ? "1" : "0"); } 
        catch (err) { console.error(err); }
      }}
      className="relative w-14 h-8 rounded-full p-1 flex items-center transition-colors duration-300"
      style={{ background: darkMode
        ? "linear-gradient(90deg,#374151,#111827)"
        : "linear-gradient(90deg,#e5e7eb,#f3f4f6)"
      }}
    >
      <span
        className="absolute left-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center text-sm"
        style={{ transform: darkMode ? "translateX(28px)" : "translateX(0)" }}
      >{darkMode ? "🌙" : "☀️"}</span>
    </button>
  );
}

// Portal pour dropdown
function DropdownPortal({ children }) { return createPortal(children, document.body); }

const editEmail = async (darkMode) => {
  const { value: newEmail } = await Swal.fire({
    title: "Modifier votre nom d'utilisateur",
    input: "text",
    inputLabel: "Nouveau nom d'utilisateur",
   
    confirmButtonText: "Suivant",
    cancelButtonText: "Annuler",
    showCancelButton: true,
    background: darkMode ? "#1f2937" : "#fff",
    color: darkMode ? "#fff" : "#000",
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
  });

  if (!newEmail) return;


  const { isConfirmed } = await Swal.fire({
    title: "Confirmer la modification",
    html: `Êtes-vous sûr de vouloir changer votre nom d'utilisateur en : <strong>${newEmail}</strong> ?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Oui, modifier",
    cancelButtonText: "Annuler",
    confirmButtonColor: "#16a34a",
    cancelButtonColor: "#6b7280",
    background: darkMode ? "#1f2937" : "#fff",
    color: darkMode ? "#fff" : "#000",
  });

  if (!isConfirmed) return;

  try {
    const res = await axios.put(
      "http://localhost:5000/api/users/update-email",
      { newEmail },
      { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
    );

    Swal.fire({
      icon: "success",
      title: "Email modifié !",
      text: res.data.message,
      confirmButtonColor: "#16a34a",
    });
  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Erreur ❌",
      text: err.response?.data?.message || "Erreur lors de la mise à jour",
    });
  }
};


const editPassword = async (darkMode) => {
  const { value: formValues } = await Swal.fire({
    title: "Modifier le mot de passe",
    html: `
      <div class="relative flex items-center">
        <input id="oldPassword" type="password" placeholder="Ancien mot de passe" 
          style="width:100%; padding-right:2.5rem;" class="swal2-input" />
        <button type="button" id="toggleOld" 
          style="position:absolute; right:2rem; top:55%; transform:translateY(-50%);" 
          class="text-xl cursor-pointer select-none bg-transparent border-0">👁️</button>
      </div>
      <div class="relative flex items-center mt-2">
        <input id="newPassword" type="password" placeholder="Nouveau mot de passe" 
          style="width:100%; padding-right:2.5rem;" class="swal2-input" />
        <button type="button" id="toggleNew" 
          style="position:absolute; right:2rem; top:55%; transform:translateY(-50%);" 
          class="text-xl cursor-pointer select-none bg-transparent border-0">👁️</button>
      </div>
    `,
    focusConfirm: false,
    confirmButtonText: "Suivant",
    cancelButtonText: "Annuler",
    showCancelButton: true,
    background: darkMode ? "#1f2937" : "#fff",
    color: darkMode ? "#fff" : "#000",
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    didOpen: () => {
      const oldInput = document.getElementById("oldPassword");
      const newInput = document.getElementById("newPassword");
      const toggleOld = document.getElementById("toggleOld");
      const toggleNew = document.getElementById("toggleNew");

      const handleToggle = (input, button) => {
        if (input.type === "password") {
          input.type = "text";
          button.textContent = "🙈";
        } else {
          input.type = "password";
          button.textContent = "👁️";
        }
      };

      toggleOld.addEventListener("click", () => handleToggle(oldInput, toggleOld));
      toggleNew.addEventListener("click", () => handleToggle(newInput, toggleNew));
    },
    preConfirm: () => ({
      oldPassword: document.getElementById("oldPassword").value,
      newPassword: document.getElementById("newPassword").value,
    }),
  });

  if (!formValues) return;

  // Confirmation avant envoi
  const { isConfirmed } = await Swal.fire({
    title: "Confirmer la modification",
    html: "Êtes-vous sûr de vouloir modifier votre mot de passe ?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Oui, modifier",
    cancelButtonText: "Annuler",
    confirmButtonColor: "#16a34a",
    cancelButtonColor: "#6b7280",
    background: darkMode ? "#1f2937" : "#fff",
    color: darkMode ? "#fff" : "#000",
  });

  if (!isConfirmed) return;

  try {
    const res = await axios.put(
      "http://localhost:5000/api/users/update-password",
      formValues,
      { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
    );

    Swal.fire({ icon: "success", title: "Mot de passe modifié !", text: res.data.message });
  } catch (err) {
    Swal.fire({ icon: "error", title: "Erreur ❌", text: err.response?.data?.message || "Erreur lors de la mise à jour" });
  }
};

export default function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("stats");
  const [darkMode, setDarkMode] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { role } = useParams();
  const userType = role;

  // --- Socket.IO pour tous les onglets ---
  useEffect(() => {
  const socket = io("http://localhost:5000");
  socket.emit("joinRole", userType);

  const bc = new BroadcastChannel("notifications_channel");

  socket.on("nouveau_courrier", (courrier) => {
    const notif = {
      _id: courrier._id,
      type: courrier.type,
      objet: courrier.objet,
      date: new Date().toLocaleString(),
      lu: false,
    };

    // Met à jour l'état local
    setNotifications(prev => [notif, ...prev]);
    setUnreadCount(prev => prev + 1);

    // Envoie à tous les autres onglets
    bc.postMessage(notif);

    if (userType === "directeur") {
      Swal.fire({
        icon: "info",
        title: "📬 Nouveau courrier !",
        html: `<strong>${courrier.type === "arrive" ? "Arrivé" : "Départ"}</strong> - ${courrier.objet}`,
        timer: 4000,
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        background: darkMode ? "#1f2937" : "#fff",
        color: darkMode ? "#fff" : "#000",
      });
    }
  });

  bc.onmessage = (event) => {
    const notif = event.data;
    setNotifications(prev => [notif, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  return () => {
    socket.disconnect();
    bc.close();
  };
}, [userType, darkMode]);


  // --- Fetch notifications existantes ---
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/notifications/${userType}`, {
          headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` }
        });
        setNotifications(res.data);
        setUnreadCount(res.data.filter(n => !n.lu).length);
      } catch (err) { console.error(err); }
    };
    fetchNotifications();
  }, [userType]);

  // --- Toggle notifications ---
  const toggleNotif = async () => {
    setNotifOpen(!notifOpen);
    if (!notifOpen) {
      const unread = notifications.filter(n => !n.lu);
      for (let n of unread) {
        try { await axios.put(`http://localhost:5000/api/notifications/${n._id}/read`, {}, { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }); } 
        catch (err) { console.error(err); }
      }
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
    }
  };

  const removeNotif = (id) => setNotifications(prev => prev.filter(n => n._id !== id));

  // --- Dark mode from localStorage ---
  useEffect(() => {
    const v = localStorage.getItem("nyh_dark");
    setDarkMode(v === "1");
  }, []);
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("nyh-dark");
    else document.documentElement.classList.remove("nyh-dark");
  }, [darkMode]);

  // --- JWT check ---
  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) return window.location.href = "/login";
    try {
      const decoded = jwtDecode(token);
      if (!decoded.role) { sessionStorage.removeItem("token"); return window.location.href = "/login"; }
      if (decoded.role !== userType) window.location.href = `/dashboard/${decoded.role}`;
    } catch { sessionStorage.removeItem("token"); window.location.href = "/login"; }
  }, [userType]);

  const handleLogout = () => {
    MySwal.fire({
      title: "Déconnexion",
      text: "Voulez-vous vraiment vous déconnecter ?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#9ca3af",
    }).then((result) => {
      if (result.isConfirmed) {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("role");
        window.location.href = "/login";
      }
    });
  };

  const menuItems = userType === "administrateur"
  ? [
      { id: "stats", label: "Vue générale", icon: <FaChartLine /> },
      { id: "users", label: "Gestion des comptes", icon: <FaUserCircle /> },
    ]
  : [
      { id: "stats", label: "Tableau de bord", icon: <FaTachometerAlt /> },
      { id: "entrant", label: "Courriers Arrivés", icon: <FaInbox /> },
      { id: "sortant", label: "Courrier Départs", icon: <FaPaperPlane /> },
      ...(userType === "directeur"
        ? [
            { id: "attente", label: "Courriers en Attente", icon: <FaClock /> },
            { id: "faits", label: "Courriers Vus et Faits", icon: <FaCheckCircle /> },
          ]
        : []),
      { id: "historique", label: "Courriers Transmis", icon: <FaShareSquare /> },
      { id: "courrierE", label: "Courriers Envoyés", icon: <FaLocationArrow /> },
    ];


  return (
    <div className={`flex min-h-screen transition-colors duration-500 ${darkMode ? "bg-gray-900 text-gray-100" : "bg-gray-50 text-gray-900"} max-h-[720px] overflow-y-auto`}>
      {/* Sidebar */}
      <aside className={`sidebar w-64 p-6 flex flex-col justify-between transition-colors duration-500 ${darkMode ? "bg-gray-800 text-gray-100" : "bg-white text-gray-900"}`} style={{ boxShadow: "0 10px 30px rgba(2,6,23,0.2)" }}>
        <div>
          <div className="flex items-center gap-3 mb-8">
            <img src={logo} alt="NY HAVANA" className="w-14 h-14 object-contain" />
            <h2 className="text-xl font-bold" style={{ color: darkMode ? "#ffddd6" : "#b91c1c" }}>NY HAVANA</h2>
          </div>
          <nav>
            <ul className="space-y-2">
              {menuItems.map(({ id, label, icon }) => (
                <li key={id}>
                  <button
                    onClick={() => setActiveMenu(id)}
                    className={`flex items-center w-full gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all duration-300 ${
                      activeMenu === id
                        ? "bg-red-600 text-white shadow-lg scale-[1.03] relative"
                        : darkMode
                        ? "text-gray-200 hover:bg-gray-700 hover:text-white"
                        : "text-gray-600 hover:bg-red-50 hover:text-red-600"
                    }`}
                    style={activeMenu === id ? { boxShadow: "0 8px 24px rgba(220,38,38,0.18)", outline: "4px solid rgba(220,38,38,0.06)" } : {}}
                  >
                    <span className="text-xl">{icon}</span>
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="pt-6 border-t" style={{ borderColor: darkMode ? "#374151" : "#e5e7eb" }}>
          <button onClick={handleLogout} className={`flex items-center w-full gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-all duration-300 ${darkMode ? "text-gray-200 hover:bg-gray-700 hover:text-white" : "text-gray-600 hover:bg-red-100 hover:text-red-700"}`}>
            <FaSignOutAlt className="text-xl" /> Se Déconnecter
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 transition-colors duration-500">
        <header className={`flex justify-between items-center mb-8 p-6 rounded-xl shadow-md transition-colors duration-500 ${darkMode ? "bg-gray-800" : "bg-white"}`}>
          <div>
           <h1 className="text-3xl font-bold">
            Bienvenue, Monsieur {userType === "administrateur"
            ? "Administrateur"
            : userType === "directeur"
            ? "Directeur"
            : "Secrétaire"}
          </h1>

            <p className={`mt-1 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>Tableau de bord — aperçu rapide</p>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notifications */}
        {userType === "directeur" &&(
          <div className="relative">
              <button onClick={toggleNotif} className="relative text-2xl p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                <FaBell />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs px-2 py-0.5 rounded-full">{unreadCount}</span>
                )}
              </button>

             {notifOpen && (
      <DropdownPortal>
        <div
      className={`absolute right-25 top-25 mt-3 w-96 max-h-96 overflow-y-auto rounded-xl shadow-2xl z-[9999] border
        animate-fadeInScale
        ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
    >
      <h3 className={`font-bold text-lg mb-3 px-4 py-2 border-b ${darkMode ? "border-gray-700 text-gray-100" : "border-gray-200 text-gray-900"}`}>
        Notifications
      </h3>
      {notifications.length === 0 ? (
        <p className={`text-sm px-4 py-2 ${darkMode ? "text-gray-300" : "text-gray-500"}`}>Aucune notification</p>
      ) : (
        notifications.map(n => (
          <div
            key={n._id}
            className={`flex justify-between items-start p-3 mb-2 rounded-lg transition-colors duration-300
              ${n.lu
                ? darkMode
                  ? "bg-gray-700 hover:bg-gray-600"
                  : "bg-gray-100 hover:bg-gray-200"
                : darkMode
                  ? "bg-red-600 hover:bg-red-500 text-white"
                  : "bg-red-50 hover:bg-red-100 text-red-700"
              }`}
          >
            <div>
              <p className={`font-semibold ${n.lu ? (darkMode ? "text-gray-200" : "text-gray-800") : "text-red-700"}`}>
                {n.type === "arrive" ? "Courrier Arrivé" : "Courrier Départ"}
              </p>
              <p className={`text-sm ${n.lu ? (darkMode ? "text-gray-300" : "text-gray-700") : "text-red-700"}`}>{n.objet}</p>
              <p className={`text-xs opacity-70 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>{n.date}</p>
            </div>
            <button
              onClick={() => removeNotif(n._id)}
              className={`ml-2 rounded-full p-1 transition-colors duration-200 
                ${darkMode ? "text-red-400 hover:text-red-500" : "text-red-500 hover:text-red-700"}`}
            >
              ✖
            </button>
          </div>
        ))
      )}
    </div>
  </DropdownPortal>
)}

            </div>
        )}

            <DarkModeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
              {/* Profile dropdown */}
        
<div className="relative inline-block">
  <button
    onClick={() => setOpenProfile(!openProfile)}
    className={`flex items-center gap-2 px-4 py-2 rounded-xl shadow-md 
      transition-all duration-300 hover:scale-[1.02]
      ${darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-100"}`}
  >
    <FaUserCircle className="text-2xl text-red-600" />
    <span className="font-medium">Mon compte</span>
    <FaChevronDown
      className={`transition transform duration-300 ${
        openProfile ? "rotate-180" : ""
      }`}
    />
  </button>

  {openProfile && (
    <DropdownPortal>
      <div
      className={`absolute right-4 top-25 mt-3 w-60 rounded-xl overflow-hidden shadow-2xl z-[9999] border
        animate-fadeInScale
        ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
    >
      {/* email */}
      <button
        onClick={() => { 
          editEmail(darkMode);
          setOpenProfile(false);
        }}
        className={`w-full px-4 py-3 flex items-center gap-3 text-left 
          transition hover:bg-red-700 dark:hover:bg-gray-700`}
      >
        ✉️ <span className="font-medium">Modifier Nom</span>
      </button>

      {/* mdp */}
      <button
        onClick={() => { 
          editPassword(darkMode); 
          setOpenProfile(false);
        }}
        className={`w-full px-4 py-3 flex items-center gap-3 text-left 
          transition hover:bg-gray-100 dark:hover:bg-gray-700`}
      >
        🔐 <span className="font-medium">Modifier Mot de passe</span>
      </button>

      {/* logout */}
      <button
        onClick={handleLogout}
        className="w-full px-4 py-3 flex items-center gap-3 text-left 
          text-red-500 hover:bg-red-100 dark:hover:bg-red-900 transition"
      >
        🚪 <span className="font-medium">Déconnexion</span>
      </button>
    </div>
    </DropdownPortal>
    
  )}
</div>
          </div>
        </header>

        {/* Dynamic content */}
        <div className="animate-fadeIn">
          {activeMenu === "stats" && <Stats userType={userType} darkMode={darkMode} />}
          {activeMenu === "entrant" && <CourrierEntrant userType={userType} darkMode={darkMode} />}
          {activeMenu === "sortant" && <CourrierSortant userType={userType} darkMode={darkMode} />}
          {activeMenu === "attente" && <CourriersEnAttente darkMode={darkMode} />}
          {activeMenu === "faits" && <CourriersFaits darkMode={darkMode} />}
          {activeMenu === "historique" && <CourrierTransmis darkMode={darkMode} />}
          {activeMenu === "courrierE" && <CourrierEnvoye darkMode={darkMode} />}
          {activeMenu === "users" && userType === "administrateur" && (
          <AdminUsers darkMode={darkMode} />
          )}
        </div>
      </main>
    </div>
  );
}
