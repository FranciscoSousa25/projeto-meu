// === IMPORTA O SUPABASE ===
import { supabase } from "./supabase.js";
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
const { data, error } = await supabase.auth.getUser();

if (error || !data.user) {
  // Se não estiver logado, volta pro login
  window.location.href = "index.html";
} else {
  // Atualiza informações do usuário na sidebar
  userName.textContent = data.user.name || "Usuário";
  userEmail.textContent = data.user.email;
  userEmail.href = `mailto:${data.user.email}`;
}

// === LOGOUT ===
logoutBtn.addEventListener("click", async (e) => {
  e.preventDefault();
  await supabase.auth.signOut();
  window.location.href = "index.html";
});


// ==== ROTEADOR ====
const paginas = {
  inicio: () => renderInicio(mainContent, userName.textContent),
  vagas: () => renderVagas(mainContent),
  perfil: () => renderPerfil(mainContent),
};

// ==== CLIQUE NOS LINKS ====
menuLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    menuLinks.forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    const page = link.getAttribute('data-page');
    if (paginas[page]) paginas[page]();
  });
});

// ==== Página inicial ====
renderInicio(mainContent, userName.textContent);
