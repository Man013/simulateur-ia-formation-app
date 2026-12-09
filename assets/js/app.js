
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
// NOUVEAUX OUTILS ADMINISTRATEUR
// =====================================

const notificationCount =
  document.getElementById("notificationCount");

const notificationList =
  document.getElementById("notificationList");

const adminNotifications =
  document.getElementById("adminNotifications");

const toggleNotifications =
  document.getElementById("toggleNotifications");

const closeNotifications =
  document.getElementById("closeNotifications");

const refreshUsers =
  document.getElementById("refreshUsers");

const userSearch =
  document.getElementById("userSearch");

const userStatusFilter =
  document.getElementById("userStatusFilter");

// Liste des utilisateurs chargés depuis Supabase
let allUsers = [];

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
      emailRedirectTo:
        "https://man013.github.io/simulateur-ia-formation-app/"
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

  // Conserver les utilisateurs en mémoire
  allUsers = users || [];

  const total = allUsers.length;

  const pending = allUsers.filter(
    user => user.approval_status === "pending"
  );

  const approved = allUsers.filter(
    user => user.approval_status === "approved"
  );

  // Actualiser les statistiques
  document.getElementById("totalUsers").textContent = total;
  document.getElementById("pendingUsers").textContent = pending.length;
  document.getElementById("approvedUsers").textContent = approved.length;

  // Actualiser le compteur de notifications
  notificationCount.textContent = pending.length;

  // Afficher les demandes d'adhésion en attente
  if (pending.length === 0) {
    notificationList.innerHTML =
      "<p>Aucune nouvelle demande d'adhésion.</p>";
  } else {
    notificationList.innerHTML = pending.map(user => `
      <div class="notification-item">
        <strong>Nouvelle demande d'adhésion</strong>
        <p>${escapeHTML(user.full_name || "Nouvel utilisateur")}</p>
        <small>${escapeHTML(user.email || "")}</small>
      </div>
    `).join("");
  }

  // Afficher la liste filtrée
  renderUsers();
}


// =====================================
// AFFICHAGE ET FILTRAGE DES UTILISATEURS
// =====================================

