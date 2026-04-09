// ===== Firebase Configuration =====
// 🔥 IMPORTANT: Neeche apna Firebase project ka config paste karo
// Firebase Console → Project Settings → Your apps → Config copy karo

const firebaseConfig = {
    apiKey: "AIzaSyCvNlaQvCcG_S5TBeoaiU0j5RTazGqu2Ho",
    authDomain: "rs-academy-c9294.firebaseapp.com",
    projectId: "rs-academy-c9294",
    storageBucket: "rs-academy-c9294.firebasestorage.app",
    messagingSenderId: "899813926218",
    appId: "1:899813926218:web:0f0005bce90098de38cdb3",
    measurementId: "G-9WZ2CKT65R"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firebase Services
const db = firebase.firestore();
const auth = firebase.auth();
