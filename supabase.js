import { createClient } from "https://esm.sh/@supabase/supabase-js";

const SUPABASE_URL = "https://tlbxhgaufjgidglmmjnw.supabase.co"; // 🔹 substitua
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRsYnhoZ2F1ZmpnaWRnbG1tam53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczNzQyMDcsImV4cCI6MjA3Mjk1MDIwN30.zZPKbeLC3CHqd_9Kn2bq7GvEEDEYq15OoZpwjJoMi7o"; // 🔹 substitua
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// LOGIN HANDLER
const form = document.getElementById("login-form");
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const msg = document.getElementById("msg");

    msg.textContent = "🔄 Entrando...";

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      msg.textContent = "❌ Erro: " + error.message;
    } else {
      msg.textContent = "✅ Login realizado!";
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "dashboard.html";
    }
  });
}
