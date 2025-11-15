import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBfDHQSCbfkZDvFnfzO92rhWhQet5c-eN8",
  authDomain: "frontend-proj1.firebaseapp.com",
  projectId: "frontend-proj1",
  storageBucket: "frontend-proj1.firebasestorage.app",
  messagingSenderId: "884100422344",
  appId: "1:884100422344:web:5fec174c786be1c181e3fd"

};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
setPersistence(auth, browserSessionPersistence).catch(() => {}); // no persistent client storage
export const db = getFirestore(app);
