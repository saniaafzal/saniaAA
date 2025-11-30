import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import TrackPlayer, { Event, State, useTrackPlayerEvents } from 'react-native-track-player';
import LinearGradient from 'react-native-linear-gradient';
import voice from '@react-native-voice/voice';
import { addTrack, playTrack, pauseTrack, skipToNext, skipToPrevious, seekTo, getPosition, getDuration } from '../../trackplayer';

interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: string;
  localPath?: string;
}

const parseDuration = (dur: string): number => {
  const [min, sec] = dur.split(':').map(Number);
  return min * 60 + sec;
};

const PlayScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { song, isOffline }: { song: Song; isOffline: boolean } = route.params as any;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const soundRef = useRef<Sound | null>(null);

  useEffect(() => {
    const setupTrack = async () => {
      const track = {
        id: song.id,
        url: isOffline && song.localPath ? song.localPath : song.url,
        title: song.title,
        artist: song.artist,
        duration: parseDuration(song.duration),
      };
      await addTrack(track);
      const dur = await getDuration();
      setDuration(dur);
    };

    setupTrack();

    return () => {
      // Cleanup if needed
    };
  }, [song, isOffline]);

  const togglePlayPause = async () => {
    if (isPlaying) {
      await pauseTrack();
    } else {
      await playTrack();
    }
  };

  const seekToPosition = async (time: number) => {
    await seekTo(time);
    setCurrentTime(time);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  useTrackPlayerEvents([Event.PlaybackState], async (event) => {
    if (event.type === Event.PlaybackState) {
      setIsPlaying(event.state === State.Playing);
    }
  });

  useEffect(() => {
    const updatePosition = async () => {
      const position = await getPosition();
      setCurrentTime(position);
    };

    const interval = setInterval(updatePosition, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <LinearGradient colors={['#C71585', '#4B0082']} style={styles.container}>
      <View style={styles.topSection}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.songInfo}>
          <Text style={styles.nowPlayingLabel}>Now Playing</Text>
          <Text style={styles.title}>{song.title}</Text>
          <Text style={styles.artist}>{song.artist}</Text>
          <View style={styles.decorativeLine} />
        </View>
      </View>

      <View style={styles.bottomSection}>
        <View style={styles.controls}>
          <TouchableOpacity style={styles.nextButton}>
            <Text style={styles.nextText}>⏮️</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => seekTo(Math.max(0, currentTime - 10))}>
            <Text style={styles.controlText}>⏪</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={togglePlayPause} style={styles.playButton}>
            <View style={styles.iconBackground}>
              <Text style={styles.playText}>{isPlaying ? '⏸️' : '▶️'}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => seekTo(Math.min(duration, currentTime + 10))}>
            <Text style={styles.controlText}>⏩</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.nextButton}>
            <Text style={styles.nextText}>⏭️</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progress, { width: `${(currentTime / duration) * 100}%` }]} />
          </View>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>

        <View style={styles.musicNotesBottom}>
          <Text style={styles.noteBottom}>♪</Text>
          <Text style={styles.noteBottom}>♫</Text>
          <Text style={styles.noteBottom}>♪</Text>
        </View>
      </View>

      {/* 3D Animation Elements */}
      <View style={styles.animationContainer}>
        <View style={styles.floatingNote}>
          <Text style={styles.floatingNoteText}>♪</Text>
        </View>
        <View style={styles.floatingNote}>
          <Text style={styles.floatingNoteText}>♫</Text>
        </View>
        <View style={styles.floatingNote}>
          <Text style={styles.floatingNoteText}>♪</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 50,
  },
  backButton: {
    marginBottom: 20,
  },
  backText: {
    fontSize: 18,
    color: 'white',
  },
  songInfo: {
    alignItems: 'center',
    marginBottom: 40,
  },
  nowPlayingLabel: {
    fontSize: 16,
    color: 'white',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  artist: {
    fontSize: 20,
    color: 'white',
    textAlign: 'center',
  },
  decorativeLine: {
    width: 120,
    height: 4,
    backgroundColor: 'white',
    marginTop: 15,
    borderRadius: 2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  controlText: {
    fontSize: 30,
    marginHorizontal: 20,
    color: 'white',
  },
  playButton: {
    backgroundColor: 'white',
    borderRadius: 50,
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 20,
  },
  playText: {
    fontSize: 40,
    color: '#C71585',
  },
  icon: {
    width: 30,
    height: 30,
  },
  iconBackground: { backgroundColor: '#C71585', borderRadius: 15, padding: 5 },
  nextButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  nextText: {
    fontSize: 24,
    color: '#C71585',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  timeText: {
    fontSize: 16,
    color: 'white',
    marginHorizontal: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(199, 21, 133, 0.3)',
    borderRadius: 3,
  },
  progress: {
    height: '100%',
    backgroundColor: '#C71585',
    borderRadius: 3,
  },
  musicNotesBottom: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  noteBottom: {
    fontSize: 20,
    color: 'white',
    marginHorizontal: 8,
  },
  animationContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  floatingNote: {
    position: 'absolute',
  },
  floatingNoteText: {
    fontSize: 50,
    color: 'rgba(255, 255, 255, 0.7)',
    textShadowColor: '#C71585',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
  },
});

export default PlayScreen;
