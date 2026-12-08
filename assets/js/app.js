
// ==========================================
// SIMULATEUR IA DE FORMATION
// Connexion Supabase
// ==========================================

const SUPABASE_URL = "https://jyxahcukubzsbqerhxrn.supabase.co";

const SUPABASE_KEY = "sb_publishable_-HmOUZQ1JWOmYaCK7T1iCA_O-jFa2f7";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Vérifier le chargement
console.log("Connexion Supabase initialisée");

// ==========================================
// CONNEXION UTILISATEUR
// ==========================================

async function loginUser(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    alert("Erreur de connexion : " + error.message);
    return;
  }

  await checkUserApproval(data.user);
}

// ==========================================
// VÉRIFICATION DES AUTORISATIONS
// ==========================================

async function checkUserApproval(user) {
  const { data: profile, error } = await supabaseClient
    .from("profiles")
    .select("role, approval_status")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    alert("Impossible de vérifier votre compte.");
    await supabaseClient.auth.signOut();
    return;
  }

  if (profile.approval_status !== "approved") {
    alert("Votre inscription est en attente de validation.");
    await supabaseClient.auth.signOut();
    return;
  }

  if (profile.role === "admin") {
    window.location.href = "#dashboard";
  } else {
    window.location.href = "#dashboard";
  }
}

// ==========================================
// DÉCONNEXION
// ==========================================

async function logoutUser() {
  await supabaseClient.auth.signOut();
  window.location.href = "#login";
}

// ==========================================
// BOUTONS DE CONNEXION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.querySelector(
    '.primary-button[href="#login"]'
  );

  const loginButton = document.querySelector(
    'a[href="#login"]:not(.primary-button)'
  );

  function showLoginMessage(event) {
    event.preventDefault();
    alert("Le formulaire de connexion sera ajouté prochainement.");
  }

  if (startButton) {
    startButton.addEventListener("click", showLoginMessage);
  }

  if (loginButton) {
    loginButton.addEventListener("click", showLoginMessage);
  }
});
