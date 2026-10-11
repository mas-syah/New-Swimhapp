import React, { createContext, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncFirestoreUser } from "@/lib/firestoreService";

const AUTH_STORAGE_KEY = "swimhub_auth_user";

const AuthContext = createContext({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signInWithDemoGoogle: () => {},
  signOutUser: async () => {},
  isAuthModalOpen: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authSuccessCallback, setAuthSuccessCallback] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        const userData = {
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL,
        };
        setUser(userData);
        syncFirestoreUser(userData).catch(() => {});
        try {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
        } catch (e) {
          console.warn("Storage notice:", e);
        }
      } else {
        try {
          const stored = localStorage.getItem(AUTH_STORAGE_KEY);
          if (stored) {
            setUser(JSON.parse(stored));
          } else {
            setUser(null);
          }
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const result = await signInWithPopup(auth, provider);
      const userData = {
        uid: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL,
      };
      setUser(userData);
      syncFirestoreUser(userData).catch(() => {});
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
      } catch (e) {}
      setIsAuthModalOpen(false);
      if (authSuccessCallback && typeof authSuccessCallback === "function") {
        authSuccessCallback(userData);
        setAuthSuccessCallback(null);
      }
      return userData;
    } catch (error) {
      if (error?.code === "auth/unauthorized-domain") {
        console.warn("Firebase Auth Notice: Current domain not in Firebase authorized domains:", window.location.hostname);
      } else {
        console.warn("Google Sign-In notice:", error?.message || error);
      }
      throw error;
    }
  };

  const signInWithDemoGoogle = (customProfile = {}) => {
    const demoUser = {
      uid: "usr-" + (Date.now().toString(36) + Math.random().toString(36).substring(2, 6)),
      displayName: (customProfile.displayName || "Demo Akun Google").trim(),
      email: (customProfile.email || "demoakunsuno.4@gmail.com").trim(),
      photoURL:
        customProfile.photoURL ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
      isDemoAuth: true,
    };
    setUser(demoUser);
    syncFirestoreUser(demoUser).catch(() => {});
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
    } catch (e) {}
    setIsAuthModalOpen(false);
    if (authSuccessCallback && typeof authSuccessCallback === "function") {
      authSuccessCallback(demoUser);
      setAuthSuccessCallback(null);
    }
    return demoUser;
  };

  const signOutUser = async () => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      await signOut(auth).catch(() => {});
      setUser(null);
    } catch (error) {
      console.warn("Sign-out notice:", error);
    }
  };

  const openAuthModal = (onSuccess) => {
    if (onSuccess && typeof onSuccess === "function") {
      setAuthSuccessCallback(() => onSuccess);
    } else {
      setAuthSuccessCallback(null);
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthSuccessCallback(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithGoogle,
        signInWithDemoGoogle,
        signOutUser,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
