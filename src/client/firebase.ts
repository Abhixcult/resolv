import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyBUY6IPGNf0Qp1KOQKYDhX5Vz_2WXZKkoU',
  authDomain: 'stride-yearplanner.firebaseapp.com',
  projectId: 'stride-yearplanner',
  storageBucket: 'stride-yearplanner.firebasestorage.app',
  messagingSenderId: '49097551263',
  appId: '1:49097551263:web:3c1c452e801789de79e1aa',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()