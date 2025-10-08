// === IMPORTA O SUPABASE ===
import { supabase } from "./supabase.js";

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

function renderInicio() {
  mainContent.innerHTML = `
    <style>
      .home-container {
        font-family: "Poppins", sans-serif;
        padding: 20px;
      }

      .home-title {
        font-size: 44px; /* ✅ Título ajustado */
        color: #000000ff;
    
      }

      .home-subtitle {
        font-size: 20px; /* ✅ Subtítulo ajustado */
        color: #828282;
        margin-bottom: 20px;
      }

      /* === BARRA DE PESQUISA === */
      .search-container {
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
        align-items: center;
      }

      .search-input, .search-filter {
        padding: 16px 10px 16px 34px; /* espaço pro ícone */
        border: 2px solid #ccc;
        border-radius: 6px;
        font-size: 14px;
        background-repeat: no-repeat;
        background-position: 10px center;
        background-size: 16px;
      }

      /* === ÍCONES DE BUSCA E FILTRO === */
      .search-input {
        flex: 1;
        background-image: url('imagens/lupa.png');
      }

      .search-filter {
        background-image: url('imagens/filter.png');
      }

      .header-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 20px 0 10px;
      }

      .section-title {
        font-size: 18px;
        color: #333;
      }

      .section-highlight {
        background-color: #16B960;
        color: white;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 13px;
      }

      /* === CARD DE ESTACIONAMENTO === */
      .card {
        display: flex;
        flex-direction: row;
        background-color: #fff;
        border-radius: 12px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.1);
        overflow: hidden;
        margin-bottom: 20px;
      }

      .card img {
        width: 200px;
        height: auto;
        object-fit: cover;
      }

      .card-content {
        padding: 16px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        width: 100%;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .header h2 {
        margin: 0;
        font-size: 20px;
        color: #333;
      }

      .stars {
        color: #FFD700;
        font-size: 18px;
      }

      .info {
        margin-top: 6px;
        color: #666;
        font-size: 14px;
        line-height: 1.6;
      }

      .info-item {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .info-item img {
        width: 16px;
        height: 16px;
        object-fit: contain;
      }

      .features {
        margin-top: 12px;
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .feature-item {
        border: 1px solid #D9D9D9;
        background-color: #F4F4F4;
        padding: 6px 10px;
        border-radius: 6px;
        font-size: 13px;
        color: #444;
      }

      /* === BOTÃO "RESERVE AGORA" === */
      .price {
        background-color: #16B960;
        color: #fff;
        font-weight: bold;
        text-align: center;
        padding: 10px;
        border-radius: 6px;
        margin-top: 14px;
        font-size: 16px;
        cursor: pointer;
        transition: background-color 0.3s ease, transform 0.2s ease;
      }

      .price:hover {
        background-color: #4fc265;
      }
    </style>

    <div class="home-container">
      <h1 class="home-title">Bem-vindo, <span class="user-highlight">${userName.textContent}</span>!</h1>
      <h2 class="home-subtitle">Encontre o estacionamento perfeito pra você</h2>
      
      <div class="search-container">
        <input type="text" class="search-input" placeholder="Buscar por nome ou cidade">
        <select class="search-filter">
          <option value="">Filtro</option>
          <option value="proximidade">Mais próximos</option>
          <option value="disponibilidade">Mais vagas</option>
          <option value="avaliacao">Melhor avaliados</option>
        </select>
      </div>

      <div class="header-row">
        <h3 class="section-title">Estacionamentos disponíveis</h3>
        <span class="section-highlight">Destaques</span>
      </div>

      <div id="vaga-lista" class="vaga-lista"></div>
    </div>
  `;

  // === Inserindo os cards dinamicamente ===
  const vagas = [
    {
      nome: "Estacionamento Liberdade",
      endereco: "Rua da Glória, 350",
      horario: "7h às 20h",
      estrelas: 5,
      preco: "R$ 8,00 / hora",
      reserva: "Reserve Agora!",
      img: "imagens/park.jpg",
      features: ["Câmeras 24h", "Coberto", "Seguro"]
    },
    {
      nome: "Park São Bento",
      endereco: "Rua são Bento, 500",
      horario: "6h às 22h",
      estrelas: 5,
      preco: "R$ 10,00 / hora",
      reserva: "Reserve Agora!",
      img: "imagens/park_sao_bento.jpg",
      features: ["Câmeras 24h", "Coberto", "Seguro"]
    },
    {
      nome: "Park Vila Mariana",
      endereco: "Av. Domingos de Morais, 1500",
      horario: "24 horas",
      estrelas: 5,
      preco: "R$ 11,00 / hora",
      reserva: "Reserve Agora!",
      img: "imagens/park_vila_mariana.jpg",
      features: ["Câmeras 24h", "Coberto", "Seguro"]
    },
    {
      nome: "Estacionamento Centro",
      endereco: "Av. Paulista, 1000",
      horario: "24 horas",
      estrelas: 5,
      preco: "R$ 12,00 / hora",
      reserva: "Reserve Agora!",
      img: "imagens/estacionamentoCentro.webp",
      features: ["Câmeras 24h", "Coberto", "Seguro"]
    },
    {
      nome: "Shopping Paulista Park",
      endereco: "Rua Augusta, 2000",
      horario: "6h às 20h",
      estrelas: 5,
      preco: "R$ 15,00 / hora",
      reserva: "Reserve Agora!",
      img: "imagens/paulista_park.jpg",
      features: ["Câmeras 24h", "Coberto", "Seguro"]
    },
  ];

  const lista = document.getElementById("vaga-lista");
  vagas.forEach(v => {
    const card = document.createElement("div");
    card.classList.add("card");

    const estrelas = "⭐".repeat(v.estrelas);
    const featuresHTML = v.features
      .map(f => `<span class="feature-item">${f}</span>`)
      .join("");

    card.innerHTML = `
      <img src="${v.img}" alt="${v.nome}">
      <div class="card-content">
        <div>
          <div class="header">
            <h2>${v.nome}</h2>
            <div class="stars">${estrelas}</div>
          </div>
          <div class="info">
            <div class="info-item">
              <img src="imagens/maps.png" alt="Ícone endereço" />
              <span>${v.endereco}</span>
            </div>
            <div class="info-item">
              <img src="imagens/clock.png" alt="Ícone horário" />
              <span>${v.horario}</span>
            </div>
            <div class="info-item">
              <img src="imagens/dollar.png" alt="Ícone preço" />
              <span>${v.preco}</span>
            </div>
          </div>
          <div class="features">
            ${featuresHTML}
          </div>
        </div>
        <div class="price">${v.reserva}</div>
      </div>
    `;

    lista.appendChild(card);
  });
}

function renderVagas() {
  mainContent.innerHTML = `
    <h2>🅿️ Minhas Vagas</h2>
    <p>Essas são suas reservas recentes:</p>
    <ul>
      <li>Estacionamento Central — 10/10/2025, 14h</li>
      <li>Park Fácil — 08/10/2025, 09h</li>
    </ul>
  `;
}

function renderPerfil() {
  mainContent.innerHTML = `
    <h2>👤 Perfil do Usuário</h2>
    <p><strong>Nome:</strong> José Silva</p>
    <p><strong>Email:</strong> josesilva@exemplo.com</p>
    <button class="btn-reservar">Editar Perfil</button>
  `;
}

// ==== ROTEADOR ====
const paginas = {
  inicio: renderInicio,
  vagas: renderVagas,
  perfil: renderPerfil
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
renderInicio();
