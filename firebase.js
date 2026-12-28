import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
    getFirestore,
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

export const firebaseConfig = {
    apiKey: "AIzaSyC1dBXTgx-BEUs06phK_2ORK0vlXVEizw8",
    authDomain: "focusflow-da66f.firebaseapp.com",
    projectId: "focusflow-da66f",
    storageBucket: "focusflow-da66f.firebasestorage.app",
    messagingSenderId: "321728552719",
    appId: "1:321728552719:web:ed2ef3d5d8adf7c9b9687a",
    measurementId: "G-HS80BNBT2B"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const signUpUser = (email, password) =>
    createUserWithEmailAndPassword(auth, email, password);

export const signInUser = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

export const resetPasswordUser = (email) =>
    sendPasswordResetEmail(auth, email);

export const signOutUser = () => signOut(auth);

export const watchAuth = (callback) => onAuthStateChanged(auth, callback);

export async function saveUserFocusState(uid, payload) {
    const ref = doc(db, "users", uid, "focusflow", "state");
    await setDoc(ref, { ...payload, updatedAt: serverTimestamp() }, { merge: true });
}

export async function loadUserFocusState(uid) {
    const ref = doc(db, "users", uid, "focusflow", "state");
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
}

