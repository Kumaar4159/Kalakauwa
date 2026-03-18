import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCd6x-rn9WoenFRi7nXWqrMMHjzGMa7IWE",
  authDomain: "kala-kauwa-7c097.firebaseapp.com",
  databaseURL: "https://kala-kauwa-7c097-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "kala-kauwa-7c097",
  storageBucket: "kala-kauwa-7c097.firebasestorage.app",
  messagingSenderId: "415907329913",
  appId: "1:415907329913:web:6d988bfcf5f39f758b21a8"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);