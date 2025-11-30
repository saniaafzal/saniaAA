import  React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import HomeScreen from './android/app/src/main/screens/Home';
import PlayScreen from './android/app/src/main/screens/PlayScreen';
import DownloadedAudiosScreen from './android/app/src/main/screens/DownloadedAudiosScreen';


interface Song {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: string;
  localPath?: string;
}

type RootStackParamList = {
  Welcome: undefined;
  Home: undefined;
  AboutUs: undefined;
  DownloadedAudios: undefined;
  Player: { song: Song; isOffline: boolean };
};

// Create the stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

// Welcome Screen Component
const WelcomeScreen: React.FC = ({ navigation }) => {
  return (
    <LinearGradient colors={['#C71585', '#4B0082']} style={styles.container}>
      <View style={styles.topIcons}>
        <Text style={styles.musicIcon}>🎵</Text>
        <Text style={styles.musicIcon}>🎧</Text>
        <Text style={styles.musicIcon}>🎼</Text>
      </View>
      <View style={styles.welcomeDesign}>
        <View style={styles.graphicsContainer}>
          <Text style={styles.star}>⭐</Text>
          <Text style={styles.musicIconSmall}>🎶</Text>
        </View>
        <Text style={styles.welcomeText}>Welcome to Audio Book</Text>
        <Text style={styles.subText}>Discover Amazing Stories & Adventures</Text>
        <View style={styles.decorativeLine} />
        <View style={styles.musicNotes}>
          <Text style={styles.note}>♪</Text>
          <Text style={styles.note}>♫</Text>
          <Text style={styles.note}>♪</Text>
        </View>
        <View style={styles.graphicsContainer}>
          <Text style={styles.musicIconSmall}>🎸</Text>
          <Text style={styles.star}>⭐</Text>
          <Text style={styles.musicIconSmall}>🥁</Text>
        </View>
      </View>
      <View style={styles.bottomIcons}>
        <Text style={styles.musicIcon}>🎤</Text>
        <Text style={styles.musicIcon}>🔊</Text>
      </View>
      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.buttonText}>NEXT</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};
// Main App Component
const App: React.FC = () => {
  useEffect(() => {
    const initializeTrackPlayer = async () => {
      await setupTrackPlayer();
      TrackPlayer.registerPlaybackService(() => PlaybackService);
    };
    initializeTrackPlayer();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Welcome">
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="DownloadedAudios" component={DownloadedAudiosScreen} />
          <Stack.Screen name="Player" component={PlayScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageContainer: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 200,
    height: 200,
    tintColor: 'white',
    resizeMode: 'contain',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'black',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    alignItems: 'flex-end',
  },
  button: {
    backgroundColor: '#C71585',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  welcomeDesign: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  subText: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
  },
  decorativeLine: {
    width: 100,
    height: 3,
    backgroundColor: 'white',
    marginTop: 10,
    borderRadius: 2,
  },
  musicNotes: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 15,
  },
  note: {
    fontSize: 24,
    color: 'white',
    marginHorizontal: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  graphicsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  decorativeIcon: {
    width: 40,
    height: 40,
    tintColor: 'white',
    marginHorizontal: 10,
  },
  star: {
    fontSize: 30,
    color: 'white',
    marginHorizontal: 10,
  },
  topIcons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 50,
    marginBottom: 20,
  },
  bottomIcons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  musicIcon: {
    fontSize: 40,
    color: 'white',
  },
  musicIconSmall: {
    fontSize: 25,
    color: 'white',
    marginHorizontal: 10,
  },
});

export default App;




