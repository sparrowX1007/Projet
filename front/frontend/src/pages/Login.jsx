import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaUser, FaLock, FaKey, FaIdBadge, FaEye, FaEyeSlash } from "react-icons/fa";
import logo from "../assets/ny-havana.png";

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
      className="relative w-14 h-8 rounded-full p-1 flex items-center transition-colors duration-300 focus:outline-none"
      title="Basculer le mode sombre"
      style={{
        background: darkMode
          ? "linear-gradient(90deg,#374151,#111827)"
          : "linear-gradient(90deg,#e5e7eb,#f3f4f6)",
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.06)",
      }}
    >
      <span
        className="absolute left-1 w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center text-sm"
        style={{ transform: darkMode ? "translateX(28px)" : "translateX(0)" }}
      >
        {darkMode ? "🌙" : "☀️"}
      </span>
    </button>
  );
}

function SmallIllustrations({ darkMode }) {
  return (
    <div className="flex gap-3 items-center mt-3 justify-center">
      <div className={`p-2 rounded-lg ${darkMode ? "bg-gray-700" : "bg-red-50"} shadow-sm`}>
        <FaEnvelope className={`${darkMode ? "text-gray-100" : "text-red-600"}`} />
      </div>
      <div className={`p-2 rounded-lg ${darkMode ? "bg-gray-700" : "bg-red-50"} shadow-sm`}>
        <FaIdBadge className={`${darkMode ? "text-gray-100" : "text-red-600"}`} />
      </div>
      <div className={`p-2 rounded-lg ${darkMode ? "bg-gray-700" : "bg-red-50"} shadow-sm`}>
        <FaKey className={`${darkMode ? "text-gray-100" : "text-red-600"}`} />
      </div>
    </div>
  );
}

export default function Login() {
  
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    try {
      const v = localStorage.getItem("nyh_dark");
      if (v === "1") setDarkMode(true);
      else if (v === "0") setDarkMode(false);
    } catch (err) { console.error(err); }
  }, []);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("nyh-dark");
    else document.documentElement.classList.remove("nyh-dark");
  }, [darkMode]);

 const handleLogin = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const res = await fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    // Stocker le token et le rôle
    sessionStorage.setItem("token", data.token);
    sessionStorage.setItem("role", data.role);

    // Redirection automatique selon le rôle
    switch (data.role) {
      case "administrateur":
        navigate("/dashboard/admin");
        break;
      case "directeur":
        navigate("/dashboard/directeur");
        break;
      case "secretaire":
        navigate("/dashboard/secretaire");
        break;
      default:
        setError("Rôle inconnu. Contactez l'administrateur.");
    }

  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};



  return (
    <div
      className={`min-h-screen flex items-center justify-center transition-colors duration-500 px-4`}
      style={{
        background: darkMode
          ? "linear-gradient(135deg,#0f172a 0%, #071028 100%)"
          : "linear-gradient(135deg,#fff7f6 0%, #fff1f0 100%)",
      }}
    >
      <div className="absolute top-6 right-6 z-50">
        <DarkModeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      </div>

      <div
        className="w-full max-w-lg rounded-2xl p-8 shadow-2xl transform transition-all duration-500"
        style={{
          background: darkMode
            ? "linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.02))"
            : "rgba(255,255,255,0.95)",
          backdropFilter: "blur(8px)",
          borderTop: darkMode ? "4px solid #b91c1c" : "4px solid #dc2626",
          color: darkMode ? "#e6eef8" : "#111827",
        }}
      >
        <div className="flex items-center gap-6 mb-4">
          <img src={logo} alt="NY HAVANA" className="w-20 h-20 object-contain" />
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: darkMode ? "#ffedea" : "#b91c1c" }}>
              NY HAVANA
            </h2>
            <p className={`mt-0.5 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
              Application de suivi des courriers
            </p>
            
          </div>
        </div>

        

        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label className={`block text-sm font-medium ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
              Nom d’utilisateur
            </label>
            <div className="relative mt-2">
              <input
                type="text"
                
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 transition-shadow duration-200"
                style={{
                  background: darkMode ? "#071028" : "#ffffff",
                  border: darkMode ? "1px solid #1f2937" : "1px solid #e5e7eb",
                  color: darkMode ? "#e6eef8" : "#111827",
                  boxShadow: darkMode ? "none" : "inset 0 1px 2px rgba(0,0,0,0.03)",
                }}
              />
              <FaUser className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
              Mot de passe
            </label>
            <div className="relative mt-2">
              <input
                type={showPassword ? "text" : "password"} // ← changement ici
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg focus:outline-none focus:ring-2 transition-shadow duration-200"
                style={{
                  background: darkMode ? "#071028" : "#ffffff",
                  border: darkMode ? "1px solid #1f2937" : "1px solid #e5e7eb",
                  color: darkMode ? "#e6eef8" : "#111827",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />} {/* tu peux remplacer par un icône */}
              </button>
            </div>

          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <div className="flex items-center justify-between gap-4">
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg font-semibold shadow-md flex items-center justify-center gap-3"
              style={{
                background: "linear-gradient(90deg,#dc2626,#b91c1c)",
                color: "#fff",
                border: "none",
                boxShadow: "0 6px 18px rgba(219,39,39,0.18)",
              }}
            >
              {loading ? (
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="4"></circle>
                  <path d="M22 12a10 10 0 00-10-10" stroke="#fff" strokeWidth="4" strokeLinecap="round"></path>
                </svg>
              ) : null}
              <span>{loading ? "Connexion..." : "Se connecter"}</span>
            </button>

            
          </div>
        </form>

        
      </div>
    </div>
  );
}
