import { useEffect, useState, useRef, useMemo } from "react";
import { View, Text, StyleSheet, Image, Pressable, ScrollView, Animated, Platform, StatusBar as RNStatusBar, ActivityIndicator, Dimensions } from 'react-native'
import { useRouter } from "expo-router";
import { auth } from "../firebaseConfig"; // adjust path
import { onAuthStateChanged, signOut } from "firebase/auth";
import * as SystemUI from 'expo-system-ui';
import { Dropdown } from 'react-native-element-dropdown';
import './web-scrollbar.css';
import { channels } from '../channels.js';
import { YT_API_KEY } from '../api_keys.js'
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";


//console.log(channels)

const live = () => {
  const router = useRouter();
  const [contents, setContents] = useState([]);
  const [selected, setSelected] = useState('International');
  const [loading, setLoading] = useState(true);
  const [national, setNational] = useState("US")
  const [local, setLocal] = useState("Atlanta")
  const typedrop = useMemo(() => [{ label: 'International', value: 'International' },{ label: 'National', value: national },{ label: 'Local', value: local },], [national, local]);
  const fetchId = useRef(0);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  async function loadPreferences() {
    try {
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      const ref = doc(db, "Preferences", uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const prefs = snap.data();

        setLocal(prefs.local || "Atlanta");
        setNational(prefs.national || "US");
        if(prefs.initalRegion == "National"){
          setSelected(prefs.national || "International");
        } else if(prefs.initalRegion == "Local"){
          setSelected(prefs.local || "International");
        } else if(prefs.initalRegion == "International"){
          setSelected(prefs.initalRegion || "International");
        }
      } else {
        //console.log("No preferences found, using defaults.");
      }
    } catch (err) {
      console.error("Error loading preferences:", err);
    }
  }


  async function getLiveChannels() {
    const id = ++fetchId.current;
    setLoading(true);
    setContents([]);

    const liveChannels = channels.filter(
      ch => ch.region?.includes(selected) && ch.type?.includes("Live")
    );

    const requests = liveChannels.map(ch =>
      fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=${ch.liveStream}&key=${YT_API_KEY}`
      )
        .then(res => res.json())
        .then(json => ({ channel: ch, data: json }))
    );

    const results = await Promise.all(requests);

    if (id === fetchId.current) {
      setContents(results);
      setLoading(false);
    }
  }

  useEffect(() => {
    SystemUI.setBackgroundColorAsync('#000');
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadPreferences()
        setPrefsLoaded(true);
      } else {
        router.replace("/");
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!prefsLoaded) return;
    setContents([]);
    getLiveChannels();
  }, [prefsLoaded, selected]);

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
        <View>
        <Dropdown
          style={styles.headerCategorySelect}
          placeholder="Select categories"
          placeholderStyle={{ color: '#fff9e1', fontSize: 14 }}
          selectedTextStyle={{ color: '#fff9e1', fontSize: 14 }}
          data={typedrop}
          labelField="label"
          valueField="value"
          value={selected}
          onChange={item => {setSelected(item.value)}}
          selectedStyle={{ backgroundColor: '#555' }}
          renderInsidePortal={false}
        />    
        </View>
      </View>
      <View style={{width: '100%', height: Dimensions.get('window').height - 140 }}>
        <ScrollView vertical style={styles.contents}>
          <View style={styles.feedContainer}>
            {loading ? (
              <View style={{ alignItems: 'center', marginTop: 40 }}>
                {Platform.OS === 'web' ? (
                  <Image
                    source={require('../../assets/loading.svg')}
                    style={{ width: 180, height: 180 }}
                  />
                ) : (
                  <Image
                    source={require('../../assets/loading.gif')}
                    style={{ width: 180, height: 180 }}
                  />
                )}
              </View>
            ) : contents.length === 0 ? (
              <Text style={{ color: '#ccc', marginTop: 40, textAlign: 'center' }}>
                No live videos found for this region.
              </Text>
            ) : (
              contents.map((item, index) => {
                const ch = item.channel;
                const video = item.data.items?.[0];

                if (!video) return null;

                const title = video.snippet.title;
                const thumbnail =
                  video.snippet.thumbnails?.medium?.url ||
                  video.snippet.thumbnails?.high?.url ||
                  video.snippet.thumbnails?.default?.url;

                return (
                  <Pressable
                    key={index}
                    style={styles.feeds}
                    onPress={() =>
                      router.push({
                        pathname: "../Video",
                        params: {
                          title,
                          thumbnail,
                          videoId: ch.liveStream,
                          channelTitle: ch.channel
                        },
                      })
                    }
                  >
                    <Image source={{ uri: thumbnail }} style={styles.feedThumbnail} />
                    <Text style={styles.feedTitle}>{ch.channel}</Text>
                  </Pressable>
                );
              })
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: "#242835",
  },
  header: {
    backgroundColor: '#071321',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : Platform.OS === 'ios' ? 30 : 0,
    height: 48 + (Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : Platform.OS === 'ios' ? 30 : 0),
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
  },
  logo:{
    margin: 12,
    marginBottom: 6,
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
  headerCategorySelect: {
    backgroundColor: '#2f3445',
    padding: 4,
    paddingLeft: 8,
    borderRadius: 6,
    width: 140,
    alignSelf: Platform.OS === 'web' ? 'flex-start' : 'auto',
    margin: 12,
    marginBottom: 6,
    cursor: 'pointer',
  },
  contentTypeSelector:{
    flexDirection: 'row',
    backgroundColor: '#071321',
    borderBottomWidth: 2,
    borderBottomColor: '#757fa1',
    paddingBottom: 3,
    paddingLeft: 5,
    paddingRight: 5,
  },
  contentType:{
    padding: 3,
    backgroundColor: '#444b64ff',
    borderWidth: 2,
    borderColor: '#757fa1',
    margin: 5,
    borderRadius: 6,
    height: 26,
    alignItems: 'center'
  },
  contentTypeText:{
    color: '#fff9e1',
    fontSize: 12,
  },
  activeContentType: {
    backgroundColor: '#1f253bff',
    borderWidth: 3,
    borderColor: '#c22c36ff',
    padding: 4,
    paddingRight: 5,
    height: 32,
    marginRight: 3,
    marginLeft: 3,
  },
  activeContentTypeText: {
    color: '#fff9e1',
    fontSize: 13,
    fontWeight: '700',
  },
  feedContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 2,
  },
  feeds: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 150,   // min width
    backgroundColor: '#2f3445',
    borderRadius: 10,
    margin: 6,
    overflow: 'hidden',
  },
  feedThumbnail: {
    width: '100%',
    height: 120,
    backgroundColor: '#1a1d27',
  },
  feedTitle: {
    color: '#fff9e1',
    padding: 8,
    fontSize: 13,
    fontWeight: '500',
  },

})

export default live