import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "not-by-my-will.firebaseapp.com",
  databaseURL:
    "https://not-by-my-will-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "not-by-my-will",
  storageBucket: "not-by-my-will.firebasestorage.app",
  messagingSenderId: "223590273932",
  appId: "1:223590273932:web:35aae6ec1c06cdfb75fca9",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
