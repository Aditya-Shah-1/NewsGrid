import { useEffect, useState, useRef } from "react";
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Animated, Platform, Alert, StatusBar as RNStatusBar, ActivityIndicator, Dimensions } from 'react-native'
import { useRouter } from "expo-router";
import { auth } from "../firebaseConfig"; // adjust path
import { onAuthStateChanged, signOut } from "firebase/auth";
import * as SystemUI from 'expo-system-ui';
import { Dropdown } from 'react-native-element-dropdown';
import './web-scrollbar.css';
import { Ionicons } from '@expo/vector-icons';
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";


const account = () => {
  const router = useRouter();
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [local, setLocal] = useState('Atlanta');
  const [national, setNational] = useState('US');
  const [startupRegion, setStartupRegion] = useState('International');
  const [startupCategory, setStartupCategory] = useState('Latest');
  const localRegionTypeDrop = [{ label: 'Atlanta', value: "Atlanta" },];
  const nationalRegionTypeDrop = [{ label: 'United States', value: "US" },];
  const startupRegionTypeDrop = [ { label: 'International', value: 'International' }, { label: 'National', value: "National" }, { label: 'Local', value: "Local" },];
  const startupCategoryTypeDrop = [ { label: 'Latest', value: 'Latest' }, { label: 'Weather', value: 'Weather' }, { label: 'Business', value: 'Business' }, { label: 'SciTech', value: 'SciTech' }, { label: 'Politics', value: 'Politics' }, { label: 'Entertainment', value: 'Entertainment' }, { label: 'Sports', value: 'Sports' }, ];
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');

  const handleSignOut = async () => {
    try {
      // Web uses confirm()
      if (Platform.OS === "web") {
        const didConfirm = confirm("Are you sure you want to sign out?");
        if (!didConfirm) return;

        await signOut(auth);
        router.replace("/");
        return;
      }

      // Mobile uses Alert.alert()
      Alert.alert(
        "Sign Out",
        "Are you sure you want to sign out?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Sign Out",
            style: "destructive",
            onPress: async () => {
              await signOut(auth);
              router.replace("/");
            }
          }
        ]
      );
    } catch (err) {
      console.error("Sign-out failed:", err.message);
      alert("Sign-out failed: " + err.message);
    }
  };


  async function loadDefaults(uid) {
    try {
      const ref = doc(db, "Preferences", uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const prefs = snap.data();
        setLocal(prefs.local || "Atlanta");
        setNational(prefs.national || "US");
        setStartupRegion(prefs.initalRegion || "International");
        setStartupCategory(prefs.initalCategory || "Latest");
      }
    } catch (err) {
      console.error("Error loading defaults:", err);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setDisplayName(user.displayName || 'Unnamed');
        setEmail(user.email || 'No email');
        await loadDefaults(user.uid);
        setPrefsLoaded(true)
      } else {
        router.replace("/");
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  if (!prefsLoaded) return;
  updateDoc(doc(db, "Preferences", uid), {
      local,
      national,
      initalRegion: startupRegion,
      initalCategory: startupCategory
    }).catch(err => console.error("Failed to update defaults:", err));
  }, [local, national, startupRegion, startupCategory]);

  return (
    <View style={styles.body} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Image
            source={require('../../assets/images/icon.png')}
            style={styles.headerlogoimg}
          />
          <Text style={styles.headerlogotxt}>News{"\u2006"}Grid</Text>
        </View>
      </View>
      <View style={{width: '100%', height: Dimensions.get('window').height - 140 }}>
        <ScrollView vertical style={styles.contents}>
          <View style={styles.main}>
            <View style={styles.account}>
              <Text style={styles.accountText}>Account</Text>
              <View style={styles.accountInfo}>
                <Ionicons style={styles.accountInfoImage} name="person-circle" size={100} color={"#fff9e1"} />
                <View style={styles.accounntInfoText}>
                  <Text style={styles.accountInfoTextName}>{displayName}</Text>
                  <Text style={styles.accountInfoTextEmail}>{email}</Text>
                </View>
              </View>
            </View>
            <View style={styles.defaults}>
              <Text style={styles.defaultsText}>Defaults</Text>
              <View style={styles.defaultsInputsContainer}>
                <View style={styles.defaultBox}>
                  <Text style={styles.defaultBoxText}>Local Region:</Text>
                    <Dropdown
                      style={styles.dropdown}
                      placeholder="Select categories"
                      placeholderStyle={{ color: '#fff9e1', fontSize: 14 }}
                      selectedTextStyle={{ color: '#fff9e1', fontSize: 14 }}
                      data={localRegionTypeDrop}
                      labelField="label"
                      valueField="value"
                      value={local}
                      onChange={item => {setLocal(item.value)}}
                      selectedStyle={{ backgroundColor: '#555' }}
                      renderInsidePortal={false}
                    />    
                </View>
                <View style={styles.defaultBox}>
                  <Text style={styles.defaultBoxText}>National Region:</Text>
                    <Dropdown
                      style={styles.dropdown}
                      placeholder="Select categories"
                      placeholderStyle={{ color: '#fff9e1', fontSize: 14 }}
                      selectedTextStyle={{ color: '#fff9e1', fontSize: 14 }}
                      data={nationalRegionTypeDrop}
                      labelField="label"
                      valueField="value"
                      value={national}
                      onChange={item => {setNational(item.value)}}
                      selectedStyle={{ backgroundColor: '#555' }}
                      renderInsidePortal={false}
                    />    
                </View>
                <View style={styles.defaultBox}>
                  <Text style={styles.defaultBoxText}>Startup Region:</Text>
                    <Dropdown
                      style={styles.dropdown}
                      placeholder="Select categories"
                      placeholderStyle={{ color: '#fff9e1', fontSize: 14 }}
                      selectedTextStyle={{ color: '#fff9e1', fontSize: 14 }}
                      data={startupRegionTypeDrop}
                      labelField="label"
                      valueField="value"
                      value={startupRegion}
                      onChange={item => {setStartupRegion(item.value)}}
                      selectedStyle={{ backgroundColor: '#555' }}
                      renderInsidePortal={false}
                    />    
                </View>
                <View style={styles.defaultBox}>
                  <Text style={styles.defaultBoxText}>Startup Category:</Text>
                    <Dropdown
                      style={styles.dropdown}
                      placeholder="Select categories"
                      placeholderStyle={{ color: '#fff9e1', fontSize: 14 }}
                      selectedTextStyle={{ color: '#fff9e1', fontSize: 14 }}
                      data={startupCategoryTypeDrop}
                      labelField="label"
                      valueField="value"
                      value={startupCategory}
                      onChange={item => {setStartupCategory(item.value)}}
                      selectedStyle={{ backgroundColor: '#555' }}
                      renderInsidePortal={false}
                    />    
                </View>
              </View>

            </View>
              <View style={styles.signOutBox}>
                <Pressable style={styles.signOutBtn} onPress={handleSignOut}>
                  <Text style={styles.signOutBtnText}>Sign Out</Text>
                </Pressable>
              </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
  /* <Text style={{ color: "#fff", fontSize: 24 }}>Account</Text>
  <Pressable onPress={handleSignOut}>
    <Text style={{ color: "#fff", fontSize: 16 }}>Logout</Text>
  </Pressable> */
export default account




const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: "#242835",
  },
  header: {
    backgroundColor: '#071321',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : Platform.OS === 'ios' ? 30 : 0,
    height: 48 + (Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : Platform.OS === 'ios' ? 30 : 0),
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
  },
  logo:{
    margin: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center'
  },
  headerlogoimg:{
    width: 30,
    height: 30,
    marginRight: 2,
  },
  headerlogotxt:{
    color: '#fff9e1',
    fontWeight: '600',
    fontSize: 20,
    marginTop: -3,
  },
  main:{
    alignItems: 'center'
  },
  account:{
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 15,
    paddingBottom: 5,
    borderBottomColor: '#fff9e1',
    borderBottomWidth: 1
  },
  accountInfoImage:{
    margin: 0
  },
  accountText:{
    color: '#fff9e1',
    fontSize: 35
  },
  accountInfo:{
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10
  },
  accounntInfoText:{
    justifyContent: 'center',
    marginLeft: 5,
  },
  accountInfoTextName:{
    color: '#fff9e1',
    fontSize: 35,
  },
  accountInfoTextEmail:{
    color: '#fff9e1',
    fontSize: 15,
  },
  defaults:{
    alignItems: 'center',
    borderBottomColor: '#fff9e1',
    borderBottomWidth: 1,
    paddingBottom: 20
  },
  defaultsInputsContainer:{
    alignItems: 'center',
  },
  defaultsText:{
    color: '#fff9e1',
    fontSize: 30,
  },
  defaultBox:{
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 5,
  },
  defaultBoxText:{
    color: '#fff9e1',
    fontSize: 15,
  },
  dropdown: {
    backgroundColor: '#515970ff',
    padding: 4,
    paddingLeft: 8,
    borderRadius: 6,
    width: 140,
    alignSelf: Platform.OS === 'web' ? 'flex-start' : 'auto',
    cursor: 'pointer',
    marginLeft: 10,
  },
  signOutBtn:{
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
    marginTop: 20
  },
  signOutBtnText:{
    color: "#fff",
    fontSize: 16,
  },
})