import {
  getCurrentUser,
  logout,
  observeAuthState,
} from "./services/authService.js";
import { renderInicio } from "./inicio.js";
import { renderVagas } from "./vagas.js";
import { renderPerfil } from "./perfil.js";

const menuLinks = document.querySelectorAll(".nav-main a");
const mainContent = document.getElementById("main-content");
const logoutBtn = document.querySelector(".logout");
const userName = document.querySelector(".user-name");
const userEmail = document.querySelector(".user-email");

observeAuthState((user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  userName.textContent = user.displayName || "Usuario";
  userEmail.textContent = user.email || "";
  userEmail.href = user.email ? `mailto:${user.email}` : "#";

  renderInicio(mainContent, userName.textContent);
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", async (event) => {
    event.preventDefault();
    await logout();
    window.location.href = "index.html";
  });
}

const paginas = {
  inicio: () => renderInicio(mainContent, userName.textContent),
  vagas: () => renderVagas(mainContent),
  perfil: () => renderPerfil(mainContent, getCurrentUser()),
};

menuLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    menuLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    const page = link.getAttribute("data-page");
    if (paginas[page]) {
      paginas[page]();
    }
  });
});
