import { getCurrentUser } from "./services/authService.js";
import { salvarReserva } from "./services/reservaService.js";
import { estacionamentos } from "./data/estacionamentos.js";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
});

const extrairValorPorHora = (precoTexto) => {
  if (!precoTexto) {
    return null;
  }

  const match = precoTexto.match(/([\d]+(?:[.,]\d+)?)/);
  if (!match) {
    return null;
  }

  const normalizado = match[1].replace(/\./g, "").replace(",", ".");
  const valor = Number.parseFloat(normalizado);
  return Number.isFinite(valor) ? valor : null;
};

export function renderInicio(mainContent, nomeUsuario) {
  mainContent.innerHTML = `
    <div class="home-container">
      <h1 class="home-title">Bem-vindo, <span class="user-highlight">${nomeUsuario}</span>!</h1>
      <h2 class="home-subtitle">Encontre o estacionamento perfeito para voce</h2>

      <div class="search-container">
        <input type="text" class="search-input" placeholder="Buscar por nome ou cidade">
        <select class="search-filter">
          <option value="">Filtro</option>
          <option value="proximidade">Mais proximos</option>
          <option value="disponibilidade">Mais vagas</option>
          <option value="avaliacao">Melhor avaliados</option>
        </select>
      </div>

      <div class="header-row">
        <h3 class="section-title">Estacionamentos disponiveis</h3>
        <span class="section-highlight">Destaques</span>
      </div>

      <div id="vaga-lista" class="vaga-lista"></div>
    </div>

    <div id="overlay" class="overlay">
      <div class="reserva-card">
        <img src="" alt="Imagem estacionamento" class="header-img" id="modalImg">
        <img src="imagens/back.png" alt="Fechar modal" class="close-btn" id="closeModal">
        <div class="modal-content" id="modalContent"></div>
      </div>
    </div>
  `;

  const lista = document.getElementById("vaga-lista");
  const overlay = document.getElementById("overlay");
  const modalImg = document.getElementById("modalImg");
  const modalContent = document.getElementById("modalContent");
  const closeModal = document.getElementById("closeModal");

  const fecharModal = () => {
    overlay.classList.remove("active");
    modalContent.innerHTML = "";
  };

  closeModal.addEventListener("click", fecharModal);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      fecharModal();
    }
  });

  estacionamentos.forEach((vaga) => {
    const card = document.createElement("div");
    card.classList.add("card");

    const estrelas = "&#9733;".repeat(Number(vaga.estrelas) || 0);
    const featuresHTML = (vaga.features || [])
      .map((feature) => `<span class="feature-item">${feature}</span>`)
      .join("");

    card.innerHTML = `
      <img src="${vaga.img}" alt="${vaga.nome}">
      <div class="card-content">
        <div>
          <div class="header">
            <h2>${vaga.nome}</h2>
            <div class="stars">${estrelas}</div>
          </div>
          <div class="info">
            <div class="info-item"><img src="imagens/maps.png" alt="Icone endereco"><span>${vaga.endereco}</span></div>
            <div class="info-item"><img src="imagens/clock.png" alt="Icone horario"><span>${vaga.horario}</span></div>
            <div class="info-item"><img src="imagens/dollar.png" alt="Icone preco"><span>${vaga.preco}</span></div>
          </div>
          <div class="features">${featuresHTML}</div>
        </div>
        <div class="price">${vaga.reserva}</div>
      </div>
    `;

    card.querySelector(".price")?.addEventListener("click", () => abrirModal(vaga));
    lista.appendChild(card);
  });

  const abrirModal = (vaga) => {
    overlay.classList.add("active");
    modalImg.src = vaga.img;
    modalContent.innerHTML = `
      <div class="info-header">
        <h2>${vaga.nome}</h2>
        <span>${vaga.preco}</span>
      </div>
      <div class="stars-modal">${"&#9733;".repeat(Number(vaga.estrelas) || 0)}</div>
      <div class="info-item-modal"><img src="imagens/maps.png" alt="">Endereco: ${vaga.endereco}</div>
      <div class="info-item-modal"><img src="imagens/clock.png" alt="">Horario: ${vaga.horario}</div>
      <div class="recursos">
        ${(vaga.features || []).map((feature) => `<span>${feature}</span>`).join("")}
      </div>
      <div class="linha"></div>
      <div class="form-reserva">
        <h3>Fazer reserva</h3>
        <div class="form-grid">
          <div class="form-item">
            <label>Data e hora de entrada:</label>
            <input type="datetime-local" class="entrada-reserva">
          </div>
          <div class="form-item">
            <label>Placa do veiculo:</label>
            <input type="text" class="placa-reserva" placeholder="ABC-1234">
          </div>
          <div class="form-item">
            <label>Data e hora de saida:</label>
            <input type="datetime-local" class="saida-reserva">
          </div>
        </div>
        <div class="duration-info">
          Total de horas:
          <span class="duration-value">-</span>
        </div>
        <div class="price-summary">
          Valor estimado:
          <span class="price-value">-</span>
        </div>
        <button class="btn-confirmar">Confirmar reserva</button>
        <p class="reserva-feedback" role="alert"></p>
      </div>
    `;

    prepararFormularioReserva(vaga);
  };

  const prepararFormularioReserva = (vaga) => {
    const entradaInput = modalContent.querySelector(".entrada-reserva");
    const saidaInput = modalContent.querySelector(".saida-reserva");
    const placaInput = modalContent.querySelector(".placa-reserva");
    const durationValue = modalContent.querySelector(".duration-value");
    const priceValue = modalContent.querySelector(".price-value");
    const btnConfirmar = modalContent.querySelector(".btn-confirmar");
    const feedbackMsg = modalContent.querySelector(".reserva-feedback");

    const precoHora = extrairValorPorHora(vaga.preco);
    let horasCalculadas = null;
    let valorEstimadoReserva = null;

    const setFeedback = (mensagem, isError = false) => {
      if (!feedbackMsg) {
        return;
      }

      feedbackMsg.textContent = mensagem;
      feedbackMsg.classList.toggle("error", isError);
    };

    const limparResumo = () => {
      if (durationValue) {
        durationValue.textContent = "-";
        durationValue.classList.remove("duration-value-error");
      }
      if (priceValue) {
        priceValue.textContent = "-";
        priceValue.classList.remove("price-value-error");
      }
      horasCalculadas = null;
      valorEstimadoReserva = null;
    };

    const atualizarDuracao = () => {
      const inicio = entradaInput?.value ? new Date(entradaInput.value) : null;
      const fim = saidaInput?.value ? new Date(saidaInput.value) : null;

      if (!inicio || !fim || Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime())) {
        limparResumo();
        setFeedback("");
        return;
      }

      const diffMs = fim.getTime() - inicio.getTime();

      if (diffMs <= 0) {
        if (durationValue) {
          durationValue.textContent = "Horario invalido";
          durationValue.classList.add("duration-value-error");
        }
        if (priceValue) {
          priceValue.textContent = "-";
          priceValue.classList.add("price-value-error");
        }
        horasCalculadas = null;
        valorEstimadoReserva = null;
        setFeedback("Horario de saida deve ser maior que o de entrada.", true);
        return;
      }

      const diffHours = diffMs / (1000 * 60 * 60);
      horasCalculadas = diffHours;

      if (durationValue) {
        durationValue.textContent = formatarDuracao(diffHours);
        durationValue.classList.remove("duration-value-error");
      }

      setFeedback("");

      if (precoHora !== null && priceValue) {
        const total = diffHours * precoHora;
        valorEstimadoReserva = Math.round(total * 100) / 100;
        priceValue.textContent = currencyFormatter.format(valorEstimadoReserva);
        priceValue.classList.remove("price-value-error");
      } else if (priceValue) {
        priceValue.textContent = "-";
        priceValue.classList.remove("price-value-error");
        valorEstimadoReserva = null;
      }
    };

    entradaInput?.addEventListener("input", atualizarDuracao);
    saidaInput?.addEventListener("input", atualizarDuracao);
    atualizarDuracao();

    btnConfirmar?.addEventListener("click", async () => {
      setFeedback("");

      const placaValor = placaInput?.value.trim().toUpperCase() ?? "";
      const inicioValor = entradaInput?.value ?? "";
      const fimValor = saidaInput?.value ?? "";

      if (placaInput) {
        placaInput.value = placaValor;
      }

      if (!inicioValor || !fimValor || !placaValor) {
        setFeedback("Preencha todos os campos da reserva.", true);
        return;
      }

      if (!horasCalculadas || horasCalculadas <= 0) {
        setFeedback("Informe horarios validos para calcular a reserva.", true);
        return;
      }

      const usuarioAtual = getCurrentUser();
      if (!usuarioAtual) {
        setFeedback("Voce precisa estar logado para salvar a reserva.", true);
        return;
      }

      if (!btnConfirmar) {
        return;
      }

      const textoOriginal = btnConfirmar.textContent;
      btnConfirmar.disabled = true;
      btnConfirmar.textContent = "Salvando...";

      try {
        const entradaDate = new Date(inicioValor);
        const saidaDate = new Date(fimValor);

        await salvarReserva({
          userId: usuarioAtual.uid,
          estacionamento: {
            nome: vaga.nome,
            endereco: vaga.endereco,
            imagem: vaga.img,
            precoTexto: vaga.preco,
            valorHora: precoHora,
          },
          entrada: entradaDate,
          saida: saidaDate,
          placa: placaValor,
          totalHoras: Math.round(horasCalculadas * 1000) / 1000,
          valorTotal: valorEstimadoReserva,
        });

        setFeedback("Reserva salva com sucesso!");
        if (placaInput) {
          placaInput.value = "";
        }
        btnConfirmar.blur();

        setTimeout(() => {
          fecharModal();
          setFeedback("");
        }, 800);
      } catch (error) {
        console.error("Erro ao salvar reserva:", error);
        setFeedback("Nao foi possivel salvar a reserva. Tente novamente.", true);
      } finally {
        btnConfirmar.disabled = false;
        btnConfirmar.textContent = textoOriginal ?? "Confirmar reserva";
      }
    });
  };
}

const formatarDuracao = (valor) => {
  if (!Number.isFinite(valor)) {
    return "-";
  }

  const horasInteiras = Math.trunc(valor);
  const minutos = Math.round((valor - horasInteiras) * 60);

  if (!minutos) {
    return `${horasInteiras} h`;
  }

  return `${horasInteiras} h ${minutos} min`;
};
