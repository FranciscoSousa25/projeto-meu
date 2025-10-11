import { getCurrentUser } from "./services/authService.js";
import { buscarReservasPorUsuario } from "./services/reservaService.js";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatHoras = (valor) => {
  if (valor === null || valor === undefined || Number.isNaN(valor)) {
    return "-";
  }

  const horasInteiras = Math.floor(valor);
  const minutos = Math.round((valor - horasInteiras) * 60);

  if (!minutos) {
    return `${horasInteiras}h`;
  }

  return `${horasInteiras}h ${minutos}min`;
};

const formatIntervalo = (entrada, saida) => {
  if (!entrada || !saida) return "-";
  const dataInicio = dateFormatter.format(entrada);
  const horaInicio = timeFormatter.format(entrada).replace(":", "h");
  const horaFim = timeFormatter.format(saida).replace(":", "h");
  return `${dataInicio} ${horaInicio} - ${horaFim}`;
};

const criaCardReserva = (reserva, ativa) => {
  const card = document.createElement("article");
  card.className = `reserva-card ${ativa ? "ativa" : "inativa"}`;

  const borda = document.createElement("div");
  borda.className = "borda-lateral";
  card.appendChild(borda);

  const header = document.createElement("header");
  header.className = "header";

  const conteudo = document.createElement("div");
  conteudo.className = "conteudo";

  const titulo = document.createElement("h3");
  titulo.textContent = reserva.estacionamento?.nome || "Estacionamento";

  const info = document.createElement("div");
  info.className = "info";

  const placaSpan = document.createElement("span");
  placaSpan.textContent = `Placa: ${reserva.placa || "-"}`;

  const horarioSpan = document.createElement("span");
  horarioSpan.textContent = `Horario: ${formatIntervalo(reserva.entrada, reserva.saida)}`;

  info.appendChild(placaSpan);
  info.appendChild(horarioSpan);

  conteudo.appendChild(titulo);
  conteudo.appendChild(info);

  const status = document.createElement("div");
  status.className = "status";

  const badge = document.createElement("span");
  badge.className = `badge ${ativa ? "ativa" : "inativa"}`;
  badge.textContent = ativa ? "Ativa" : "Finalizada";

  const seta = document.createElement("span");
  seta.className = "icon-seta";
  seta.innerHTML = "&#9660;";

  status.appendChild(badge);
  status.appendChild(seta);

  header.appendChild(conteudo);
  header.appendChild(status);
  card.appendChild(header);

  const detalhes = document.createElement("div");
  detalhes.className = "detalhes-reserva";

  const secaoEndereco = document.createElement("div");
  secaoEndereco.className = "secao endereco";
  secaoEndereco.innerHTML = `<strong>Endereco:</strong> ${reserva.estacionamento?.endereco || "-"}`;

  const secaoCodigo = document.createElement("div");
  secaoCodigo.className = "secao codigo-reserva";
  const codigo = reserva.id || "-";
  secaoCodigo.innerHTML = `<div><strong>Codigo da reserva:</strong> <span>${codigo}</span></div><span>#</span>`;

  const secaoPagamento = document.createElement("div");
  secaoPagamento.className = "secao pagamento";
  const valorHora =
    reserva.estacionamento?.valorHora !== null &&
    reserva.estacionamento?.valorHora !== undefined
      ? currencyFormatter.format(reserva.estacionamento.valorHora)
      : "-";
  const valorTotal =
    reserva.valorTotal !== null && reserva.valorTotal !== undefined
      ? currencyFormatter.format(reserva.valorTotal)
      : "-";

  secaoPagamento.innerHTML = `
    <div>Total de horas: <strong>${formatHoras(reserva.totalHoras)}</strong></div>
    <div>Valor/hora: <strong>${valorHora}</strong></div>
    <div class="valor-total">Valor total: ${valorTotal}</div>
  `;

  const footer = document.createElement("div");
  footer.className = "secao footer";
  footer.style.textAlign = "right";
  const botao = document.createElement("button");
  botao.className = "botao-comprovante";
  botao.type = "button";
  botao.textContent = "Baixar comprovante";
  botao.addEventListener("click", () => {
    alert("Funcao de comprovante ainda nao disponivel.");
  });

  footer.appendChild(botao);

  detalhes.appendChild(secaoEndereco);
  detalhes.appendChild(secaoCodigo);
  detalhes.appendChild(secaoPagamento);
  detalhes.appendChild(footer);

  card.appendChild(detalhes);

  header.addEventListener("click", () => {
    card.classList.toggle("expandido");
  });

  return card;
};

export function renderVagas(mainContent) {
  mainContent.innerHTML = `
    

    <section class="reservas">
      <h2>Minhas Reservas</h2>
      <div class="reservas-loading">Carregando reservas...</div>
      <div class="lista-reservas ativas"></div>
      <p class="empty-message empty-ativas">Voce ainda nao possui reservas futuras.</p>
    </section>

    <section class="historico">
      <h2>Historico</h2>
      <div class="lista-reservas historico"></div>
      <p class="empty-message empty-historico">Nenhuma reserva anterior encontrada.</p>
    </section>
  `;

  const loadingEl = mainContent.querySelector(".reservas-loading");
  const erroEl = document.createElement("div");
  erroEl.className = "reservas-erro";
  loadingEl.insertAdjacentElement("afterend", erroEl);
  erroEl.style.display = "none";

  const listaAtivas = mainContent.querySelector(".lista-reservas.ativas");
  const listaHistorico = mainContent.querySelector(".lista-reservas.historico");
  const emptyAtivas = mainContent.querySelector(".empty-ativas");
  const emptyHistorico = mainContent.querySelector(".empty-historico");

  const usuarioAtual = getCurrentUser();

  if (!usuarioAtual) {
    loadingEl.textContent = "Faca login para visualizar suas reservas.";
    return;
  }

  const carregarReservas = async () => {
    try {
      const reservas = await buscarReservasPorUsuario(usuarioAtual.uid);
      const agora = new Date();
      const ativas = [];
      const historico = [];

      reservas.forEach((reserva) => {
        if (reserva.saida && reserva.saida > agora) {
          ativas.push(reserva);
        } else {
          historico.push(reserva);
        }
      });

      loadingEl.style.display = "none";
      erroEl.style.display = "none";

      ativas.sort((a, b) => {
        const aTime = a.entrada?.getTime?.() ?? 0;
        const bTime = b.entrada?.getTime?.() ?? 0;
        return bTime - aTime;
      });

      historico.sort((a, b) => {
        const aTime = a.saida?.getTime?.() ?? 0;
        const bTime = b.saida?.getTime?.() ?? 0;
        return bTime - aTime;
      });

      if (!ativas.length) {
        emptyAtivas.style.display = "block";
      } else {
        emptyAtivas.style.display = "none";
        ativas.forEach((reserva) => {
          listaAtivas.appendChild(criaCardReserva(reserva, true));
        });
      }

      if (!historico.length) {
        emptyHistorico.style.display = "block";
      } else {
        emptyHistorico.style.display = "none";
        historico.forEach((reserva) => {
          listaHistorico.appendChild(criaCardReserva(reserva, false));
        });
      }
    } catch (error) {
      console.error("Erro ao buscar reservas:", error);
      loadingEl.style.display = "none";
      erroEl.textContent =
        "Nao foi possivel carregar suas reservas. Tente novamente mais tarde.";
      erroEl.style.display = "block";
    }
  };

  carregarReservas();
}
