import TrackPlayer, { Track } from 'react-native-track-player';

export const setupTrackPlayer = async () => {
  await TrackPlayer.setupPlayer();
  await TrackPlayer.updateOptions({
    stopWithApp: true,
    capabilities: [
      TrackPlayer.CAPABILITY_PLAY,
      TrackPlayer.CAPABILITY_PAUSE,
      TrackPlayer.CAPABILITY_SKIP_TO_NEXT,
      TrackPlayer.CAPABILITY_SKIP_TO_PREVIOUS,
      TrackPlayer.CAPABILITY_SEEK_TO,
    ],
    compactCapabilities: [
      TrackPlayer.CAPABILITY_PLAY,
      TrackPlayer.CAPABILITY_PAUSE,
    ],
  });
};

export const addTrack = async (track: Track) => {
  await TrackPlayer.add(track);
};

export const playTrack = async () => {
  await TrackPlayer.play();
};

export const pauseTrack = async () => {
  await TrackPlayer.pause();
};

export const skipToNext = async () => {
  await TrackPlayer.skipToNext();
};

export const skipToPrevious = async () => {
  await TrackPlayer.skipToPrevious();
};

export const seekTo = async (position: number) => {
  await TrackPlayer.seekTo(position);
};

export const getCurrentTrack = async () => {
  return await TrackPlayer.getCurrentTrack();
};

export const getPosition = async () => {
  return await TrackPlayer.getPosition();
};

export const getDuration = async () => {
  return await TrackPlayer.getDuration();
};
