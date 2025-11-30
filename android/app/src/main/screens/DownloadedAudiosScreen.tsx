import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import ReactNativeBlobUtil from 'react-native-blob-util';

interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: string;
  localPath?: string;
}

const DownloadedAudiosScreen: React.FC = () => {
  const navigation = useNavigation();
  const [downloadedSongs, setDownloadedSongs] = useState<Song[]>([]);

  useEffect(() => {
    loadDownloadedSongs();
  }, []);

  const loadDownloadedSongs = async () => {
    try {
      const storedSongs = await AsyncStorage.getItem('downloadedSongs');
      if (storedSongs) {
        setDownloadedSongs(JSON.parse(storedSongs));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load downloaded songs');
    }
  };

  const playSong = (song: Song) => {
    navigation.navigate('Player', { song: song, isOffline: true });
  };

  const deleteSong = async (song: Song) => {
    try {
      // Remove from AsyncStorage
      const storedSongs = await AsyncStorage.getItem('downloadedSongs');
      if (storedSongs) {
        let downloadsList = JSON.parse(storedSongs);
        downloadsList = downloadsList.filter((s: Song) => s.id !== song.id);
        await AsyncStorage.setItem('downloadedSongs', JSON.stringify(downloadsList));
        setDownloadedSongs(downloadsList);
      }

      // Optionally delete the file from storage
      if (song.localPath) {
        const { fs } = ReactNativeBlobUtil;
        await fs.unlink(song.localPath);
      }

      Alert.alert('Deleted', `${song.title} has been deleted.`);
    } catch (error) {
      Alert.alert('Error', 'Failed to delete the song');
    }
  };

  const renderItem = ({ item, index }: { item: Song; index: number }) => {
    return (
      <Animated.View style={[styles.item, { opacity: new Animated.Value(1), transform: [{ translateX: new Animated.Value(0) }] }]}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.artist}>{item.artist}</Text>
        <Text style={styles.duration}>{item.duration}</Text>
        <TouchableOpacity onPress={() => playSong(item)}>
          <Animated.View style={[styles.iconBackground, { transform: [{ scale: new Animated.Value(1) }] }]}>
            <Text style={styles.iconText}>▶️</Text>
          </Animated.View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteSong(item)} style={styles.deleteButton}>
          <Text style={styles.deleteText}>🗑️</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.header}>Downloaded Audios</Text>
      {downloadedSongs.length > 0 ? (
        <FlatList
          data={downloadedSongs}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={true}
        />
      ) : (
        <Text style={styles.emptyText}>No downloaded songs yet. Download some from the Home screen!</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#C71585',
  },
  backButton: {
    position: 'absolute',
     top: 20,
    left: 20,
    zIndex: 1,
    backgroundColor: '#C71585',
    padding: 5,
    borderRadius: 5,
  },
  backText: {
    fontSize: 18,
    color: 'white',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    padding: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'white',
  },
  title: {
    flex: 1,
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
  artist: {
    fontSize: 14,
    color: 'white',
    marginRight: 10,
  },
  duration: {
    fontSize: 14,
    color: 'white',
    marginRight: 10,
  },
  icon: {
    width: 30,
    height: 30,
  },
  iconBackground: { backgroundColor: '#C71585', borderRadius: 15, padding: 5 },
  iconText: { fontSize: 20, color: 'white' },
  deleteButton: {
    marginLeft: 10,
    backgroundColor: '#C71585',
    padding: 5,
    borderRadius: 5,
  },
  deleteText: {
    fontSize: 20,
    color: 'white',
  },
  emptyText: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default DownloadedAudiosScreen;
