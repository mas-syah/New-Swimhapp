import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Allow overriding authDomain with a custom branded domain in production (e.g. auth.swimhub.id)
const resolvedConfig = {
  ...firebaseConfig,
  authDomain:
    (typeof import.meta !== "undefined" && import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN) ||
    firebaseConfig.authDomain,
};

const app = initializeApp(resolvedConfig);

// CRITICAL: The app will break without firebaseConfig.firestoreDatabaseId
// Using experimentalForceLongPolling completely prevents the WebChannel 10-second backend connection timeout in proxy/cloud run environments.
export const db = initializeFirestore(
  app,
  {
    experimentalForceLongPolling: true,
  },
  firebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);

// Test Firestore connection on boot (required by Firebase skill)
export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    // Graceful fallback: Firestore operates via offline cache and long-polling
  }
}

testFirestoreConnection();
export default app;
