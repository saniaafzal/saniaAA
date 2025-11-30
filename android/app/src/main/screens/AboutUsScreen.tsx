import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const AboutUsScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>About Us</Text>
      <Text style={styles.description}>
        Welcome to AUDIOBOOK! This app is designed to provide an immersive audio experience for book lovers.
        Discover and enjoy a wide collection of audiobooks with our user-friendly interface.
      </Text>
      <Text style={styles.description}>
        Features include:
        - Browse top 10 audiobooks
        - Play and control audio playback
        - Download audiobooks for offline listening
        - Easy navigation between screens
      </Text>
      <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('DownloadedAudios')}>
        <Text style={styles.navText}>Go to Downloaded Audios</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
  },
  backText: {
    fontSize: 18,
    color: 'black',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: 'black',
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 24,
  },
  navButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: 'black',
    borderRadius: 5,
  },
  navText: {
    color: 'white',
    fontSize: 16,
  },
});

export default AboutUsScreen;
