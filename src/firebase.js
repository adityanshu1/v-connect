import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCls6X203oVtH3het78PvTCJ5hGqQJwx0g",
  authDomain: "v-connect-f0321.firebaseapp.com",
  projectId: "v-connect-f0321",
  storageBucket: "v-connect-f0321.firebasestorage.app",
  messagingSenderId: "1013265767898",
  appId: "1:1013265767898:web:add66f1e908bf1ed4d34e3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
