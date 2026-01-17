import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import flatpickr from "flatpickr";
import "flatpickr/dist/flatpickr.min.css";
import "flatpickr/dist/themes/dark.css"; // thème dark
import {
  FaSearch,
  FaPlus,
  FaChevronDown,
  FaCheckCircle,
} from "react-icons/fa";
const MySwal = withReactContent(Swal);

/**
 * Custom dropdown (select) component (lightweight, accessible-ish)
 * Props:
 *  - options: [{ value, label }]
 *  - value, onChange, placeholder, darkMode, className (container)
 */
function CustomSelect({ options = [], value, onChange, placeholder = "Sélectionner", darkMode = false, className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);


  useEffect(() => {
    function onDoc(e) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // keyboard: open/close with Enter/Escape
  useEffect(() => {
    function onKey(e) {
      if (!ref.current) return;
      if (ref.current.contains(document.activeElement)) {
        if (e.key === "Enter") setOpen((v) => !v);
        if (e.key === "Escape") setOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? "";

  return (
    <div
      ref={ref}
      className={`relative ${className}`}
      role="listbox"
      aria-haspopup="true"
      aria-expanded={open}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-250 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50
          ${darkMode ? "bg-[#0d1a36] text-gray-200 border border-gray-600" : "bg-white text-gray-800 border border-gray-300"}
        `}
      >
        <span className={`truncate ${selectedLabel ? "font-medium" : "text-gray-400"}`}>
          {selectedLabel || placeholder}
        </span>
        <FaChevronDown className={`ml-2 text-gray-400 transition-transform duration-200 ${open ? "transform rotate-180" : ""}`} />
      </button>

      {/* Dropdown */}
      <div
        className={`absolute z-50 mt-2 w-full rounded-xl overflow-hidden transform origin-top-right
          ${open ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}
          transition-all duration-200
        `}
        style={{ boxShadow: "0 8px 30px rgba(2,6,23,0.35)" }}
      >
        <div className={`max-h-56 overflow-auto py-1 ${darkMode ? "bg-[#071026] text-gray-200 border border-gray-700" : "bg-white text-gray-800 border border-gray-200"}`}>
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value + idx}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-4 py-2 flex items-center gap-3 transition-colors duration-150
                  hover:bg-blue-50 focus:bg-blue-50
                  ${darkMode ? "hover:bg-[#0b2542]" : ""}
                `}
                role="option"
                aria-selected={isSelected}
              >
                <span className="flex-1 truncate">{opt.label}</span>
                {isSelected && <FaCheckCircle className="text-green-500" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function CourrierEntrant({ userType, darkMode }) {
  const [courriers, setCourriers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Sorting
  const [sortKey, setSortKey] = useState("date"); // default sort
  const [sortDir, setSortDir] = useState("desc"); // "asc" | "desc"

  // Filters
  const [serviceFilter, setServiceFilter] = useState("");
  const [etatFilter, setEtatFilter] = useState(""); // "", "transmis", "non transmis"
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(null);
  const dateFromRef = useRef(null);
  const dateToRef = useRef(null);

  

  // UI helpers
  const services = [
    { value: "", label: "Tous les services" },
    { value: "1-Auto", label: "1-Auto" },
    { value: "2-IRD AP/VIE", label: "2-IRD AP/VIE" },
    { value: "3-ARC", label: "3-ARC" },
    { value: "4-Comptable", label: "4-Comptable" },
    { value: "7-Direction", label: "7-Direction" },

  ];

  /* ------------------ CRUD / modals  ------------------ */
 const handleAjouterCourrier = async (darkModeParam) => {
    const { value: formValues } = await MySwal.fire({
      title: "📥 Nouveau courrier arrivé",
      html: `
      <div class="flex flex-col gap-4 w-full max-w-xl mx-auto font-sans text-sm">
        <div class="flex items-stretch gap-4">
          <div class="flex-1">
             <label class="block font-semibold mb-1">Numéro CR</label>
            <input id="numeroCR" placeholder="Numéro CR"
              class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
                
              " >
          </div>
          
        </div>

        <div>
          <label class="block font-semibold mb-1">Date d'arrivée</label>
          <input id="date" type="text"
            class="w-full px-3 py-2 rounded-lg border flatpickr focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            style="
              border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
              background: ${darkModeParam ? "#111827" : "#f9fafb"};
              color: ${darkModeParam ? "#f3f4f6" : "#111827"};
            ">
        </div>

        <div>
          <textarea id="objet" placeholder="Objet du courrier"
            class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            style="
              border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
              background: ${darkModeParam ? "#111827" : "#f9fafb"};
              color: ${darkModeParam ? "#f3f4f6" : "#111827"};
            "></textarea>
        </div>

        
          <div>
            <input id="expediteur" placeholder="Nom de l’expéditeur"
              class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
              ">
          </div>
          <div>
            <select id="service"
              class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
              ">
              <option value="">Sélectionner un service</option>
              <option value="1-Auto">1- Auto</option>
              <option value="2-IRD AP/VIE">2- IRD AP/VIE</option>
              <option value="3-ARC">3- ARC</option>
              <option value="4-Comptable">4- Comptable</option>
              <option value="7-Direction">7- Direction</option>
            </select>
          </div>
         
          
      </div>
    `,
      showCancelButton: true,
      confirmButtonText: "Ajouter",
      cancelButtonText: "Annuler",
      width: "640px",
      background: darkModeParam ? "#1e293b" : "#f3f4f6",
      color: darkModeParam ? "#f9fafb" : "#111827",
      didOpen: () => {
         /*const check = document.getElementById("avecNumero");
        const numero = document.getElementById("numeroCR");
       if (check && numero) {
          check.addEventListener("change", () => {
            numero.disabled = !check.checked;
            numero.style.opacity = check.checked ? "1" : "0.5";
          });
        }*/
        const dateInput = document.getElementById("date");
        if (dateInput) flatpickr(dateInput, { dateFormat: "d/m/Y" });
      },
      preConfirm: () => {
        const rawDate = document.getElementById("date")?.value || "";
        if (!rawDate) {
          MySwal.showValidationMessage("⚠️ Veuillez remplir la date.");
          return false;
        }

        // Conversion dd/mm/yyyy -> Date
        const [jour, mois, annee] = rawDate.split("/");
        const dateObj = new Date(`${annee}-${mois}-${jour}`); // format ISO yyyy-mm-dd

        const data = {
          date: dateObj,
          objet: document.getElementById("objet")?.value || "",
          numeroCR:  document.getElementById("numeroCR")?.value || ""
            ,
          expediteur: document.getElementById("expediteur")?.value || "",
          serviceDestinataire: document.getElementById("service")?.value || "",
        };

        if (!data.objet) {
          MySwal.showValidationMessage("⚠️ Veuillez remplir l’objet.");
          return false;
        }

        return data;
      }
    });

    if (formValues) {
      try {
        const token =sessionStorage.getItem("token");
        const response = await axios.post(
          "http://localhost:5000/api/courriersArrive",
          formValues,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // keep current filters/pagination: insert at beginning to show newest
        setCourriers((prev) => [response.data, ...prev]);
        MySwal.fire({
          icon: "success",
          title: "Courrier ajouté 🎉",
          text: "Le courrier a été enregistré avec succès.",
          confirmButtonColor: "#16a34a",
          background: darkModeParam ? "#1e293b" : "#f3f4f6",
          color: darkModeParam ? "#f9fafb" : "#111827",
        });
      } catch (err) {
        MySwal.fire({
          icon: "error",
          title: "Erreur ❌",
          text:
            err.response?.data?.message || err.message || "Impossible d'ajouter le courrier.",
        });
      }
    }
  };

  const handleModifierCourrier = async (courrier,darkModeParam) => {
    if (!courrier.numeroCR) {
      MySwal.fire({
        icon: "error",
        title: "Erreur ❌",
        text: "Impossible de modifier : le numéro CR est vide.",
      });
      return;
    }
    const { value: formValues } = await MySwal.fire({
      title: `✏️ Modifier le courrier #${courrier.numeroCR || "N/A"}`,
      html: `
      <div class="flex flex-col gap-4 w-full max-w-xl mx-auto font-sans text-sm">
        <div>
          <label class="block font-semibold mb-1">Numéro CR (Si existant)</label>
          <input id="numeroCR" value="${courrier.numeroCR || ""}" placeholder="Numéro CR"
            class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
               
              ">
        </div>
        <div>
          <label class="block font-semibold mb-1">Date d’arrivée</label>
          <input id="date" type="text" value="${new Date(courrier.date).toLocaleDateString('fr-CA')}"
            class="w-full px-3 py-2 rounded-lg border flatpickr focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
               
              ">
        </div>
        <div>
          <textarea id="objet" placeholder="Objet du courrier" value=""
            class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
                
              ">${courrier.objet}</textarea>
        </div>
        <div>
          <input id="expediteur" placeholder="Nom de l’expéditeur" value="${courrier.expediteur || ""}"
            class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
            style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
                
              ">
        </div>
        <div>
          <select id="service" class="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
          style="
                border-color: ${darkModeParam ? "#374151" : "#d1d5db"};
                background: ${darkModeParam ? "#111827" : "#f9fafb"};
                color: ${darkModeParam ? "#f3f4f6" : "#111827"};
                
              ">
            <option value="">Sélectionner un service</option>
            <option value="1-Auto" ${courrier.serviceDestinataire==="1- Auto" ? "selected" : ""}>1- Auto</option>
            <option value="2-IRD AP/VIE" ${courrier.serviceDestinataire==="2- IRD AP/VIE" ? "selected" : ""}>2- IRD AP/VIE</option>
            <option value="3-ARC" ${courrier.serviceDestinataire==="3- ARC" ? "selected" : ""}>3- ARC</option>
            <option value="4-Comptable" ${courrier.serviceDestinataire==="4- Comptable" ? "selected" : ""}>4- Comptable</option>
            <option value="7-Direction" ${courrier.serviceDestinataire==="7- Direction" ? "selected" : ""}>7- Direction</option>
          </select>
        </div>
      </div>
    `,
      showCancelButton: true,
      confirmButtonText: "Modifier",
      cancelButtonText: "Annuler",
      didOpen: () => {
        const dateInput = document.getElementById("date");
        if (dateInput) flatpickr(dateInput, { dateFormat: "d/m/Y" });
      },
      preConfirm: () => {
        const rawDate = document.getElementById("date")?.value || "";
        if (!rawDate) {
          MySwal.showValidationMessage("⚠️ Veuillez remplir la date.");
          return false;
        }

        const [jour, mois, annee] = rawDate.split("/");
        const dateObj = new Date(`${annee}-${mois}-${jour}`);

        return {
          numeroCR: document.getElementById("numeroCR")?.value || "",
          date: dateObj,
          objet: document.getElementById("objet")?.value || "",
          expediteur: document.getElementById("expediteur")?.value || "",
          serviceDestinataire: document.getElementById("service")?.value || "",
        };
      },
    });

    if (formValues) {
      try {
        const token = sessionStorage.getItem("token");
        await axios.put(
          `http://localhost:5000/api/courriersArrive/numero/${courrier.numeroCR}`,
          formValues,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        MySwal.fire({ icon: "success", title: "Courrier modifié !", confirmButtonColor: "#16a34a" });
        // rafraîchir la liste
        const res = await axios.get("http://localhost:5000/api/courriersArrive", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCourriers(res.data);
      } catch (err) {
        MySwal.fire({ icon: "error", title: "Erreur ❌", text: err.message });
      }
    }
  };

  const handleTransmettreCourrier = async (courrier) => {
    const token =sessionStorage.getItem("token");
    const { isConfirmed } = await MySwal.fire({
      title: "Transmettre le courrier ?",
      text: `Voulez-vous enregistrer le courrier #${courrier.numeroCR} dans les transmis?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui",
      cancelButtonText: "Annuler",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#9ca3af",
    });
    if (isConfirmed) {
      try {
        await axios.put(
          `http://localhost:5000/api/courriersArrive/transmis/${courrier.numeroCR}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // update client-side state so button becomes badge "Transmis"
        setCourriers((prev) =>
          prev.map((c) =>
            c.numeroCR === courrier.numeroCR ? { ...c, etatDuCourrier: "transmis" } : c
          )
        );
        MySwal.fire({ icon: "success", title: "Courrier enregistré dans les transmis !", confirmButtonColor: "#16a34a" });
      } catch (err) {
        MySwal.fire({ icon: "error", title: "Erreur ❌", text: err.message });
      }
    }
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

        setCourriers((prev) =>
          prev.map((c) =>
            c.numeroCR === courrier.numeroCR ? { ...c, observations: "confirmé" } : c
          )
        );
      } catch (err) {
        MySwal.fire({ icon: "error", title: "Erreur", text: err.message });
      }
    }
  };

  /* ------------------ Data load ------------------ */
  useEffect(() => {
    const token =sessionStorage.getItem("token");
    axios
      .get("http://localhost:5000/api/courriersArrive", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setCourriers(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  /* ------------------ flatpickr filters init ------------------ */
  useEffect(() => {
    const options = {
      dateFormat: "d/m/Y",
      allowInput: true,
      appendTo: document.body,
      onChange: (selectedDates, dateStr, instance) => {
        if (instance.input === dateFromRef.current) setDateFrom(selectedDates[0] ?? null);
        if (instance.input === dateToRef.current) setDateTo(selectedDates[0] ?? null);
        
      },
    };

    if (dateFromRef.current) {
      flatpickr(dateFromRef.current, options);
    }

    if (dateToRef.current) {
      flatpickr(dateToRef.current, options);
    }

    const style = document.createElement("style");
    style.innerHTML = `
      .flatpickr-calendar { z-index: 9999 !important; }
    `;
    document.head.appendChild(style);
  }, []);

  /* ------------------ Filtering / Searching / Sorting pipeline ------------------ */
  const normalizedDateString = (d) => {
    if (!d) return "";
    try {
      return new Date(d).toLocaleDateString();
    } catch {
      return "";
    }
  };

  const filtered = courriers.filter((c) => {
    const term = searchTerm.trim().toLowerCase();
    // search across fields
    if (term) {
      const matchSearch =
        (c.numeroCR || "").toString().toLowerCase().includes(term) ||
        (c.objet || "").toLowerCase().includes(term) ||
        (c.expediteur || "").toLowerCase().includes(term) ||
        (c.serviceDestinataire || "").toLowerCase().includes(term) ||
        normalizedDateString(c.date).toLowerCase().includes(term);
      if (!matchSearch) return false;
    }
    // service filter
    if (serviceFilter && c.serviceDestinataire !== serviceFilter) return false;
    // etat filter
    if (etatFilter) {
      if (etatFilter === "transmis" && c.etatDuCourrier !== "transmis") return false;
      if (etatFilter === "non transmis" && c.etatDuCourrier === "transmis") return false;
    }
    // date range filter
    if (dateFrom) {
      const d = new Date(c.date);
      if (d < dateFrom) return false;
    }
    if (dateTo) {
      const d = new Date(c.date);
      // include whole day for dateTo
      const toDayEnd = new Date(dateTo);
      toDayEnd.setHours(23, 59, 59, 999);
      if (d > toDayEnd) return false;
    }
    return true;
  });

  // sorting
  const sorted = [...filtered].sort((a, b) => {
    const dir = sortDir === "asc" ? 1 : -1;
    const av = (a[sortKey] ?? "") || "";
    const bv = (b[sortKey] ?? "") || "";
    // if sorting by date
    if (sortKey === "date") {
      const da = new Date(a.date).getTime() || 0;
      const db = new Date(b.date).getTime() || 0;
      return (da - db) * dir;
    }
    // numeric compare if possible
    if (!isNaN(Number(av)) && !isNaN(Number(bv))) {
      return (Number(av) - Number(bv)) * dir;
    }
    // string compare
    return String(av).toLowerCase().localeCompare(String(bv).toLowerCase()) * dir;
  });

  // pagination
  const total = sorted.length;

  
  

  // When filters/search/sort change, reset to page 1
  useEffect(() => {
   
  }, [searchTerm, serviceFilter, etatFilter, dateFrom, dateTo, sortKey, sortDir]);

  /* ------------------ helpers for column header sort UI ------------------ */
  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <div className="animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <div>
          <h2 className={`text-2xl font-semibold ${darkMode ? "text-gray-100" : "text-gray-800"}`}>
            📥 Courriers Entrants
          </h2>
          <p className="text-sm text-gray-500 mt-1">Total résultats: {total}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher..."
              className={`pl-10 pr-4 py-2 rounded-lg focus:outline-none transition-all duration-300 ${
                darkMode
                  ? "bg-[#071026] text-gray-200 border border-gray-600"
                  : "bg-white text-gray-800 border border-gray-300"
              }`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Service Filter => custom select */}
          <div style={{ minWidth: 200 }}>
            <CustomSelect
              options={services}
              value={serviceFilter}
              onChange={(v) => setServiceFilter(v)}
              placeholder="Tous les services"
              darkMode={darkMode}
            />
          </div>

          {/* État Filter => custom select */}
          <div style={{ minWidth: 180 }}>
            <CustomSelect
              options={[
                { value: "", label: "Tous les états" },
                { value: "transmis", label: "Transmis" },
                { value: "non transmis", label: "Non transmis" },
              ]}
              value={etatFilter}
              onChange={(v) => setEtatFilter(v)}
              placeholder="Tous les états"
              darkMode={darkMode}
            />
          </div>

          {/* Date FROM */}
          <input
            ref={dateFromRef}
            placeholder="Date début"
            className={`px-3 py-2 rounded-lg border focus:outline-none ${
              darkMode
                ? "bg-[#071026] text-gray-200 border-gray-600"
                : "bg-white text-gray-800 border-gray-300"
            }`}
            style={{ width: 130 }}
          />

          {/* Date TO */}
          <input
            ref={dateToRef}
            placeholder="Date fin"
            className={`px-3 py-2 rounded-lg border focus:outline-none ${
              darkMode
                ? "bg-[#071026] text-gray-200 border-gray-600"
                : "bg-white text-gray-800 border-gray-300"
            }`}
            style={{ width: 130 }}
          />

          {/* Reset Filters */}
          <button
            onClick={() => {
              setSearchTerm("");
              setServiceFilter("");
              setEtatFilter("");
              setDateFrom(null);
              setDateTo(null);
              dateFromRef.current?._flatpickr?.clear();
              dateToRef.current?._flatpickr?.clear();
            }}
            className={`px-3 py-2 rounded-lg font-medium ${
              darkMode
                ? "bg-gray-700 text-gray-200 hover:bg-gray-600"
                : "bg-gray-100 text-gray-800 hover:bg-gray-200"
            }`}
          >
            Réinitialiser
          </button>

          {/* Ajouter */}
          {userType === "secretaire" && (
            <button onClick={() => handleAjouterCourrier(darkMode)} className="btn-nyh flex items-center gap-2">
              <FaPlus /> Ajouter
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-y-auto max-h-[400px] rounded-xl shadow-md">
        <div className={` rounded-xl border ${darkMode ? "border-gray-700" : "border-gray-200"} `}>
          <table className={`w-full text-sm ${darkMode ? "bg-[#0b1628] text-gray-200" : "bg-white text-gray-800"}`}>
            <thead className={`${darkMode ? "bg-red-800 text-white" : "bg-red-600 text-white"} text-left sticky top-0 z-10`}>
              <tr>
                <th className="py-3 px-4 cursor-pointer select-none" onClick={() => toggleSort("numeroCR")}>Numéro CR</th>
                <th className="py-3 px-4 cursor-pointer select-none" onClick={() => toggleSort("date")}>Date d’arrivée</th>
                <th className="py-3 px-4 cursor-pointer select-none" onClick={() => toggleSort("objet")}>Objet</th>
                <th className="py-3 px-4 cursor-pointer select-none" onClick={() => toggleSort("expediteur")}>Expéditeur</th>
                <th className="py-3 px-4 cursor-pointer select-none" onClick={() => toggleSort("serviceDestinataire")}>Service destinataire</th>
                <th className="py-3 px-4 cursor-pointer select-none" onClick={() => toggleSort("serviceDestinataire")}>Etat du courrier</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-gray-500 dark:text-gray-400">
                    Aucun courrier trouvé.
                  </td>
                </tr>
              ) : (
                sorted.map((c) => (
                  <tr key={c._id || c.numeroCR} className={`transition-all duration-300 ${darkMode ? "border-b border-gray-700 hover:bg-[#12223a]" : "border-b border-gray-200 hover:bg-gray-50"}`}>
                    <td className="py-3 px-4 font-semibold">
                      {c.numeroCR ? (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200">
                          {c.numeroCR}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic text-xs">Non attribué</span>
                      )}
                    </td>
                    <td className="py-3 px-4">{new Date(c.date).toLocaleDateString()}</td>
                    <td className="py-3 px-4 font-medium">{c.objet}</td>
                    <td className="py-3 px-4">{c.expediteur}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${darkMode ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-700"}`}>
                        {c.serviceDestinataire || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${darkMode ? "bg-gray-700 text-gray-200" : "bg-gray-100 text-gray-700"}`}>
                        {c.etatDuCourrier|| "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4 flex items-center justify-center gap-2">
                      {userType === "secretaire" && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleModifierCourrier(c)}
                            className={`px-3 py-1 text-xs rounded-lg transition-all ${darkMode ? "bg-orange-700 hover:bg-orange-600 text-gray-100" : "bg-orange-600 hover:bg-orange-700 text-white"}`}
                          >
                            Modifier
                          </button>

                          {/* transmitted badge / button */}
                          {c.etatDuCourrier === "transmis" ? (
                            <span
                              title="Transmis"
                              className="flex items-center gap-2 px-3 py-1 text-xs rounded-full border border-green-600 bg-green-50 text-green-700 shadow-sm font-medium"
                              style={{ opacity: 0.95 }} // change opacity here if needed
                            >
                              <FaCheckCircle className="text-green-600" />
                              Transmis
                            </span>
                          ) : (
                            <button
                              onClick={() => handleTransmettreCourrier(c)}
                              className="px-3 py-1 text-sm font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                            >
                              Transmettre
                            </button>
                          )}
                        </div>
                      )}

                      {/* if director: show confirm button */}
                      {userType === "directeur" && (
                        c.observations === "confirmé" ? (
                            <span
                              title="Confirmé"
                              className="flex items-center gap-2 px-3 py-1 text-xs rounded-full border border-green-600 bg-green-50 text-green-700 shadow-sm font-medium"
                              style={{ opacity: 0.95 }} // change opacity here if needed
                            >
                              <FaCheckCircle className="text-green-600" />
                              Confirmé
                            </span>
                          ) : (
                            <button
                              onClick={() => handleConfirmer(c)}
                              className="px-3 py-1 text-sm font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                            >
                              Confirmer?
                            </button>
                          )
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

     


    </div>
  );
}
