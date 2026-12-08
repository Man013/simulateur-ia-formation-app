
document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.querySelector("#startSimulation");
  const loginButton = document.querySelector("#login");

  if (startButton) {
    startButton.addEventListener("click", () => {
      alert("La simulation sera bientôt disponible. Préparons d'abord votre espace de formation !");
    });
  }

  if (loginButton) {
    loginButton.addEventListener("click", (event) => {
      event.preventDefault();
      alert("L'espace de connexion sera bientôt disponible.");
    });
  }
});
