const menuLinks = document.querySelectorAll('.nav-main a');
const mainContent = document.getElementById('main-content');

// ==== FUNÇÕES DE CADA PÁGINA ====
function renderInicio() {
  mainContent.innerHTML = `
    <h2>🏠 Início</h2>
    <p>Vagas disponíveis na sua região:</p>
    <div id="vaga-lista"></div>
  `;

  const vagas = [
    { nome: "Estacionamento Central", vagas: 5, distancia: "200m" },
    { nome: "Park Fácil", vagas: 2, distancia: "350m" },
    { nome: "Garagem 24h", vagas: 8, distancia: "500m" }
  ];

  const lista = document.getElementById("vaga-lista");
  vagas.forEach(v => {
    const item = document.createElement("div");
    item.classList.add("vaga-item");
    item.innerHTML = `
      <div>
        <h4>${v.nome}</h4>
        <p>${v.vagas} vagas disponíveis — ${v.distancia}</p>
      </div>
      <button class="btn-reservar">Reservar</button>
    `;
    lista.appendChild(item);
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
