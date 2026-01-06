import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../../context/AudioContext';
import { useNavigation } from '@react-navigation/native';

export default function NowPlayingScreen() {
  const { currentSong, isPlaying, playSong, stopCurrentSong } = useAudio();
  const navigation = useNavigation();
  const [isLiked, setIsLiked] = useState(false);

  const handlePlayPause = () => {
    if (isPlaying) {
      stopCurrentSong();
    } else if (currentSong) {
      playSong(currentSong);
    }
  };

  const handleLikePress = () => {
    setIsLiked(!isLiked);

    // if liked, navigate to LikedSongsScreen 
    if (!isLiked) {
      navigation.navigate('LikedSongs');
    }
  };

  if (!currentSong) {
    return null; // if no song isplaying
  }

  return (
    <View style={styles.container}>
      <Image source={currentSong.image} style={styles.albumArt} />
      <Text style={styles.songTitle}>{currentSong.title}</Text>

      <View style={styles.controls}>
        <TouchableOpacity onPress={handleLikePress}>
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={40}
            color={isLiked ? '#e91e63' : '#000'}
            style={{ marginRight: 20 }}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={handlePlayPause}>
          <Ionicons
            name={isPlaying ? 'pause-circle' : 'play-circle'}
            size={70}
            color="#000358"
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eeeeee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  albumArt: {
    width: 300,
    height: 300,
    borderRadius: 15,
    marginBottom: 20,
  },
  songTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000358',
    marginBottom: 30,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
