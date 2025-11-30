import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert, Platform, Animated, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBlobUtil from 'react-native-blob-util';
import LinearGradient from 'react-native-linear-gradient';
 interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: string;
}

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const [downloadProgress, setDownloadProgress] = useState<Map<string, number>>(new Map());
  const [downloadingSongs, setDownloadingSongs] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const spinValue = new Animated.Value(0);

  const songs: Song[] = [
    { id: '1', title: 'Improv for Evil', artist: 'Brian Boyko', url: 'https://freepd.com/music/Improv%20for%20Evil.mp3', duration: '0:58' },
    { id: '2', title: 'Ambush in Rattlesnake Gulch', artist: 'Brian Boyko', url: 'https://freepd.com/music/Ambush%20in%20Rattlesnake%20Gulch.mp3', duration: '10:14' },
    { id: '3', title: 'Sun Up Gunned Down', artist: 'Bryan Teoh', url: 'https://freepd.com/music/Sun%20Up%20Gunned%20Down.mp3', duration: '1:27' },
    { id: '4', title: 'Murder On The Bayou', artist: 'Bryan Teoh', url: 'https://freepd.com/music/Murder%20On%20The%20Bayou.mp3', duration: '2:08' },
    { id: '5', title: 'Gotta Keep On Movin', artist: 'Bryan Teoh', url: 'https://freepd.com/music/Gotta%20Keep%20On%20Movin.mp3', duration: '2:24' },
    { id: '6', title: 'Drop Point', artist: 'Bryan Teoh', url: 'https://freepd.com/music/Drop%20Point.mp3', duration: '3:04' },
    { id: '7', title: 'Finally See The Light', artist: 'Bryan Teoh', url: 'https://freepd.com/music/Finally%20See%20The%20Light.mp3', duration: '3:21' },
    { id: '8', title: 'River Meditation', artist: 'Jason Shaw', url: 'https://freepd.com/music/River%20Meditation.mp3', duration: '2:47' },
    { id: '9', title: 'Sunday Dub', artist: 'Kevin MacLeod', url: 'https://freepd.com/music/Sunday%20Dub.mp3', duration: '3:29' },
    { id: '10', title: 'Burning Trapezoid of Fire', artist: 'Kevin MacLeod', url: 'https://freepd.com/music/Burning%20Trapezoid%20of%20Fire.mp3', duration: '4:01' },
    { id: '11', title: 'Him', artist: 'Karan Aujla', url: 'https://hq.mrpunjab.pro/128kb/81978/Him%20-%20Karan%20Aujla%20(Mr-Punjab.Com).mp3', duration: '3:11' },
  ];
  const startSpinAnimation = () => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  };

  const stopSpinAnimation = () => {
    spinValue.setValue(0);
  };

  const downloadSong = async (song: Song) => {
    try {
      setDownloadingSongs(prev => new Set(prev.add(song.id)));
      startSpinAnimation();
      setDownloadProgress(prev => new Map(prev.set(song.id, 0))); // Initialize progress to 0

      const { config, fs } = ReactNativeBlobUtil;
      const downloads = fs.dirs.DownloadDir + '/AudioBook';
      await fs.mkdir(downloads).catch(() => {}); // Ensure directory exists
      const fileName = `${song.title.replace(/[^a-zA-Z0-9]/g, '_')}.mp3`;
      const filePath = `${downloads}/${fileName}`;

      const configOptions = {
        fileCache: true,
        path: filePath,
        progress: (received, total) => {
          if (total > 0) {
            const progress = Math.round((received / total) * 100);
            setDownloadProgress(prev => new Map(prev.set(song.id, progress)));
          }
        },
      };

      const res = await config(configOptions).fetch('GET', song.url);
      console.log('Download complete:', res.path());

      // Reset progress after completion
      setDownloadProgress(prev => {
        const newMap = new Map(prev);
        newMap.delete(song.id);
        return newMap;
      });

      setDownloadingSongs(prev => {
        const newSet = new Set(prev);
        newSet.delete(song.id);
        return newSet;
      });
      stopSpinAnimation();

      // Save to AsyncStorage for offline access
      const storedSongs = await AsyncStorage.getItem('downloadedSongs');
      const downloadsList = storedSongs ? JSON.parse(storedSongs) : [];
      downloadsList.push({ ...song, localPath: filePath });
      await AsyncStorage.setItem('downloadedSongs', JSON.stringify(downloadsList));

      Alert.alert('Download Complete', `${song.title} has been downloaded to ${downloads}.`);
    } catch (error) {
      console.error('Download failed:', error);
      // Reset progress on failure
      setDownloadProgress(prev => {
        const newMap = new Map(prev);
        newMap.delete(song.id);
        return newMap;
      });
      setDownloadingSongs(prev => {
        const newSet = new Set(prev);
        newSet.delete(song.id);
        return newSet;
      });
      stopSpinAnimation();
      Alert.alert('Download Failed', `Unable to download the song. Error: ${error.message || 'Unknown error'}`);
    }
  };

  const filteredSongs = songs.filter(song =>
    song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderItem = ({ item, index }: { item: Song; index: number }) => {
    const progress = downloadProgress.get(item.id);
    const isDownloading = downloadingSongs.has(item.id);
    const spin = spinValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    const isHighlighted = searchQuery && (
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.artist.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <Animated.View style={[styles.item, { opacity: new Animated.Value(1), transform: [{ scale: new Animated.Value(1) }] }]}>
        <Text style={[styles.title, isHighlighted && styles.highlightedText]}>{item.title}</Text>
        <Text style={styles.duration}>{item.duration}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Player', { song: item, isOffline: false })}>
          <Animated.View style={[styles.iconBackground, { transform: [{ scale: new Animated.Value(1) }] }]}>
            <Text style={styles.iconText}>▶️</Text>
          </Animated.View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => downloadSong(item)} disabled={isDownloading}>
          <View style={[styles.iconBackground, isDownloading && styles.downloadingBackground]}>
            <Animated.Text
              style={[
                styles.iconText,
                isDownloading && { transform: [{ rotate: spin }] },
              ]}
            >
              {isDownloading ? '⏳' : '⬇️'}
            </Animated.Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };
  return (
    <LinearGradient colors={['#C71585', '#4B0082']} style={styles.container}>
      <TouchableOpacity style={styles.hamburger} onPress={() => navigation.navigate('DownloadedAudios')}>
        <View style={styles.iconBackground}>
          <Text style={styles.iconText}>☰</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.welcomeDesign}>
        <Text style={styles.welcomeText}>Welcome to Audio Book</Text>
        <Text style={styles.subText}>Discover Amazing Stories & Adventures</Text>
        <View style={styles.decorativeLine} />
        <View style={styles.musicNotes}>
          <Text style={styles.note}>♪</Text>
          <Text style={styles.note}>♫</Text>
          <Text style={styles.note}>♪</Text>
        </View>
      </View>
      <TextInput
        style={styles.searchInput}
        placeholder="Search by title or artist..."
        placeholderTextColor="rgba(255, 255, 255, 0.7)"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      <Text style={styles.header}>Audio List</Text>
      <FlatList data={filteredSongs} renderItem={renderItem} keyExtractor={(item) => `${item.id}-${item.title}`} showsVerticalScrollIndicator={true} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  hamburger: { position: 'absolute', top: 20, left: 20, zIndex: 1 },
  header: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 10 },
  welcomeDesign: { alignItems: 'center', marginTop: 60, marginBottom: 30 },

  welcomeText: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 10 },
  subText: { fontSize: 16, color: 'white', textAlign: 'center' },
  decorativeLine: { width: 100, height: 3, backgroundColor: 'white', marginTop: 10, borderRadius: 2 },
  musicNotes: { flexDirection: 'row', justifyContent: 'center', marginTop: 15 },
  note: { fontSize: 24, color: 'white', marginHorizontal: 5 },
  searchInput: { height: 40, borderColor: 'white', borderWidth: 1, borderRadius: 5, paddingHorizontal: 10, color: 'white', marginBottom: 10 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: 'white', padding: 10, borderRadius: 5, backgroundColor: 'rgba(226, 21, 123, 0.1)' },
  title: { flex: 1, fontSize: 16, color: 'white' },
  highlightedText: { backgroundColor: 'yellow', color: 'black' },
  duration: { marginRight: 10, color: 'white' },
  icon: { width: 30, height: 30, marginLeft: 10 },
  iconBackground: { backgroundColor: '#C71585', borderRadius: 15, padding: 5 },
  downloadingBackground: { borderWidth: 2, borderColor: 'white' },
  iconText: { fontSize: 20, color: 'white' },
  progressContainer: { position: 'absolute', right: 50, width: 100, height: 20, backgroundColor: '#e0e0e0', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  progressBar: { height: '100%', backgroundColor: '#FFB6C1', borderRadius: 10, position: 'absolute', left: 0 },
  progressText: { color: 'black', fontSize: 12, fontWeight: 'bold' },
});

export default HomeScreen;