"use client";
import { useEffect, useState } from "react";
import { collection, query, where, limit, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export function useProfile(publicId) {
  const [profile, setProfile] = useState(null); // null = loading, false = not found
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!publicId) return;
    const q = query(collection(db, "users"), where("publicId", "==", publicId), limit(1));

    return onSnapshot(
      q,
      (snap) =>
        setProfile(snap.empty ? false : { id: snap.docs[0].id, ...snap.docs[0].data() }),
      setError
    );
  }, [publicId]);

  return { profile, error, loading: profile === null && !error };
}
