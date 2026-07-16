import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // 1. Firestore import kiya

const firebaseConfig = {
  apiKey: "AIzaSyDN6pwo2DY4wy3Nix5icnKL35R-Zj-wbzA",
  authDomain: "cold-storage-management-a1e92.firebaseapp.com",
  databaseURL: "https://cold-storage-management-a1e92-default-rtdb.firebaseio.com",
  projectId: "cold-storage-management-a1e92",
  storageBucket: "cold-storage-management-a1e92.firebasestorage.app",
  messagingSenderId: "64487291139",
  appId: "1:64487291139:web:b715121c638bacdab19136",
  measurementId: "G-3YR7RZ21SS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 2. Dono ko export kar do taake login aur dashboard dono chal skein
export const auth = getAuth(app); 
export const db = getFirestore(app);