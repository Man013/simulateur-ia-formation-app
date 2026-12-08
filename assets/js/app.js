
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

  console.log("Connexion Supabase initialisée");

  // =====================================
  // 2. ELEMENTS HTML
  // =====================================

  const authSection = document.getElementById("auth-section");
  const hero = document.querySelector(".hero");

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  const showRegister = document.getElementById("showRegister");
  const showLogin = document.getElementById("showLogin");

  const authTitle = document.getElementById("auth-title");
  const authDescription = document.getElementById("auth-description");
  const authMessage = document.getElementById("authMessage");

  // =====================================
  // 3. AFFICHAGE DES FORMULAIRES
  // =====================================

  function openAuth() {
    authSection.hidden = false;
    hero.hidden = true;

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

  document.querySelectorAll('a[href="#login"]').forEach(button => {
    button.addEventListener("click", event => {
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
  // 4. INSCRIPTION UTILISATEUR
  // =====================================

  registerForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    authMessage.textContent = "Création de votre compte...";

    const { data, error } = await supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          full_name: name
        },
        emailRedirectTo: window.location.origin
      }
    });

    if (error) {
      authMessage.textContent =
        "Erreur : " + error.message;
      return;
    }

    if (data.user) {
      authMessage.textContent =
        "Inscription réussie ! Votre compte est en attente d'approbation par l'administrateur.";
      
      registerForm.reset();
    }
  });

  // =====================================
  // 5. CONNEXION UTILISATEUR
  // =====================================

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    authMessage.textContent = "Connexion en cours...";

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
      });

    if (error) {
      authMessage.textContent =
        "Erreur de connexion : " + error.message;
      return;
    }

    await checkApproval(data.user);
  });

  // =====================================
  // 6. VERIFICATION APPROBATION
  // =====================================

  async function checkApproval(user) {

    const { data: profile, error } = await supabaseClient
      .from("profiles")
      .select("role, approval_status")
      .eq("id", user.id)
      .single();

    if (error || !profile) {
      authMessage.textContent =
        "Impossible de vérifier votre profil.";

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
      authMessage.textContent =
        "Bienvenue Administrateur ! Votre compte est approuvé.";
    } else {
      authMessage.textContent =
        "Bienvenue ! Votre compte est approuvé.";
    }

    console.log("Utilisateur approuvé :", profile.role);
  }

  // =====================================
  // 7. DECONNEXION
  // =====================================

  window.logoutUser = async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
      authMessage.textContent = error.message;
      return;
    }

    window.location.reload();
  };

});
