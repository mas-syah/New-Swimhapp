import { useState, useEffect } from "react";

const WISHLIST_KEY = "swimhub_wishlist_ids";

export function getWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleWishlistId(id) {
  const current = getWishlist();
  const exists = current.includes(id);
  const updated = exists ? current.filter((x) => x !== id) : [...current, id];
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return !exists;
}

export function useWishlist() {
  const [wishlist, setWishlist] = useState(getWishlist);

  useEffect(() => {
    const handleStorage = () => setWishlist(getWishlist());
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const toggle = (id) => {
    toggleWishlistId(id);
    setWishlist(getWishlist());
  };

  const isSaved = (id) => wishlist.includes(id);

  return { wishlist, toggle, isSaved };
}
