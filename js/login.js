import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

const form = document.getElementById("login-form");
const msg = document.getElementById("msg");

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    msg.textContent = "Entrando...";
    msg.style.color = "inherit";

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      msg.textContent = "Login realizado!";
      msg.style.color = "green";

      localStorage.setItem(
        "user",
        JSON.stringify({
          uid: user.uid,
          email: user.email,
          name: user.displayName || "Usuario",
        }),
      );

      window.location.href = "dashboard.html";
    } catch (error) {
      msg.textContent = "Erro: " + traduzErroFirebase(error.code);
      msg.style.color = "red";
    }
  });
}

function traduzErroFirebase(code) {
  const erros = {
    "auth/invalid-email": "E-mail invalido.",
    "auth/user-not-found": "Usuario nao encontrado.",
    "auth/wrong-password": "Senha incorreta.",
    "auth/missing-password": "Digite sua senha.",
    "auth/too-many-requests": "Muitas tentativas. Tente novamente mais tarde.",
  };
  return erros[code] || "Erro ao fazer login.";
}
