import { db } from "../firebase.js";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const getReservasCollection = () => collection(db, "reservas");

export const salvarReserva = async (dados) => {
  return addDoc(getReservasCollection(), {
    ...dados,
    criadoEm: serverTimestamp(),
  });
};

export const buscarReservasPorUsuario = async (userId) => {
  const reservasQuery = query(getReservasCollection(), where("userId", "==", userId));
  const snapshot = await getDocs(reservasQuery);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const entrada = normalizarData(data.entrada);
    const saida = normalizarData(data.saida);

    return {
      id: docSnap.id,
      ...data,
      entrada,
      saida,
      totalHoras: typeof data.totalHoras === "number" ? data.totalHoras : null,
      valorTotal: typeof data.valorTotal === "number" ? data.valorTotal : null,
    };
  });
};

const normalizarData = (valor) => {
  if (!valor) {
    return null;
  }

  if (typeof valor.toDate === "function") {
    return valor.toDate();
  }

  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
};
