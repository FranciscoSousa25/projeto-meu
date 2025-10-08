import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

// === LOGIN HANDLER ===
const form = document.getElementById("login-form");
const msg = document.getElementById("msg");

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    msg.textContent = "🔄 Entrando...";

    try {
      // Faz login com Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      msg.textContent = "✅ Login realizado!";

      // Armazena usuário localmente se quiser
      localStorage.setItem("user", JSON.stringify({
        uid: user.uid,
        email: user.email,
        name: user.displayName || "Usuário"
      }));

      // Redireciona para o dashboard
      window.location.href = "dashboard.html";
    } catch (error) {
      msg.textContent = "❌ Erro: " + traduzErroFirebase(error.code);
    }
  });
}

// === Função opcional para mensagens mais amigáveis ===
function traduzErroFirebase(code) {
  const erros = {
    "auth/invalid-email": "E-mail inválido.",
    "auth/user-not-found": "Usuário não encontrado.",
    "auth/wrong-password": "Senha incorreta.",
    "auth/missing-password": "Digite sua senha.",
    "auth/too-many-requests": "Muitas tentativas. Tente novamente mais tarde.",
  };
  return erros[code] || "Erro ao fazer login.";
}
