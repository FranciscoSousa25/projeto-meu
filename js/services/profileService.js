import { db } from "../firebase.js";
import {
  doc,
  getDoc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const getProfileDoc = (userId) => doc(db, "profiles", userId);

export const obterPerfil = async (userId) => {
  const snap = await getDoc(getProfileDoc(userId));
  return snap.exists() ? snap.data() : null;
};

export const salvarPerfil = async (userId, dados) => {
  await setDoc(getProfileDoc(userId), dados, { merge: true });
};
