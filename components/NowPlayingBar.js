import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Modal, Pressable, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../context/AudioContext';

export default function NowPlayingBar() {
  const {
    currentSong,
    isPlaying,
    togglePlayPause,
    playbackPosition,
    playbackDuration,
    seekToPosition
  } = useAudio();

  const [detailsVisible, setDetailsVisible] = useState(false);

  if (!currentSong) return null;

  const formatTime = (milliseconds) => {
    if (!milliseconds) return '0:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  const progress = playbackDuration ? playbackPosition / playbackDuration : 0;

  return (
    <>
      <TouchableOpacity onPress={() => setDetailsVisible(true)} style={styles.playBar}>
        <View style={styles.playBarContent}>
          <View style={styles.songInfo}>
            <Image source={currentSong.image} style={styles.playingImage} />
            <Text style={styles.playingTitle} numberOfLines={1}>{currentSong.title}</Text>
          </View>
          <TouchableOpacity onPress={togglePlayPause}>
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={30} color="#000358" />
          </TouchableOpacity>
        </View>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
        </View>
      </TouchableOpacity>

      <Modal visible={detailsVisible} transparent animationType="slide">
        <Pressable style={styles.overlay} onPress={() => setDetailsVisible(false)} />
        <View style={styles.songDetailsContainer}>
          <Image source={currentSong.image} style={styles.songDetailsImage} />
          <View style={styles.songDetailsContent}>
            <Text style={styles.songTitleDetails}>{currentSong.title}</Text>
            <Text style={styles.songAuthorDetails}>{currentSong.author}</Text>
          </View>
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={0}
            maximumValue={playbackDuration || 1}
            value={playbackPosition}
            minimumTrackTintColor="#000358"
            maximumTrackTintColor="#ccc"
            onSlidingComplete={seekToPosition}
          />
          <View style={styles.timestamps}>
            <Text style={styles.timestamp}>{formatTime(playbackPosition)}</Text>
            <Text style={styles.timestamp}>{formatTime(playbackDuration)}</Text>
          </View>
          <TouchableOpacity onPress={togglePlayPause} style={styles.modalPlayPauseButton}>
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={40} color="#000358" />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  playBar: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    zIndex: 10,
  },
  playBarContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  songInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playingImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 10,
  },
  playingTitle: {
    fontSize: 16,
    color: '#000358',
    maxWidth: 200,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#000358',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 15,
  },
  songDetailsContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 550,
    backgroundColor: '#000358',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 20,
  },
  songDetailsImage: {
    width: '100%',
    height: 250,
    borderRadius: 15,
    marginBottom: 15,
  },
  songDetailsContent: {
    alignItems: 'center',
    marginBottom: 10,
  },
  songTitleDetails: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  songAuthorDetails: {
    fontSize: 14,
    color: '#e1effc',
    textAlign: 'center',
  },
  timestamps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
    marginTop: -10,
  },
  timestamp: {
    fontSize: 12,
    color: '#e1effc',
  },
  modalPlayPauseButton: {
    marginTop: 20,
    alignSelf: 'center',
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 50,
  },
});
