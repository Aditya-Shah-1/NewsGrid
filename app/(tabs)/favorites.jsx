import { useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { auth } from "../firebaseConfig"; // adjust path
import { onAuthStateChanged, signOut } from "firebase/auth";

const favorites = () => {
  const router = useRouter();

  const handleSignOut = async () => {
  try {
    await signOut(auth);
    console.log("User signed out");
    router.replace("/"); // 👈 redirect to login screen
  } catch (err) {
    console.error("Sign-out failed:", err.message);
    alert("Sign-out failed: " + err.message);
  }
};

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in
        console.log("Still signed in:", user.uid);
      } else {
        // User is signed out
        router.replace("/");
      }
    });

    return unsubscribe;
  }, []);

  return (
    <View style={{justifyContent: 'center', alignItems: 'center', height: '100%', backgroundColor: '#2f3445'}}>
      <Text style={{color:"#fff9e1", fontWeight: '600', fontSize: 40}}>Work in Progress</Text>
    </View>
  );
}

export default favorites