document.addEventListener("DOMContentLoaded", () => {
  const loader = document.getElementById("loading");
  const mainContent = document.getElementById("main-content");

  // Simula carregamento de 2 segundos
  setTimeout(() => {
    loader.classList.add("hidden");
    mainContent.style.display = "block";
  }, 800);
});

// Esconde o conteúdo até carregar
document.getElementById("main-content").style.display = "none";
