import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// === Configuração do Firebase ===
// 🔹 substitua pelos dados do seu projeto (disponível no painel → Configurações → SDK da Web)
const firebaseConfig = {
  apiKey: "AIzaSyD9pFbxNEzljnOZ7WDQ11i1noul90WdWH8",
  authDomain: "myfirstproject-9abd2.firebaseapp.com",
  projectId: "myfirstproject-9abd2",
  storageBucket: "myfirstproject-9abd2.firebasestorage.app",
  messagingSenderId: "390430711125",
  appId: "1:390430711125:web:6fecf85bf712f7e7a223dc"
};

// === Inicializa o Firebase ===
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);