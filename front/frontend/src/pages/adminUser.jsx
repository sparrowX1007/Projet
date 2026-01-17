import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

export default function AdminUsers({ darkMode }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };
  const handleCreateUser = async () => {
  const { value: formValues } = await Swal.fire({
    title: "👤 Créer un utilisateur",
    html: `
      <div class="flex flex-col gap-4 text-sm">

        <div>
          <label class="block font-semibold mb-1">Nom d'utilisateur</label>
          <input id="email" type="email" placeholder="nom d'utilisateur"
            class="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500"
            style="
              background:${darkMode ? "#111827" : "#fff"};
              color:${darkMode ? "#f9fafb" : "#111827"};
              border-color:${darkMode ? "#374151" : "#d1d5db"};
            ">
        </div>

        <div>
          <label class="block font-semibold mb-1">Mot de passe</label>
          <input id="password" type="password" placeholder="Mot de passe temporaire"
            class="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500"
            style="
              background:${darkMode ? "#111827" : "#fff"};
              color:${darkMode ? "#f9fafb" : "#111827"};
              border-color:${darkMode ? "#374151" : "#d1d5db"};
            ">
          <p class="text-xs text-gray-400 mt-1">
            L’utilisateur pourra le modifier après connexion
          </p>
        </div>

        <div>
          <label class="block font-semibold mb-1">Rôle</label>
          <select id="role"
            class="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-blue-500"
            style="
              background:${darkMode ? "#111827" : "#fff"};
              color:${darkMode ? "#f9fafb" : "#111827"};
              border-color:${darkMode ? "#374151" : "#d1d5db"};
            ">
            <option value="">— Sélectionner un rôle —</option>
            <option value="administrateur">Administrateur</option>
            <option value="directeur">Directeur</option>
            <option value="secretaire">Secrétaire</option>
          </select>
        </div>

      </div>
    `,
    confirmButtonText: "Créer",
    cancelButtonText: "Annuler",
    showCancelButton: true,
    width: "420px",
    background: darkMode ? "#1e293b" : "#f9fafb",
    color: darkMode ? "#f9fafb" : "#111827",
    preConfirm: () => {
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      const role = document.getElementById("role").value;

      if (!email || !password || !role) {
        Swal.showValidationMessage("⚠️ Tous les champs sont obligatoires");
        return false;
      }

      return { email, password, role };
    }
  });

  if (!formValues) return;

  



  try {
    await axios.post(
      "http://localhost:5000/api/users",
      formValues,
      { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
    );

    Swal.fire("Succès", "Utilisateur créé", "success");
    fetchUsers();
  } catch (err) {
    Swal.fire("Erreur", err.response?.data?.message || err.message, "error");
  }
};
const handleEditUser = async (user) => {
  const { value: formValues } = await Swal.fire({
    title: "✏️ Modifier l’utilisateur",
    html: `
      <div class="flex flex-col gap-4 text-sm">

        <div>
          <label class="block font-semibold mb-1">Nom d'utilisateur</label>
          <input value="${user.email}" disabled
            class="w-full px-4 py-2 rounded-lg border opacity-60">
        </div>

        <div>
          <label class="block font-semibold mb-1">Rôle</label>
          <select id="role"
            class="w-full px-4 py-2 rounded-lg border">
            <option value="administrateur" ${user.role==="administrateur"?"selected":""}>Administrateur</option>
            <option value="directeur" ${user.role==="directeur"?"selected":""}>Directeur</option>
            <option value="secretaire" ${user.role==="secretaire"?"selected":""}>Secrétaire</option>
          </select>
        </div>

        <div>
          <label class="block font-semibold mb-1">
            Nouveau mot de passe
            <span class="text-xs text-gray-400">(optionnel)</span>
          </label>
          <input id="password" type="password"
            placeholder="Laisser vide pour ne pas modifier"
            class="w-full px-4 py-2 rounded-lg border">
        </div>

      </div>
    `,
    background: darkMode ? "#1e293b" : "#fff",
    color: darkMode ? "#f9fafb" : "#111827",
    confirmButtonText: "Enregistrer",
    showCancelButton: true,
    preConfirm: () => {
      return {
        role: document.getElementById("role").value,
        password: document.getElementById("password").value || undefined,
      };
    }
  });

  if (!formValues) return;

 



  try {
    await axios.put(
      `http://localhost:5000/api/users/${user._id}`,
      formValues,
      { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
    );

    Swal.fire("Succès", "Utilisateur modifié", "success");
    fetchUsers();
  } catch (err) {
    Swal.fire("Erreur", err.response?.data?.message || err.message, "error");
  }
};

const confirmDeleteUser = async (user) => {
  const { isConfirmed } = await Swal.fire({
    title: "Suppression définitive",
    html: `
      <p>Voulez-vous supprimer le compte :</p>
      <p class="font-semibold text-red-600 mt-2">${user.email}</p>
    `,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Supprimer",
    cancelButtonText: "Annuler",
    confirmButtonColor: "#dc2626",
  });

  if (!isConfirmed) return;


  try {
    const token = sessionStorage.getItem("token");

    await axios.delete(
      `http://localhost:5000/api/users/${user._id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    // mise à jour UI
    setUsers(prev => prev.filter(u => u._id !== user._id));

    Swal.fire({
      icon: "success",
      title: "Utilisateur supprimé",
      confirmButtonColor: "#16a34a",
    });

  } catch (err) {
    Swal.fire({
      icon: "error",
      title: "Erreur",
      text: err.response?.data?.message || err.message,
    });
  }
};

  return (
    <div className="p-6 m-6">
      <h2 className="text-2xl font-bold mb-6">🔑 Gestion des comptes utilisateurs</h2>
        <button
       onClick={() => handleCreateUser()}
       className="btn-nyh flex items-center gap-2 m-6"
        >
        + Nouvel utilisateur
        </button>
    <div className="overflow-y-auto max-h-[400px] rounded-xl shadow-md">
    <div className={` rounded-xl border ${darkMode ? "border-gray-700" : "border-gray-200"} `}>
      <table className={`w-full text-sm ${darkMode ? "bg-[#0b1628] text-gray-200" : "bg-white text-gray-800"}`}>
        <thead className={`${darkMode ? "bg-red-800 text-white" : "bg-red-600 text-white"} text-left sticky top-0 z-10`}>
          <tr>
            <th className="py-3 px-4 cursor-pointer select-none">Nom d'utilisateur</th>
            <th className="py-3 px-4 cursor-pointer select-none">Rôle</th>
            <th className="py-3 px-4 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id} className={`transition-all duration-300 ${darkMode ? "border-b border-gray-700 hover:bg-[#12223a]" : "border-b border-gray-200 hover:bg-gray-50"}`}>
              <td className="py-3 px-4">{u.email}</td>
              <td className="py-3 px-4">{u.role}</td>
              <td className="py-3 px-4 flex items-center justify-center gap-2">
                <button
                    onClick={() => handleEditUser(u)}
                    className={`px-3 py-1 text-xs rounded-lg transition-all ${darkMode ? "bg-orange-700 hover:bg-orange-600 text-gray-100" : "bg-orange-600 hover:bg-orange-700 text-white"}`}
                    >
                    Modifier
                </button>
                <button
                  onClick={() => confirmDeleteUser(u)}
                  className={`px-3 py-1 text-xs rounded-lg transition-all ${darkMode ? "bg-red-700 hover:bg-red-600 text-gray-100" : "bg-red-600 hover:bg-red-700 text-white"}`}
                >
                  Supprimer
                </button>


              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      </div>
    </div>
  );
}
