// =============================================
// 🔥 FIREBASE CONFIGURATION
// =============================================
// STEP 1: Go to https://console.firebase.google.com
// STEP 2: Create a new project (e.g., "online-voting-system")
// STEP 3: Go to Project Settings > General > Your Apps > Add Web App
// STEP 4: Copy your config values below and replace the placeholder values

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAoodXOxwpuTKHFosdkoU7GYgdtoXFEjZ0",
  authDomain: "vote-9d6a1.firebaseapp.com",
  projectId: "vote-9d6a1",
  storageBucket: "vote-9d6a1.firebasestorage.app",
  messagingSenderId: "176130023359",
  appId: "1:176130023359:web:90fc4b7b0aa7c203c28b0a",
  measurementId: "G-7C7Q8FLT0G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// =============================================
// FIRESTORE SECURITY RULES
// =============================================
// Go to Firebase Console > Firestore > Rules and paste this:
//
// rules_version = '2';
// service cloud.firestore {
//   match /databases/{database}/documents {
//     match /users/{userId} {
//       allow read, write: if request.auth.uid == userId;
//       allow read: if request.auth != null &&
//                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
//     }
//     match /elections/{electionId} {
//       allow read: if request.auth != null;
//       allow write: if request.auth != null &&
//                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
//     }
//     match /candidates/{candidateId} {
//       allow read: if request.auth != null;
//       allow write: if request.auth != null &&
//                       get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
//     }
//     match /votes/{voteId} {
//       allow read: if request.auth != null;
//       allow create: if request.auth != null && request.auth.uid == resource.data.userId;
//     }
//   }
// }