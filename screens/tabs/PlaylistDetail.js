import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Pressable, Modal, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaylists } from '../../context/PlaylistsContext';
import { useAudio } from '../../context/AudioContext';
import { useLikedSongs } from '../../context/LikedSongsContext';

export default function PlaylistDetail() {
  const route = useRoute();
  const navigation = useNavigation();
  const { name } = route.params;
  const { getSongsInPlaylist, getPlaylists, addSongToPlaylist } = usePlaylists();
  const { isSongLiked, toggleLikeSong } = useLikedSongs();
  const { 
    playSong,
    currentSong,
    isPlaying,
    togglePlayPause,
    playbackPosition,
    playbackDuration,
    seekToPosition,
    playPreviousSong,
  } = useAudio();

  const songs = getSongsInPlaylist(name);
  const [progress, setProgress] = useState(0);
  const miniProgressBarRef = useRef(null);
  const detailProgressBarRef = useRef(null);
  const [isSongDetailsVisible, setIsSongDetailsVisible] = useState(false);
  const [isHeartActive, setIsHeartActive] = useState(false);
  const [isAddToPlaylistModalVisible, setIsAddToPlaylistModalVisible] = useState(false);
  const songListRef = useRef([]);

  // Update song list reference
  useEffect(() => {
    songListRef.current = songs;
  }, [songs]);

  useEffect(() => {
    if (playbackDuration > 0) {
      setProgress((playbackPosition / playbackDuration) * 100);
    }
  }, [playbackPosition, playbackDuration]);

  useEffect(() => {
    if (currentSong) {
      setIsHeartActive(isSongLiked(currentSong.id));
    }
  }, [currentSong, isSongLiked]);

  const formatTime = (milliseconds) => {
    if (!milliseconds) return '0:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  const handleSeek = (event, containerWidth) => {
    try {
      if (!playbackDuration || !containerWidth) return;
      let touchX;
      if (event.nativeEvent.clientX !== undefined) {
        const rect = event.currentTarget.getBoundingClientRect();
        touchX = event.nativeEvent.clientX - rect.left;
      } else if (event.nativeEvent.locationX !== undefined) {
        touchX = event.nativeEvent.locationX;
      } else {
        return;
      }
      const clampedX = Math.max(0, Math.min(touchX, containerWidth));
      const percentage = clampedX / containerWidth;
      const position = Math.floor(percentage * playbackDuration);
      seekToPosition(position);
    } catch (error) {
      console.error('Error in handleSeek:', error);
    }
  };

  const handlePlayBarClick = () => {
    setIsSongDetailsVisible(!isSongDetailsVisible);
  };

  const handleOutsideClick = () => {
    setIsSongDetailsVisible(false);
  };

  const toggleHeart = () => {
    if (currentSong) {
      const newStatus = toggleLikeSong(currentSong);
      setIsHeartActive(newStatus);
    }
  };

  const handleAddToPlaylist = () => {
    setIsAddToPlaylistModalVisible(true);
  };

  const playRandomSong = () => {
    const allSongs = songListRef.current;
    if (allSongs.length === 0) return;
    const randomIndex = Math.floor(Math.random() * allSongs.length);
    playSong(allSongs[randomIndex]);
  };

  return (
    <View style={styles.container}>
      {/* Header with back button and title */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000358" />
        </TouchableOpacity>
        <Text style={styles.title}>{name}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {songs.length === 0 ? (
          <Text style={styles.empty}>No songs in this playlist</Text>
        ) : (
          songs.map((song, index) => (
            <TouchableOpacity key={index} style={styles.songCard} onPress={() => playSong(song)}>
              <Image source={song.image} style={styles.songImage} />
              <View>
                <Text style={styles.songTitle}>{song.title}</Text>
                <Text style={styles.songAuthor}>{song.author}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Bottom Play Bar */}
      {currentSong && (
        <TouchableOpacity 
          style={styles.playBar} 
          onPress={handlePlayBarClick}
        >
          <View style={styles.playBarContent}>
            <View style={styles.songInfo}>
              <Image source={currentSong.image} style={styles.playingImage} />
              <View>
                <Text style={styles.playingTitle} numberOfLines={1}>{currentSong.title}</Text>
                <Text style={styles.playingAuthor} numberOfLines={1}>{currentSong.author}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={togglePlayPause}>
              <Ionicons name={isPlaying ? "pause" : "play"} size={30} color="#000358" />
            </TouchableOpacity>
          </View>

          <View
            style={styles.progressBarContainer}
            ref={ref => miniProgressBarRef.current = ref}
            onLayout={(event) => {
              if (miniProgressBarRef.current) {
                miniProgressBarRef.current.measure((x, y, width) => {
                  if (width) miniProgressBarRef.current.width = width;
                });
              }
            }}
          >
            <View style={styles.miniTimestampContainer}>
              <Text style={styles.miniTimestamp}>{formatTime(playbackPosition)}</Text>
              <Text style={styles.miniTimestamp}>{formatTime(playbackDuration)}</Text>
            </View>
            <Pressable
              style={styles.progressBarBackground}
              onPress={(event) => {
                const width = miniProgressBarRef.current?.width || event.currentTarget.offsetWidth;
                handleSeek(event, width);
              }}
            >
              <View style={[styles.progressBar, { width: `${progress}%` }]} />
            </Pressable>
          </View>
        </TouchableOpacity>
      )}

      {/* Song Details Modal with Overlay */}
      {isSongDetailsVisible && currentSong && (
        <>
          {/* Transparent overlay for clicking outside */}
          <Pressable onPress={handleOutsideClick} style={styles.overlay} />
          
          {/* Song Details Container */}
          <View style={styles.songDetailsContainer}>
            <Image source={currentSong.image} style={styles.songDetailsImage} />
            <View style={styles.songDetailsContent}>
              <View style={styles.songDetailsLeft}>
                <Image source={currentSong.image} style={styles.songDetailsLeftImage} />
              </View>
              <View style={styles.songDetailsCenter}>
                <Text style={styles.songTitleDetails}>{currentSong.title}</Text>
                <Text style={styles.songAuthorDetails}>{currentSong.author}</Text>
              </View>
              <TouchableOpacity style={styles.heartButton} onPress={toggleHeart}>
                <Ionicons 
                  name={isHeartActive ? "heart" : "heart-outline"}
                  size={30} 
                  color={isHeartActive ? "#e1effc" : "rgba(255, 255, 255, 0.7)"} 
                />
              </TouchableOpacity>
              {/* Add-to-playlist button */}
              <TouchableOpacity style={styles.heartButton} onPress={handleAddToPlaylist}>
                <Ionicons name="add" size={30} color="rgba(255, 255, 255, 0.7)" />
              </TouchableOpacity>
            </View>
            
            {/* Progress bar in detail view */}
            <View 
              style={styles.progressBarContainerDetail}
              ref={ref => detailProgressBarRef.current = ref}
              onLayout={(event) => {
                if (detailProgressBarRef.current) {
                  detailProgressBarRef.current.measure((x, y, width, height) => {
                    if (width) {
                      detailProgressBarRef.current.width = width;
                    }
                  });
                }
              }}
            >
              <Pressable
                style={styles.progressBarBackground}
                onPress={(event) => {
                  const width = detailProgressBarRef.current?.width || event.currentTarget.offsetWidth;
                  handleSeek(event, width);
                }}
              >
                <View 
                  style={[
                    styles.progressBar, 
                    { width: `${progress}%` }
                  ]} 
                />
              </Pressable>
            </View>
            
            {/* Timestamps for detail view */}
            <View style={styles.detailTimestampContainer}>
              <Text style={styles.timestamp}>{formatTime(playbackPosition)}</Text>
              <Text style={styles.timestamp}>{formatTime(playbackDuration)}</Text>
            </View>
            
            <View style={styles.controls}>
              <TouchableOpacity style={styles.controlButton} onPress={playPreviousSong}>
                <Ionicons name="play-back" size={30} color="#000358" />
              </TouchableOpacity>
              <TouchableOpacity onPress={togglePlayPause} style={styles.mainControlButton}>
                <Ionicons name={isPlaying ? "pause" : "play"} size={35} color="#000358" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.controlButton} onPress={playRandomSong}>
                <Ionicons name="play-forward" size={30} color="#000358" />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {/* Add-to-Playlist Modal */}
      <Modal
        visible={isAddToPlaylistModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsAddToPlaylistModalVisible(false)}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}
          onPress={() => setIsAddToPlaylistModalVisible(false)}
        >
          <View style={{ backgroundColor: 'white', padding: 20, borderRadius: 10, width: '80%' }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#000358', marginBottom: 10 }}>
              Add to Playlist
            </Text>

            {getPlaylists().length === 0 ? (
              <TouchableOpacity
                onPress={() => {
                  setIsAddToPlaylistModalVisible(false);
                  navigation.navigate('Library');
                }}
              >
                <Text style={{ color: '#000358', fontWeight: 'bold', textAlign: 'center' }}>
                  Make a new playlist
                </Text>
              </TouchableOpacity>
            ) : (
              getPlaylists().map((playlistName, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    addSongToPlaylist(playlistName, currentSong);
                    setIsAddToPlaylistModalVisible(false);
                    Alert.alert("Success", `Added to \"${playlistName}\"`);
                  }}
                  style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' }}
                >
                  <Text style={{ color: '#000358' }}>{playlistName}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eeeeee',
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    marginRight: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000358',
  },
  list: {
    paddingBottom: 100,
  },
  songCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 3,
    boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
  },
  songImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000358',
  },
  songAuthor: {
    fontSize: 12,
    color: '#666',
  },
  empty: {
    color: '#657',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 50,
  },
  playBar: {
    bottom: 20,
    width: '370',
    paddingHorizontal: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingRight:'20',
    marginRight:'10',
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
  playingAuthor: {
    fontSize: 12,
    color: '#666',
    maxWidth: 200,
  },
  progressBarContainer: {
    marginTop: 5,
    padding: 5,
    height: 30,
  },
  miniTimestampContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  miniTimestamp: {
    fontSize: 10,
    color: '#666',
  },
  progressBarBackground: {
    height: 4,
    backgroundColor: '#e1effc',
    borderRadius: 2,
    zIndex: 5,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#000358',
    borderRadius: 2,
  },
  overlay: {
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
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  songDetailsLeft: {
    marginRight: 10,
  },
  songDetailsLeftImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  songDetailsCenter: {
    flex: 1,
  },
  songTitleDetails: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  songAuthorDetails: {
    fontSize: 14,
    color: '#e1effc',
  },
  heartButton: {
    padding: 10,
    borderRadius: 50,
  },
  progressBarContainerDetail: {
    width: '100%',
    marginTop: 30,
    paddingVertical: 15,
  },
  detailTimestampContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 5,
  },
  timestamp: {
    color: '#ffffff',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    gap: 20,
  },
  controlButton: {
    padding: 12,
    borderRadius: 50,
    backgroundColor: '#e1effc',
  },
  mainControlButton: {
    padding: 15,
    borderRadius: 50,
    backgroundColor: '#e1effc',
  },
});