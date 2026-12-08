import { initializeApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-analytics.js";

const firebaseConfig = {
  apiKey: "AIzaSyBhucnwQfoGAWND8KcV9HDVQOWfR1qmXPc",
  authDomain: "projetopdaw1.firebaseapp.com",
  projectId: "projetopdaw1",
  storageBucket: "projetopdaw1.firebasestorage.app",
  messagingSenderId: "781561802717",
  appId: "1:781561802717:web:77b79d6540370ed38d1034",
  measurementId: "G-78VG7PGGG3"
};

export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
