
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // 1. CONFIGURATION SUPABASE
  // =====================================

  const SUPABASE_URL =
    "https://jyxahcukubzsbqerhxrn.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_-HmOUZQ1JWOmYaCK7T1iCA_O-jFa2f7";

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  console.log("Supabase initialisé");

  // =====================================
  // 2. ELEMENTS HTML
  // =====================================

  const authSection = document.getElementById("auth-section");
  const hero = document.querySelector(".hero");
  const adminSection = document.getElementById("admin-section");
  
  const userSection = document.getElementById("user-section");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const showRegister = document.getElementById("showRegister");
  const showLogin = document.getElementById("showLogin");

  const authTitle = document.getElementById("auth-title");
  const authDescription = document.getElementById("auth-description");
  const authMessage = document.getElementById("authMessage");

  const adminMessage = document.getElementById("adminMessage");
  const usersList = document.getElementById("usersList");

  // =====================================
  // 3. OUTILS D'AFFICHAGE
  // =====================================

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function openAuth() {
    authSection.hidden = false;
    hero.hidden = true;
    adminSection.hidden = true;

    userSection.hidden = true;

    loginForm.hidden = false;
    registerForm.hidden = true;

    showRegister.hidden = false;
    showLogin.hidden = true;

    authTitle.textContent = "Bienvenue";
    authDescription.textContent =
      "Connectez-vous à votre espace de formation.";

    authMessage.textContent = "";

    authSection.scrollIntoView({ behavior: "smooth" });
  }

  document.querySelectorAll('a[href="#login"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      openAuth();
    });
  });

  showRegister.addEventListener("click", () => {
    loginForm.hidden = true;
    registerForm.hidden = false;

    showRegister.hidden = true;
    showLogin.hidden = false;

    authTitle.textContent = "Créer un compte";
    authDescription.textContent =
      "Rejoignez notre plateforme de formation.";

    authMessage.textContent = "";
  });

  showLogin.addEventListener("click", () => {
    registerForm.hidden = true;
    loginForm.hidden = false;

    showLogin.hidden = true;
    showRegister.hidden = false;

    authTitle.textContent = "Bienvenue";
    authDescription.textContent =
      "Connectez-vous à votre espace de formation.";

    authMessage.textContent = "";
  });

  // =====================================
  // 4. INSCRIPTION
  // =====================================

  registerForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name =
      document.getElementById("registerName").value.trim();

    const email =
      document.getElementById("registerEmail").value.trim();

    const password =
      document.getElementById("registerPassword").value;

    authMessage.textContent = "Création du compte...";

    const { data, error } =
      await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name
          },
          emailRedirectTo: window.location.origin
        }
      });

    if (error) {
      authMessage.textContent = "Erreur : " + error.message;
      return;
    }

    if (data.user) {
      authMessage.textContent =
        "Inscription réussie ! Votre compte est en attente d'approbation par l'administrateur.";

      registerForm.reset();
    }
  });

  // =====================================
  // 5. CONNEXION
  // =====================================

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email =
      document.getElementById("loginEmail").value.trim();

    const password =
      document.getElementById("loginPassword").value;

    authMessage.textContent = "Connexion en cours...";

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      authMessage.textContent =
        "Erreur de connexion : " + error.message;
      return;
    }

    await checkApproval(data.user);
  });

  // =====================================
  // 6. VERIFICATION DU PROFIL
  // =====================================

  
