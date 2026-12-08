
document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.querySelector(
    '.primary-button[href="#login"]'
  );

  const loginButton = document.querySelector(
    'a[href="#login"]:not(.primary-button)'
  );

  function showLoginMessage(event) {
    event.preventDefault();
    alert("L'espace de connexion sera bientôt disponible.");
  }

  if (startButton) {
    startButton.addEventListener("click", showLoginMessage);
  }

  if (loginButton) {
    loginButton.addEventListener("click", showLoginMessage);
  }
});
