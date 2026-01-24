import { View, Text, StyleSheet, Image, Pressable, Animated, StatusBar, Platform, TextInput } from 'react-native'
import { useNavigation, Link } from '@react-navigation/native';
import React from 'react'
import { useRouter } from 'expo-router';
import {signInWithEmailAndPassword, onAuthStateChanged,
        GoogleAuthProvider} from 'firebase/auth'
import { auth } from "./firebaseConfig";

const login = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const scaleAnimEmail = React.useRef(new Animated.Value(1)).current;
  const scaleAnimGoogle = React.useRef(new Animated.Value(1)).current;
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const provider = new GoogleAuthProvider();

  const buttonDetectionEmail = (pressed) => {
    Animated.spring(scaleAnimEmail, {
      toValue: pressed ? 0.90 : 1,
      useNativeDriver: true,
      friction: 3,
      tension: 40,
    }).start();
  };

  const buttonDetectionGoogle = (pressed) => {
    Animated.spring(scaleAnimGoogle, {
      toValue: pressed ? 0.90 : 1,
      useNativeDriver: true,
      friction: 3,
      tension: 40,
    }).start();
  };


  const handleLogin = async (from) => {
    if (from == 'email'){
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        if (user) {
          router.replace("/(tabs)/home"); // ✅ go to tabs
        }
      } catch (err) {
        console.error("Login failed:", err.message);
        // show error to user
        alert("Login failed", err.message);
      }
    } else if (from == 'google'){
      alert('This is temporarily disabled')
    //   signInWithPopup(auth, provider)
    //   .then((result) => {
    //     const credential = GoogleAuthProvider.credentialFromResult(result);
    //     const token = credential.accessToken;
    //     const user = result.user;
    //     console.log(user);
    //   return user;
    // })
    // .catch((error) => {
    //     // Handle Errors here.
    //     const errorCode = error.code;
    //     const credential = GoogleAuthProvider.credentialFromError(error);

    //   }).then(()=>{

    //   })
    }

  };

  return (
    <View style={styles.body}>
      <View style={styles.main}>
        <View style={styles.welcomeNews}>
          <Image
            style={styles.welcomeNewsImage}
            source={require('../assets/images/favicon.png')}
            accessible={true}
            accessibilityLabel="NewsGrid Logo"
          />
          <Text style={styles.welcomeNewsText}>News Grid</Text>
        </View>
        <Text style={styles.loginText}>Login</Text>
        <Text style={styles.emailLabel}>with email:</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#aaa"
          secureTextEntry={true}
          value={password}
          onChangeText={setPassword} // 👈 updates state
        />
        <Pressable 
          onPressIn={() => buttonDetectionEmail(true)}
          onPressOut={() => {
            buttonDetectionEmail(false);
            setTimeout(() => { handleLogin('email'); }, 300);
          }}
        >
          <Animated.View style={[styles.emailButton, { transform: [{ scale: scaleAnimEmail }] }]}>
            <Text style={styles.emailButtonText}>Continue</Text>
          </Animated.View>
        </Pressable>
        <Text style={styles.orText}>or with:</Text>
        <Pressable 
          onPressIn={() => buttonDetectionGoogle(true)}
          onPressOut={() => {
            buttonDetectionGoogle(false);
            setTimeout(() => { handleLogin('google') }, 300);
          }}
        >
          <Animated.View style={[styles.googleButton, { transform: [{ scale: scaleAnimGoogle }] }]}>
            <Text style={styles.googleButtonText}>Google</Text>
          </Animated.View>
        </Pressable>
        <View style={styles.signupRow}>
        <Text style={styles.gotoSignupText}>Don't have an account? </Text>
          <Pressable onPress={() => router.push('/signup')}>
            <Text style={styles.signupLinkText}>SignUp</Text>
          </Pressable>
      </View>
      </View>
    </View>
  )
}

export default login

        // <Pressable 
        //   onPressIn={() => buttonDetection(true)}
        //   onPressOut={() => {
        //     buttonDetection(false, true)
        //   }}
        // >
        //   <Animated.View style={[styles.getStartedBtn, { transform: [{ scale: scaleAnim }] }]}>
        //     <Text style={styles.getStartedBtnText}>Get Started</Text>
        //   </Animated.View>
        // </Pressable>

// For text coloring, here:
/* 
    color: '#fff9e1',
    fontWeight: 600,
*/

const styles = StyleSheet.create({
  body: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#242835",
  },
  main: {
    flexDirection: 'column',
    padding: 40,
    borderRadius: 30,
    backgroundColor: '#384055',
    alignItems: 'center',
    width: 335,
  },
  loginText: {
    fontSize: 30,
    fontWeight: '600',
    marginBottom: 5,
    color: '#fff9e1',
    marginTop: 10,
    marginBottom: 10,
  },
  welcomeNews:{
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomColor: '#fff9e1',
    borderBottomWidth: 1,
    paddingBottom: 10,
  },
  welcomeNewsImage:{
    width: 30,
    height: 30,
    borderRadius: 7,
    position: 'relative',
  },
  welcomeNewsText:{
    fontSize: 30,
    marginLeft: 10,
    color: '#fff9e1',
    fontWeight: '600',
  },
  emailLabel:{
    fontSize: 18,
    color: '#fff9e1',
  },
  input: {
    width: 250,
    height: 45,
    borderColor: '#757fa1',
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginTop: 15,
    color: '#fff9e1',
    backgroundColor: '#2f3445',
    fontSize: 16,
  },
  emailButton:{
    padding: 10,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#757fa1',
    marginTop: 5,
    backgroundColor: '#da2d2e',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 10, 
    elevation: 5,
    marginTop: 20,
  },
  emailButtonText:{
    fontSize: 20,
    color: 'rgba(255, 255, 255, 1)',
    fontWeight: '500',
  },
  googleButton:{
    padding: 10,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#757fa1',
    backgroundColor: '#da2d2e',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 10, 
    elevation: 5,
  },
  googleButtonText: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 1)',
    fontWeight: '500',
  },
  orText:{
    fontSize: 15,
    color: 'rgba(255, 255, 255, 1)',
    fontWeight: '500',
    marginTop: 10,
    marginBottom: 10,
  },
  gotoSignupText:{
    fontSize: 15,
    color: 'rgba(255, 255, 255, 1)',
    fontWeight: '500',
    marginTop: 10,
    marginBottom: 10,
  },
  signupLinkText:{
    fontSize: 15,
    color: 'rgba(137, 209, 238, 1)',
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  signupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
})