import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { View, Text, Image, StyleSheet, Platform, ScrollView } from "react-native";

export default function VideoScreen() {
  const { title, videoId, channelTitle, publishedAt } = useLocalSearchParams();
  const [YoutubePlayer, setYoutubePlayer] = useState(null);

  useEffect(() => {
    if (Platform.OS !== "web") {
      import("react-native-youtube-iframe").then((mod) => {
        setYoutubePlayer(() => mod.default);
      });
    }
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView  vertical>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.videoWrapper}>
          {Platform.OS === "web" ? (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}`}
              style={{
                width: "100%",
                height: "100%",
                border: 0,
                borderRadius: 10,
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : YoutubePlayer ? (
            <YoutubePlayer
              height={'100%'}
              width = {'100%'}
              videoId={videoId}
              play={true}
              webViewStyle={{ borderRadius: 10 }}
              style={{ flex: 1 }}
            />
          ) : (
              <View style={{ alignItems: 'center'}}>
                {Platform.OS === 'web' ? (
                  <Image
                    source={require('../assets/loading.svg')}
                    style={{ width: 180, height: 180 }}
                  />
                ) : (
                  <Image
                    source={require('../assets/loading.gif')}
                    style={{ width: 180, height: 180 }}
                  />
                )}
              </View>
          )}
        </View>
        
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#242835", padding: 16 },
  thumbnail: { width: "100%", height: 200, borderRadius: 10 },
  title: { color: "#fff9e1", fontSize: 18, marginTop: 12, fontWeight: "600" },
  meta: { color: "#ccc", marginTop: 4 },
  videoWrapper: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 20,
  },
});
