import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);

// CRITICAL: The app will break without firebaseConfig.firestoreDatabaseId
// Using experimentalForceLongPolling and useFetchStreams: false ensures immediate, reliable HTTPS long-polling connection
// and eliminates the 10-second WebSocket connection timeout in browser iframes.
export const db = initializeFirestore(
  app,
  {
    experimentalForceLongPolling: true,
    useFetchStreams: false,
  },
  firebaseConfig.firestoreDatabaseId
);

export const auth = getAuth(app);

// Test Firestore connection on boot
export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && (error.message.includes("the client is offline") || error.message.includes("backend") || error.message.includes("10 seconds"))) {
      console.warn("Firestore connection check:", error.message);
    }
  }
}

testFirestoreConnection();
export default app;
