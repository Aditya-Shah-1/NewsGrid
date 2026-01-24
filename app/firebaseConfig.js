import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { getFirestore } from "firebase/firestore";

// Only initialize Firebase once
const app = getApps().length === 0 ? initializeApp({
  //Put your own firebase app config data here
}) : getApp();
const db = getFirestore(app);
// Only initialize Auth once (native only)
let auth;
if (Platform.OS === "web") {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (e) {
    // Already initialized — fallback to getAuth
    auth = getAuth(app);
  }
}

export { auth, db };
