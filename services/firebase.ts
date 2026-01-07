import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAceeMa6Z-EEjlOedvTHvZ3G45-stmqU2o",
  authDomain: "invoiceapp-5377e.firebaseapp.com",
  projectId: "invoiceapp-5377e",
  storageBucket: "invoiceapp-5377e.firebasestorage.app",
  messagingSenderId: "108893816316",
  appId: "1:108893816316:web:526fa19373b13c5d709e79",
  measurementId: "G-FFNKTESQ7Z"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);