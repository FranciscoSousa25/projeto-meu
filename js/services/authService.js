import { auth } from "../firebase.js";
import {
  onAuthStateChanged,
  signOut,
  updateEmail,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

export const observeAuthState = (callback) => onAuthStateChanged(auth, callback);

export const logout = () => signOut(auth);

export const getCurrentUser = () => auth.currentUser;

export const updateUserEmail = (user, email) => updateEmail(user, email);

export const updateUserProfile = (user, profile) => updateProfile(user, profile);
