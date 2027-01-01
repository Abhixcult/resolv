import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDpvr8WIc5l-G0ROylCfod8SjOX6hs7hr0',
  authDomain: 'stride-year-planner.firebaseapp.com',
  projectId: 'stride-year-planner',
  storageBucket: 'stride-year-planner.firebasestorage.app',
  messagingSenderId: '403152747408',
  appId: '1:403152747408:web:a97e5264afcdcc7a341115',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

let dbInstance: Firestore
try {
  dbInstance = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  })
} catch {
  dbInstance = getFirestore(app)
}
export const db = dbInstance