async function checkApproval(user) {

  const { data: profile, error } =
    await supabaseClient
      .from("profiles")
      .select("role, approval_status")
      .eq("id", user.id)
      .maybeSingle();

  if (error) {
    console.error("Erreur de vérification du profil :", error);

    authMessage.textContent =
      "Erreur Supabase (" + error.code + ") : " + error.message;

    await supabaseClient.auth.signOut();
    return;
  }

  if (!profile) {
    authMessage.textContent =
      "Profil introuvable dans la table profiles. Vérifiez l'identifiant du compte.";

    await supabaseClient.auth.signOut();
    return;
  }

  if (profile.approval_status !== "approved") {
    authMessage.textContent =
      "Votre compte est en attente de validation par l'administrateur.";

    await supabaseClient.auth.signOut();
    return;
  }

 if (profile.role === "admin") {
  await openAdminDashboard();
} else {
  await openUserDashboard();
}
}

  
  // =====================================
  // TABLEAU DE BORD UTILISATEUR
  // =====================================

  async function openUserDashboard() {

    hero.hidden = true;
    authSection.hidden = true;
    adminSection.hidden = true;
    userSection.hidden = false;

    userSection.scrollIntoView({
      behavior: "smooth"
    });
  }


  // =====================================
  // 7. TABLEAU DE BORD ADMINISTRATEUR
  // =====================================

  async function openAdminDashboard() {

    hero.hidden = true;
    userSection.hidden = true;
    authSection.hidden = true;
    adminSection.hidden = false;

    adminSection.scrollIntoView({
      behavior: "smooth"
    });

    await loadUsers();
  }

  // =====================================
  // 8. CHARGEMENT DES UTILISATEURS
  // =====================================

  async function loadUsers() {

    adminMessage.textContent = "";
    usersList.textContent = "Chargement des utilisateurs...";

    const { data: users, error } =
      await supabaseClient
        .from("profiles")
        .select("id, email, full_name, role, approval_status, created_at")
        .order("created_at", { ascending: false });

    if (error) {
      usersList.textContent =
        "Erreur de chargement : " + error.message;
      return;
    }

    const total = users.length;

    const pending = users.filter(
      user => user.approval_status === "pending"
    ).length;

    const approved = users.filter(
      user => user.approval_status === "approved"
    ).length;

    document.getElementById("totalUsers").textContent = total;
    document.getElementById("pendingUsers").textContent = pending;
    document.getElementById("approvedUsers").textContent = approved;

    if (total === 0) {
      usersList.textContent = "Aucun utilisateur enregistré.";
      return;
    }

    usersList.innerHTML = users.map(user => {

      const status = escapeHTML(user.approval_status);
      const role = escapeHTML(user.role);

      const actions = user.approval_status === "pending"
        ? `
          <button type="button"
            class="primary-button"
            data-action="approve"
            data-id="${escapeHTML(user.id)}">
            Approuver
          </button>

          <button type="button"
            class="secondary-button"
            data-action="reject"
            data-id="${escapeHTML(user.id)}">
            Refuser
          </button>
        `
        : "";

      return `
        <article class="admin-user-card">

          <h4>${escapeHTML(user.full_name || "Sans nom")}</h4>

          <p>${escapeHTML(user.email)}</p>

          <p>Rôle : ${role}</p>

          <p>Statut : <strong>${status}</strong></p>

          <div class="admin-user-actions">
            ${actions}
          </div>

        </article>
      `;

    }).join("");
  }

  // =====================================
  // 9. APPROUVER OU REFUSER
  // =====================================

  usersList.addEventListener("click", async event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const userId = button.dataset.id;
    const action = button.dataset.action;

    const newStatus =
      action === "approve" ? "approved" : "rejected";

    const confirmation = action === "approve"
      ? "Confirmer l'approbation de cet utilisateur ?"
      : "Confirmer le refus de cette inscription ?";

    if (!confirm(confirmation)) return;

    button.disabled = true;
    adminMessage.textContent = "Mise à jour en cours...";

    const { error } = await supabaseClient
      .from("profiles")
      .update({
        approval_status: newStatus
      })
      .eq("id", userId);

    if (error) {
      adminMessage.textContent =
        "Erreur : " + error.message;

      button.disabled = false;
      return;
    }

    adminMessage.textContent =
      action === "approve"
        ? "Utilisateur approuvé avec succès."
        : "Inscription refusée.";

    await loadUsers();
  });

  // =====================================
  // 10. DECONNEXION
  // =====================================

  window.logoutUser = async function() {

    const { error } =
      await supabaseClient.auth.signOut();

    if (error) {
      adminMessage.textContent = error.message;
      return;
    }

    window.location.reload();
  };

  console.log("Application prête");

});
