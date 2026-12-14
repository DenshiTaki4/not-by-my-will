import { ref, get, set, serverTimestamp } from "firebase/database";

import { db } from "./firebase";
import { initializeAuth } from "./auth";

export async function initializePlayer() {
  const user = await initializeAuth();

  const playerRef = ref(db, `players/${user.uid}`);
  const snapshot = await get(playerRef);

  if (snapshot.exists()) {
    return snapshot.val();
  }

  const profile = {
    uid: user.uid,
    name: "",
    language: "uk",
    createdAt: serverTimestamp(),
  };

  await set(playerRef, profile);

  const savedProfile = await get(playerRef);

  return savedProfile.val();
}
