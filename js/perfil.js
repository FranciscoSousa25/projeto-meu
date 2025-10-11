import {
  getCurrentUser,
  updateUserEmail,
  updateUserProfile,
} from "./services/authService.js";
import { obterPerfil, salvarPerfil } from "./services/profileService.js";

const formatValue = (value) => {
  if (value === null || value === undefined) return "-";
  const text = String(value).trim();
  return text ? text : "-";
};

const normalizarPlaca = (value) => {
  if (!value) return "";
  return String(value).toUpperCase().replace(/\s+/g, "");
};

const obterIniciais = (nome) => {
  if (!nome) return "U";
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join("") || "U";
};

const setMainFeedback = (elemento, tipo, mensagem) => {
  if (!elemento) return;
  if (!mensagem) {
    elemento.hidden = true;
    elemento.textContent = "";
    elemento.className = "perfil-feedback";
    return;
  }
  elemento.hidden = false;
  elemento.textContent = mensagem;
  elemento.className = "perfil-feedback";
  elemento.classList.add(`perfil-feedback-${tipo}`);
};

const setFormFeedback = (elemento, tipo, mensagem) => {
  if (!elemento) return;
  if (!mensagem) {
    elemento.hidden = true;
    elemento.textContent = "";
    elemento.className = "perfil-form-feedback";
    return;
  }
  elemento.hidden = false;
  elemento.textContent = mensagem;
  elemento.className = "perfil-form-feedback";
  elemento.classList.add(`perfil-form-feedback-${tipo}`);
};

const toggleFormLoading = (form, loading) => {
  if (!form) return;
  const inputs = form.querySelectorAll("input");
  inputs.forEach((input) => {
    input.disabled = loading;
  });
  const submit = form.querySelector('button[type="submit"]');
  if (submit) {
    submit.disabled = loading;
    submit.textContent = loading ? "Salvando..." : "Salvar alteracoes";
  }
  const cancel = form.querySelector("[data-close-modal]");
  if (cancel) {
    cancel.disabled = loading;
  }
};

const atualizarSidebar = (state) => {
  const nomeSidebar = document.querySelector(".user-name");
  if (nomeSidebar) {
    const nomeTexto = formatValue(state.full_name);
    nomeSidebar.textContent = nomeTexto === "-" ? "Usuario" : nomeTexto;
  }
  const emailSidebar = document.querySelector(".user-email");
  if (emailSidebar) {
    const emailTexto = formatValue(state.email);
    emailSidebar.textContent = emailTexto;
    emailSidebar.href = emailTexto !== "-" ? `mailto:${state.email}` : "#";
  }
  const avatarSidebar = document.querySelector("[data-avatar]");
  if (avatarSidebar) {
    const nomeFonte = state.full_name && state.full_name.trim() ? state.full_name : "";
    const emailFonte = state.email && state.email.trim() ? state.email : "";
    avatarSidebar.textContent = obterIniciais(nomeFonte || emailFonte);
  }
};