function renderUsers() {

  const search = userSearch.value.trim().toLowerCase();
  const filter = userStatusFilter.value;

  const filteredUsers = allUsers.filter(user => {

    const name = (user.full_name || "").toLowerCase();
    const email = (user.email || "").toLowerCase();

    const matchesSearch =
      name.includes(search) || email.includes(search);

    const matchesStatus =
      filter === "all" || user.approval_status === filter;

    return matchesSearch && matchesStatus;
  });

  if (filteredUsers.length === 0) {
    usersList.innerHTML =
      "<p>Aucun utilisateur ne correspond à votre recherche.</p>";
    return;
  }

  usersList.innerHTML = filteredUsers.map(user => {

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

        <p>${escapeHTML(user.email || "")}</p>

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
// COMMANDES DU TABLEAU ADMINISTRATEUR
// =====================================

// Recherche instantanée
userSearch.addEventListener("input", renderUsers);

// Filtrage par statut
userStatusFilter.addEventListener("change", renderUsers);

// Actualisation depuis Supabase
refreshUsers.addEventListener("click", loadUsers);

// Ouvrir les notifications
toggleNotifications.addEventListener("click", () => {
  adminNotifications.hidden = !adminNotifications.hidden;
});

// Fermer les notifications
closeNotifications.addEventListener("click", () => {
  adminNotifications.hidden = true;
});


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


  // =====================================
  // 11. PERSONNALITES DE RAKOTO
  // =====================================

  const clientLevel = document.getElementById("clientLevel");
  const startSimulation = document.getElementById("startSimulation");
  const simulationWorkspace = document.getElementById("simulation-workspace");
  const simulationForm = document.getElementById("simulationForm");
  const simulationMessage = document.getElementById("simulationMessage");
  const chatMessages = document.getElementById("chatMessages");
  const clientName = document.getElementById("clientName");
  const clientDifficulty = document.getElementById("clientDifficulty");
  const evaluationWorkspace = document.getElementById("evaluationWorkspace");

  const endSimulation =
  document.getElementById("endSimulation");

const globalScore =
  document.getElementById("globalScore");

const scoreMessage =
  document.getElementById("scoreMessage");

const responseElement =
  document.getElementById("responseScore");

  let currentClient = null;
  let responseIndex = 0;

  const clientProfiles = {

    facile: {
      label: "Facile — Débutant",
      opening: "Bonjour ! J'ai une petite difficulté avec mon compte. Pourriez-vous m'aider, s'il vous plaît ?",
      responses: [
        "Merci pour votre aide. Vous êtes très aimable.",
        "D'accord, je comprends mieux maintenant.",
        "Votre explication est claire. Merci beaucoup !",
        "Je suis satisfait de votre réponse."
      ],
      solution: "Votre proposition me convient. Merci de prendre le temps de m'aider.",
      delay: "Je comprends. Je peux patienter si vous m'expliquez le délai."
    },

    intermediaire: {
      label: "Intermédiaire",
      opening: "Bonjour. Je vous contacte parce que mon problème n'est toujours pas résolu. J'aimerais comprendre ce qui se passe.",
      responses: [
        "Je comprends, mais j'aimerais obtenir une solution concrète.",
        "Pourquoi dois-je attendre encore ? Pouvez-vous m'expliquer ?",
        "Votre réponse est intéressante, mais comment allez-vous résoudre mon problème ?",
        "Je voudrais avoir davantage de précisions avant d'accepter."
      ],
      solution: "Votre proposition semble intéressante, mais pouvez-vous me préciser comment elle va fonctionner ?",
      delay: "Encore un délai ? J'aimerais comprendre pourquoi cela prend autant de temps."
    },

    difficile: {
      label: "Difficile — Avancé",
      opening: "Bonjour ! Je suis vraiment mécontent. Cela fait plusieurs jours que j'attends une réponse concernant mon problème !",
      responses: [
        "Ce n'est pas acceptable ! J'attends une solution rapidement.",
        "Vous ne répondez pas vraiment à ma question. Je commence à perdre patience !",
        "Je suis très déçu de votre service. Pourquoi devrais-je vous faire confiance ?",
        "Je ne veux plus de promesses. Je veux une solution concrète !"
      ],
      solution: "C'est bien beau de proposer une solution, mais comment pouvez-vous me garantir qu'elle sera appliquée ?",
      delay: "Vous me demandez encore d'attendre ? Cela devient vraiment inacceptable !"
    },

    "tres-exigeant": {
      label: "Très exigeant — Expert",
      opening: "Bonjour. Je vais être direct : votre service n'est pas à la hauteur de mes attentes. Je souhaite une explication précise et une solution immédiate.",
      responses: [
        "Votre réponse manque de précision. Je veux des faits et des engagements concrets.",
        "Je ne suis pas convaincu. Quelles garanties pouvez-vous réellement me donner ?",
        "Je vous demande de prendre la responsabilité de ce dossier.",
        "Je ne souhaite pas entendre de nouvelles promesses sans échéance précise.",
        "Expliquez-moi exactement ce que vous allez faire et dans quel délai."
      ],
      solution: "Je veux connaître les étapes exactes, les délais et la personne responsable du suivi.",
      delay: "Ce délai est-il réellement justifié ? Je souhaite une explication professionnelle."
    }

  };

  // =====================================
  // 12. AFFICHAGE DES MESSAGES
  // =====================================

  function addChatMessage(message, sender) {
    const bubble = document.createElement("div");

    bubble.className = sender === "client"
      ? "chat-message client-message"
      : "chat-message user-message";

    bubble.textContent = message;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // =====================================
  // 13. DEMARRER UNE SIMULATION
  // =====================================

  startSimulation.addEventListener("click", () => {

    const selectedLevel = clientLevel.value;

    currentClient = clientProfiles[selectedLevel];

    if (!currentClient) return;

    responseIndex = 0;

    document.querySelector(".user-welcome-card").hidden = true;
    evaluationWorkspace.hidden = true;
    simulationWorkspace.hidden = false;

    clientName.textContent = "Rakoto — Client virtuel";
    clientDifficulty.textContent = "Niveau : " + currentClient.label;

    chatMessages.innerHTML = "";

    addChatMessage(currentClient.opening, "client");

    simulationMessage.value = "";

    simulationWorkspace.scrollIntoView({
      behavior: "smooth"
    });

  });

  // =====================================
  // 14. REPONSES DE RAKOTO
  // =====================================

  simulationForm.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!currentClient) return;

    const message = simulationMessage.value.trim();

    if (!message) return;

    addChatMessage(message, "user");

    const normalizedMessage = message.toLowerCase();

    let response;

    if (
      normalizedMessage.includes("solution") ||
      normalizedMessage.includes("résoudre") ||
      normalizedMessage.includes("resoudre")
    ) {
      response = currentClient.solution;
    }

    else if (
      normalizedMessage.includes("délai") ||
      normalizedMessage.includes("attendre") ||
      normalizedMessage.includes("attente")
    ) {
      response = currentClient.delay;
    }

    else {
      const responses = currentClient.responses;

      response = responses[
        responseIndex % responses.length
      ];

      responseIndex++;
    }

    addChatMessage(response, "client");

    simulationMessage.value = "";
    simulationMessage.focus();

  });


// =====================================
// 15. TERMINER ET EVALUER LA SIMULATION
// =====================================

endSimulation.addEventListener("click", () => {

  console.log("TEST : clic sur Terminer détecté");

  if (!currentClient) {
    alert("Aucune simulation en cours.");
    return;
  }

  // Récupérer les réponses du participant
  const userMessages = Array.from(
    chatMessages.querySelectorAll(".user-message")
  ).map(message => message.textContent.toLowerCase());

  if (userMessages.length === 0) {
    alert("Veuillez répondre au client avant de terminer la simulation.");
    return;
  }

  // Regrouper toutes les réponses
  const conversation = userMessages.join(" ");

  // Normaliser le texte pour faciliter l'analyse
  const text = conversation.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // Détecter les marques d'empathie
  const empathyWords = [
    "comprends", "desole", "navre", "je vous ecoute",
    "votre probleme", "votre situation", "je comprends"
  ];

  // Détecter les signes d'écoute et de compréhension
  const listeningWords = [
    "expliquez", "precisez", "si je comprends",
    "votre demande", "votre probleme", "pouvez-vous",
    "je vais verifier"
  ];

  const solutionWords = [
    "solution", "resoudre", "proposer", "traiter",
    "verifier", "action", "delai", "suivi"
  ];

  function calculateCriterion(words) {
    const matches = words.filter(word =>
      text.includes(
        word.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      )
    );

    return Math.min(100, matches.length * 25);
  }

  const empathyScore = calculateCriterion(empathyWords);
  const listeningScore = calculateCriterion(listeningWords);
  const solutionScore = calculateCriterion(solutionWords);

  // Calcul de la note globale
  const global = Math.round(
    (empathyScore + listeningScore + solutionScore) / 3
  );

  // Afficher les résultats
  globalScore.textContent = global + "/100";

  const empathyElement =
    document.getElementById("empathyScore");

  const listeningElement =
    document.getElementById("listeningScore");

  if (empathyElement) {
    empathyElement.textContent = empathyScore + "/100";
  }

  if (listeningElement) {
    listeningElement.textContent = listeningScore + "/100";
  }

  if (responseElement) {
  responseElement.textContent = solutionScore + "/100";
  }

 
  // =====================================
  // FEEDBACK PEDAGOGIQUE PERSONNALISE
  // =====================================

console.log("TEST : le feedback pédagogique démarre");
  
  const strengths = [];
  const improvements = [];

  if (empathyScore >= 50) {
    strengths.push("Vous avez montré de l'empathie envers le client.");
  } else {
    improvements.push("Reconnaissez davantage les émotions et le mécontentement du client.");
  }

  if (listeningScore >= 50) {
    strengths.push("Vous avez pris en compte les préoccupations du client.");
  } else {
    improvements.push("Posez davantage de questions pour mieux comprendre le problème.");
  }

  if (solutionScore >= 50) {
    strengths.push("Vous avez proposé des pistes de résolution.");
  } else {
    improvements.push("Proposez une solution concrète, avec des étapes et un délai de suivi.");
  }

  // Afficher les points forts
  document.getElementById("strengthsList").innerHTML =
    strengths.length
      ? "<ul>" + strengths.map(item => `<li>${item}</li>`).join("") + "</ul>"
      : "<p>Continuez vos efforts pour développer vos compétences.</p>";

  // Afficher les axes d'amélioration
  document.getElementById("improvementsList").innerHTML =
    improvements.length
      ? "<ul>" + improvements.map(item => `<li>${item}</li>`).join("") + "</ul>"
      : "<p>Très bon travail ! Continuez à maintenir ce niveau.</p>";

  // Conseil du formateur selon le critère le plus faible
  const trainerAdvice = document.getElementById("trainerAdvice");

  if (empathyScore <= listeningScore && empathyScore <= solutionScore) {
    trainerAdvice.textContent =
      "Avant de chercher une solution, prenez le temps de reconnaître les émotions du client. Une écoute empathique aide à rétablir la confiance.";
  } else if (listeningScore <= solutionScore) {
    trainerAdvice.textContent =
      "Reformulez la demande du client et posez des questions précises avant de proposer une réponse. Cela permet d'éviter les malentendus.";
  } else {
    trainerAdvice.textContent =
      "Transformez vos explications en engagements concrets : indiquez les actions prévues, les délais et les modalités de suivi.";
  }

  // Barre de progression du score global
  const scoreProgressBar =
    document.getElementById("scoreProgressBar");

  if (scoreProgressBar) {
    scoreProgressBar.style.width = global + "%";
  }

  // Bilan complémentaire
  document.getElementById("feedbackMessage").textContent =
    "Votre résultat est de " + global +
    "/100. Continuez à vous entraîner pour améliorer votre maîtrise de la relation client.";


  // Basculer vers les résultats
  simulationWorkspace.hidden = true;
  evaluationWorkspace.hidden = false;

  evaluationWorkspace.scrollIntoView({
    behavior: "smooth"
  });

});

  
  console.log("Application prête");

});


