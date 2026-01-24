import { View, Text, StyleSheet, Image, Pressable, Animated } from 'react-native'
import { useNavigation } from '@react-navigation/native';
import React, { useEffect } from 'react'
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseConfig";
import { useRouter } from "expo-router";

const index = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const subscribed = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/(tabs)/home");
      } 
    });

    return subscribed;
  }, []);

  

  const buttonDetection = (pressed, redirect = false) => {
    Animated.spring(scaleAnim, {
      toValue: pressed ? 0.90 : 1,
      useNativeDriver: true,
      friction: 3,
      tension: 40,
    }).start()
  }
  return (
    <View style={styles.body}>
      <View style={styles.main}>
        <Text style={styles.welcomeText}>Welcome to</Text>
        <View style={styles.welcomeNews}>
          <Image
            style={styles.welcomeNewsImage}
            source={require('../assets/images/favicon.png')}
            accessible={true}
            accessibilityLabel="NewsGrid Logo"
          />
          <Text style={styles.welcomeNewsText}>News Grid</Text>
        </View>
        <Pressable 
          onPressIn={() => buttonDetection(true)}
          onPressOut={() => {
            buttonDetection(false, true)
            setTimeout(() => {navigation.navigate("login");}, 300);
            
          }}
        >
          <Animated.View style={[styles.getStartedBtn, { transform: [{ scale: scaleAnim }] }]}>
            <Text style={styles.getStartedBtnText}>Get Started</Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  )
}

export default index

// For text coloring, here:
/* 
    color: '#fff9e1',
    fontWeight: '650',
*/

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#242835",
  },
  main: {
    flexDirection: 'column',
    padding: 45,
    borderRadius: 30,
    backgroundColor: '#384055',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 25,
    fontWeight: '600',
    marginBottom: 5,
    color: '#fff9e1',
  },
  welcomeNews:{
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
  },
  welcomeNewsImage:{
    width: 100,
    height: 100,
    borderRadius: 24,
    position: 'relative',
  },
  welcomeNewsText:{
    fontSize: 40,
    width: 110,
    marginLeft: 15,
    color: '#fff9e1',
    fontWeight: '600',
    
  },
  getStartedBtn:{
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
  },
  getStartedBtnText:{
    fontSize: 20,
    color: 'rgba(255, 255, 255, 1)',
    fontWeight: '500',
  }
})