export async function renderPerfil(mainContent, usuarioAtual) {
  const usuarioLogado = usuarioAtual ?? getCurrentUser();

  if (!usuarioLogado) {
    mainContent.innerHTML = `
      <section class="perfil-page">
        <h2 class="perfil-title">Meu Perfil</h2>
        <div class="perfil-feedback perfil-feedback-warning">
          Faca login para visualizar e editar seus dados.
        </div>
      </section>
    `;
    return;
  }

  mainContent.innerHTML = `
    <section class="perfil-page">
      <h2 class="perfil-title">Meu Perfil</h2>
      <div class="perfil-feedback" hidden></div>

      <div class="perfil-card-header">
        <div class="perfil-avatar">US</div>
        <div class="perfil-identidade">
          <h2>Usuario</h2>
          <p class="perfil-email">usuario@email.com</p>
        </div>
      </div>

      <article class="perfil-section perfil-section-blue">
        <header>
          <h3>Informacoes pessoais</h3>
          <button type="button" class="perfil-edit" data-open-modal="personal" aria-label="Editar informacoes pessoais">
            <span class="perfil-edit-icon">&#9998;</span>
          </button>
        </header>
        <div class="perfil-grid perfil-grid-personal"></div>
      </article>

      <article class="perfil-section perfil-section-orange">
        <header>
          <h3>Informacoes do veiculo</h3>
          <button type="button" class="perfil-edit" data-open-modal="vehicle" aria-label="Editar informacoes do veiculo">
            <span class="perfil-edit-icon">&#9998;</span>
          </button>
        </header>
        <div class="perfil-grid perfil-grid-vehicle"></div>
      </article>
    </section>

    <div class="perfil-modal" data-modal="personal">
      <div class="perfil-modal-content">
        <h3>Editar informacoes pessoais</h3>
        <form class="perfil-form" data-form="personal">
          <label>
            Nome completo
            <input type="text" name="full_name" placeholder="Seu nome completo" required />
          </label>
          <label>
            E-mail
            <input type="email" name="email" placeholder="exemplo@email.com" required />
          </label>
          <label>
            Telefone
            <input type="tel" name="phone" placeholder="(11) 99999-9999" />
          </label>
          <label>
            CPF
            <input type="text" name="cpf" placeholder="000.000.000-00" maxlength="14" />
          </label>
          <p class="perfil-form-feedback" data-feedback="personal" hidden></p>
          <div class="perfil-form-actions">
            <button type="button" class="perfil-btn perfil-btn-outline" data-close-modal>Cancelar</button>
            <button type="submit" class="perfil-btn perfil-btn-primary">Salvar alteracoes</button>
          </div>
        </form>
      </div>
    </div>

    <div class="perfil-modal" data-modal="vehicle">
      <div class="perfil-modal-content">
        <h3>Editar informacoes do veiculo</h3>
        <form class="perfil-form" data-form="vehicle">
          <label>
            Placa
            <input type="text" name="plate" placeholder="ABC1D23" maxlength="7" />
          </label>
          <label>
            Modelo
            <input type="text" name="model" placeholder="Modelo do veiculo" />
          </label>
          <label>
            Ano
            <input type="text" name="year" placeholder="2024" maxlength="4" />
          </label>
          <p class="perfil-form-feedback" data-feedback="vehicle" hidden></p>
          <div class="perfil-form-actions">
            <button type="button" class="perfil-btn perfil-btn-outline" data-close-modal>Cancelar</button>
            <button type="submit" class="perfil-btn perfil-btn-primary">Salvar alteracoes</button>
          </div>
        </form>
      </div>
    </div>
  `;

  const mainFeedback = mainContent.querySelector(".perfil-feedback");
  const avatarEl = mainContent.querySelector(".perfil-avatar");
  const nomeEl = mainContent.querySelector(".perfil-identidade h2");
  const emailEl = mainContent.querySelector(".perfil-email");
  const personalGrid = mainContent.querySelector(".perfil-grid-personal");
  const vehicleGrid = mainContent.querySelector(".perfil-grid-vehicle");
  const personalModal = mainContent.querySelector('[data-modal="personal"]');
  const vehicleModal = mainContent.querySelector('[data-modal="vehicle"]');
  const modalMap = { personal: personalModal, vehicle: vehicleModal };
  const personalForm = mainContent.querySelector('[data-form="personal"]');
  const vehicleForm = mainContent.querySelector('[data-form="vehicle"]');
  const personalFormFeedback = mainContent.querySelector('[data-feedback="personal"]');
  const vehicleFormFeedback = mainContent.querySelector('[data-feedback="vehicle"]');
  const personalInputs = {
    full_name: personalForm.elements.namedItem("full_name"),
    email: personalForm.elements.namedItem("email"),
    phone: personalForm.elements.namedItem("phone"),
    cpf: personalForm.elements.namedItem("cpf"),
  };
  const vehicleInputs = {
    plate: vehicleForm.elements.namedItem("plate"),
    model: vehicleForm.elements.namedItem("model"),
    year: vehicleForm.elements.namedItem("year"),
  };

  const state = {
    full_name: usuarioLogado.displayName || "",
    email: usuarioLogado.email || "",
    phone: "",
    cpf: "",
    createdAt: null,
    vehicle: {
      plate: "",
      model: "",
      year: "",
    },
  };

  setMainFeedback(mainFeedback, "info", "Carregando dados do perfil...");
  let perfilEncontrado = false;

  try {
    const dados = await obterPerfil(usuarioLogado.uid);
    if (dados) {
      perfilEncontrado = true;

      state.full_name = dados.full_name || state.full_name;
      state.email = dados.email || state.email;
      state.phone = dados.phone || "";
      state.cpf = dados.cpf || "";
      state.createdAt = dados.createdAt || null;

      const veiculo = dados.vehicle || {};
      state.vehicle = {
        plate: veiculo.plate || dados.vehiclePlate || "",
        model: veiculo.model || dados.vehicleModel || "",
        year: veiculo.year || dados.vehicleYear || "",
      };
    } else {
      setMainFeedback(
        mainFeedback,
        "info",
        "Complete seus dados para personalizar sua experiencia."
      );
    }
  } catch (error) {
    console.error("Erro ao carregar dados do perfil:", error);
    setMainFeedback(
      mainFeedback,
      "error",
      "Nao foi possivel carregar seus dados. Tente novamente mais tarde."
    );
    return;
  }

  const renderView = () => {
    avatarEl.textContent = obterIniciais(state.full_name);
    nomeEl.textContent = formatValue(state.full_name);
    emailEl.textContent = formatValue(state.email);

    personalGrid.innerHTML = `
      <div class="perfil-item">
        <span>Nome</span>
        <strong>${formatValue(state.full_name)}</strong>
      </div>
      <div class="perfil-item">
        <span>Telefone</span>
        <strong>${formatValue(state.phone)}</strong>
      </div>
      <div class="perfil-item">
        <span>E-mail</span>
        <strong>${formatValue(state.email)}</strong>
      </div>
      <div class="perfil-item">
        <span>CPF</span>
        <strong>${formatValue(state.cpf)}</strong>
      </div>
    `;

    vehicleGrid.innerHTML = `
      <div class="perfil-item">
        <span>Placa</span>
        <strong>${formatValue(state.vehicle.plate)}</strong>
      </div>
      <div class="perfil-item">
        <span>Modelo</span>
        <strong>${formatValue(state.vehicle.model)}</strong>
      </div>
      <div class="perfil-item">
        <span>Ano</span>
        <strong>${formatValue(state.vehicle.year)}</strong>
      </div>
    `;

    atualizarSidebar(state);
  };

  renderView();
  if (perfilEncontrado) {
    setMainFeedback(mainFeedback, "", "");
  }

  const openModal = (key) => {
    const modal = modalMap[key];
    if (!modal) return;

    if (key === "personal") {
      personalInputs.full_name.value = state.full_name || "";
      personalInputs.email.value = state.email || "";
      personalInputs.phone.value = state.phone || "";
      personalInputs.cpf.value = state.cpf || "";
      setFormFeedback(personalFormFeedback, "", "");
    } else if (key === "vehicle") {
      vehicleInputs.plate.value = state.vehicle.plate || "";
      vehicleInputs.model.value = state.vehicle.model || "";
      vehicleInputs.year.value = state.vehicle.year || "";
      setFormFeedback(vehicleFormFeedback, "", "");
    }

    modal.classList.add("active");
    const firstInput = modal.querySelector("input");
    if (firstInput) {
      firstInput.focus();
      firstInput.select?.();
    }
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove("active");
  };

  mainContent
    .querySelectorAll("[data-open-modal]")
    .forEach((botao) =>
      botao.addEventListener("click", () => openModal(botao.dataset.openModal))
    );

  mainContent
    .querySelectorAll("[data-close-modal]")
    .forEach((botao) =>
      botao.addEventListener("click", () => closeModal(botao.closest(".perfil-modal")))
    );

  Object.values(modalMap).forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });

  vehicleInputs.plate.addEventListener("input", (event) => {
    event.target.value = normalizarPlaca(event.target.value);
  });

  personalForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFormFeedback(personalFormFeedback, "", "");

    const formData = new FormData(personalForm);
    const nome = String(formData.get("full_name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const cpf = String(formData.get("cpf") || "").trim();

    const houveMudanca =
      nome !== (state.full_name || "") ||
      email !== (state.email || "") ||
      phone !== (state.phone || "") ||
      cpf !== (state.cpf || "");

    if (!houveMudanca) {
      setFormFeedback(personalFormFeedback, "info", "Nenhuma alteracao para salvar.");
      return;
    }

    let emailParaSalvar = email;
    let avisoEmail = "";

    toggleFormLoading(personalForm, true);

    if (email && email !== state.email) {
      try {
        if (email !== usuarioLogado.email) {
          await updateUserEmail(usuarioLogado, email);
        }
      } catch (error) {
        console.error("Erro ao atualizar email de login:", error);
        avisoEmail =
          "Nao foi possivel atualizar seu email de login. Faca login novamente e tente outra vez.";
        emailParaSalvar = state.email;
      }
    }

    try {
      if (nome && nome !== (usuarioLogado.displayName || "")) {
        await updateUserProfile(usuarioLogado, { displayName: nome });
      }

      const dadosParaSalvar = {
        full_name: nome,
        phone,
        cpf,
        updatedAt: new Date(),
      };

      if (emailParaSalvar || emailParaSalvar === "") {
        dadosParaSalvar.email = emailParaSalvar;
      }

      if (!state.createdAt) {
        dadosParaSalvar.createdAt = new Date();
      }

      await salvarPerfil(usuarioLogado.uid, dadosParaSalvar);

      state.full_name = nome;
      state.phone = phone;
      state.cpf = cpf;
      state.email = emailParaSalvar;
      state.createdAt = state.createdAt || dadosParaSalvar.createdAt || null;

      if (!avisoEmail && emailParaSalvar) {
        usuarioLogado.email = emailParaSalvar;
      }
      usuarioLogado.displayName = nome;

      renderView();
      closeModal(personalModal);

      if (avisoEmail) {
        setMainFeedback(mainFeedback, "warning", avisoEmail);
      } else {
        setMainFeedback(mainFeedback, "success", "Informacoes pessoais atualizadas.");
      }
    } catch (error) {
      console.error("Erro ao salvar informacoes pessoais:", error);
      setFormFeedback(
        personalFormFeedback,
        "error",
        "Nao foi possivel salvar seus dados. Tente novamente."
      );
    } finally {
      toggleFormLoading(personalForm, false);
    }
  });

  vehicleForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setFormFeedback(vehicleFormFeedback, "", "");

    const formData = new FormData(vehicleForm);
    const plate = normalizarPlaca(formData.get("plate"));
    const model = String(formData.get("model") || "").trim();
    const year = String(formData.get("year") || "").trim();

    const houveMudanca =
      plate !== (state.vehicle.plate || "") ||
      model !== (state.vehicle.model || "") ||
      year !== (state.vehicle.year || "");

    if (!houveMudanca) {
      setFormFeedback(vehicleFormFeedback, "info", "Nenhuma alteracao para salvar.");
      return;
    }

    const dadosParaSalvar = {
      vehicle: {
        plate,
        model,
        year,
      },
      updatedAt: new Date(),
    };

    if (!state.createdAt) {
      dadosParaSalvar.createdAt = new Date();
    }

    toggleFormLoading(vehicleForm, true);

    try {
      await salvarPerfil(usuarioLogado.uid, dadosParaSalvar);

      state.vehicle = { plate, model, year };
      state.createdAt = state.createdAt || dadosParaSalvar.createdAt || null;

      renderView();
      closeModal(vehicleModal);
      setMainFeedback(
        mainFeedback,
        "success",
        "Informacoes do veiculo atualizadas com sucesso."
      );
    } catch (error) {
      console.error("Erro ao salvar dados do veiculo:", error);
      setFormFeedback(
        vehicleFormFeedback,
        "error",
        "Nao foi possivel salvar os dados do veiculo. Tente novamente."
      );
    } finally {
      toggleFormLoading(vehicleForm, false);
    }
  });
}
