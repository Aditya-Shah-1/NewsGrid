import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, Image, StyleSheet, Platform, Pressable, ScrollView } from "react-native";
import { YT_API_KEY } from './api_keys.js'

export default function VideoScreen() {
  const { title, thumbnail, playlistID } = useLocalSearchParams();
  const router = useRouter();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadVideos() {
  try {
    const res = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=20&playlistId=${playlistID}&key=${YT_API_KEY}`
    );
    const json = await res.json();
    setVideos(json.items || []);
    } catch (err) {
        console.error("Failed to load videos:", err);
    } finally {
        setLoading(false);
    }
  }

  useEffect(() => {
    loadVideos();
  }, [playlistID]);

  return (
    <View style={styles.container}>
    <ScrollView vertical>
    <View style={{alignItems: 'center'}}><Text style={styles.channelName}>{title}</Text></View>
    <View style={styles.grid}>
        {videos.map((v, i) => {
        const vid = v.contentDetails.videoId;
        const thumb = v.snippet.thumbnails.medium.url;
        const title = v.snippet.title;

        return (
            <Pressable
                key={i}
                style={styles.card}
                onPress={() =>
                    router.push({
                    pathname: "./Video",
                    params: { videoId: vid, title },
                    })
                }
                >
                <Image source={{ uri: thumb }} style={styles.thumb} />
                <Text style={styles.cardTitle} numberOfLines={2}>{title}</Text>
            </Pressable>
        );
        })}
    </View>
    </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#242835",
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 2,
  },
  thumb: {
    width: '100%',
    height: 120,
    backgroundColor: '#1a1d27',
  },
  cardTitle: {
    color: '#fff9e1',
    padding: 8,
    fontSize: 13,
    fontWeight: '500',
  },
  card:{
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 150,   // min width
    backgroundColor: '#2f3445',
    borderRadius: 10,
    margin: 6,
    overflow: 'hidden',
  },
  channelName:{
    color: '#fff9e1',
    fontSize: 30,
    fontWeight: '600'
  }
});
