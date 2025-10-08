import { auth, db } from "./firebase.js";
import { 
  createUserWithEmailAndPassword, 
  updateProfile 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { 
  doc, 
  setDoc 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const form = document.getElementById("register-form");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.textContent = "";

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const cpf = document.getElementById("cpf").value.trim();
  const password = document.getElementById("password").value;

  // Validação simples
  if (!name || !email || !phone || !cpf || !password) {
    msg.textContent = "⚠️ Preencha todos os campos.";
    msg.style.color = "red";
    return;
  }

  try {
    // Cria usuário no Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Define o displayName (nome do usuário)
    await updateProfile(user, { displayName: name });

    // Salva dados no Firestore
    await setDoc(doc(db, "profiles", user.uid), {
      full_name: name,
      email: user.email,
      phone,
      cpf,
      createdAt: new Date()
    });

    msg.textContent = "✅ Conta criada com sucesso! Redirecionando...";
    msg.style.color = "green";

    // Redireciona pra home
    setTimeout(() => {
      window.location.href = "dashboard.html"; // ou dashboard.html
    }, 2000);

  } catch (err) {
    console.error(err);
    msg.textContent = traduzErroFirebase(err.code);
    msg.style.color = "red";
  }
});

function traduzErroFirebase(code) {
  const erros = {
    "auth/email-already-in-use": "E-mail já está em uso.",
    "auth/invalid-email": "E-mail inválido.",
    "auth/weak-password": "A senha deve ter pelo menos 6 caracteres.",
  };
  return erros[code] || "Erro ao criar conta.";
}
