// === IMPORTA O FIREBASE DO SEU ARQUIVO ===
import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

import { renderInicio } from "./inicio.js";
import { renderVagas } from "./vagas.js";
import { renderPerfil } from "./perfil.js";

// === ELEMENTOS ===
const menuLinks = document.querySelectorAll(".nav-main a");
const mainContent = document.getElementById("main-content");
const logoutBtn = document.querySelector(".logout");
const userName = document.querySelector(".user-name");
const userEmail = document.querySelector(".user-email");

// === VERIFICA LOGIN ===
onAuthStateChanged(auth, (user) => {
  if (!user) {
    // Se não estiver logado, volta pro login
    window.location.href = "index.html";
  } else {
    // Atualiza informações do usuário na sidebar
    userName.textContent = user.displayName || "Usuário";
    userEmail.textContent = user.email;
    userEmail.href = `mailto:${user.email}`;

    // Renderiza a página inicial
    renderInicio(mainContent, userName.textContent);
  }
});

// === LOGOUT ===
if (logoutBtn) {
  logoutBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    await signOut(auth);
    window.location.href = "index.html";
  });
}

// ==== ROTEADOR ====
const paginas = {
  inicio: () => renderInicio(mainContent, userName.textContent),
  vagas: () => renderVagas(mainContent),
  perfil: () => renderPerfil(mainContent),
};

// ==== CLIQUE NOS LINKS ====
menuLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    menuLinks.forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    const page = link.getAttribute("data-page");
    if (paginas[page]) paginas[page]();
  });
});
