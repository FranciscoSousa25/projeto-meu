import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { salvarPerfil } from "./services/profileService.js";

const form = document.getElementById("register-form");
const msg = document.getElementById("msg");

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    msg.textContent = "";
    msg.style.color = "inherit";

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const cpf = document.getElementById("cpf").value.trim();
    const password = document.getElementById("password").value;

    if (!name || !email || !phone || !cpf || !password) {
      msg.textContent = "Preencha todos os campos.";
      msg.style.color = "red";
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await salvarPerfil(user.uid, {
        full_name: name,
        email: user.email,
        phone,
        cpf,
        createdAt: new Date(),
      });

      msg.textContent = "Conta criada com sucesso! Redirecionando...";
      msg.style.color = "green";

      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 2000);
    } catch (error) {
      console.error(error);
      msg.textContent = traduzErroFirebase(error.code);
      msg.style.color = "red";
    }
  });
}

function traduzErroFirebase(code) {
  const erros = {
    "auth/email-already-in-use": "E-mail ja esta em uso.",
    "auth/invalid-email": "E-mail invalido.",
    "auth/weak-password": "A senha deve ter pelo menos 6 caracteres.",
  };
  return erros[code] || "Erro ao criar conta.";
}
