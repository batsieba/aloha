import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBcpD8d9w3MJAlTk12lQnT60jSa9yOC85s",
  authDomain: "aloha-e266a.firebaseapp.com",
  projectId: "aloha-e266a",
  storageBucket: "aloha-e266a.firebasestorage.app",
  messagingSenderId: "361960874634",
  appId: "1:361960874634:web:48a6192566f6d5b5988373",
  measurementId: "G-K1CEEXDT8P"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);