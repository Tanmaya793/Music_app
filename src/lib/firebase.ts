
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD64lFMd9U2A_HWwb1d5eSGDTlRPCP8X9g",
  authDomain: "eassychat.firebaseapp.com",
  databaseURL: "https://eassychat-default-rtdb.firebaseio.com",
  projectId: "eassychat",
  storageBucket: "eassychat.appspot.com",
  messagingSenderId: "249999349089",
  appId: "1:249999349089:web:0df00c1f06d28f727fa120",
  measurementId: "G-G97GE2QPKT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}


export { app, auth, db, analytics, storage };
