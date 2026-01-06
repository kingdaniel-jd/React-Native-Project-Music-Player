import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, TextInput, Alert, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAudio } from '../../context/AudioContext';
import { usePlaylists } from '../../context/PlaylistsContext';
import { useLikedSongs } from '../../context/LikedSongsContext';
import { useAuth } from '../../context/AuthContext';


export default function LibraryScreen() {
  const navigation = useNavigation();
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
  
  const { playlists, addPlaylist, getPlaylists } = usePlaylists();
  const { toggleLikeSong, isSongLiked } = useLikedSongs();
  const { user } = useAuth();

  
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [isSongDetailsVisible, setIsSongDetailsVisible] = useState(false);
  const [isHeartActive, setIsHeartActive] = useState(false);
  const [isAddToPlaylistModalVisible, setIsAddToPlaylistModalVisible] = useState(false);
  
  const miniProgressBarRef = useRef(null);
  const detailProgressBarRef = useRef(null);

  const handlePlaylistPress = (playlistName) => {
    if (playlistName === 'Liked Songs') {
      navigation.navigate('LikedSongs');
    } else {
      navigation.navigate('PlaylistDetail', { name: playlistName });
    }
  };

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim() === '') {
      Alert.alert('Error', 'Playlist name cannot be empty');
      return;
    }
    const success = addPlaylist(newPlaylistName.trim());
    if (!success) {
      Alert.alert('Error', 'Playlist already exists');
    } else {
      setNewPlaylistName('');
      setIsModalVisible(false);
    }
  };

  const handlePlayPause = () => {
    togglePlayPause();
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

  const playRandomSong = () => {
    // You might want to adjust this function based on your use case
    const allPlaylists = getPlaylists();
    if (allPlaylists.length === 0) return;
    
    // Placeholder for playing a random song from library
    // This would need to be implemented based on your data structure
    Alert.alert("Feature", "Play Random Song feature will be implemented soon");
  };

  const formatTime = (milliseconds) => {
    if (!milliseconds) return '0:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  const progress = playbackDuration > 0 ? (playbackPosition / playbackDuration) * 100 : 0;

  // Update isHeartActive when currentSong changes
  React.useEffect(() => {
    if (currentSong) {
      setIsHeartActive(isSongLiked(currentSong.id));
    }
  }, [currentSong, isSongLiked]);

  const renderProfileImage = () => {
    if (user?.profilePic) {
      return <Image source={user.profilePic} style={styles.profileImage} />;
    } else {
      return (
        <View style={[styles.profileImage, { backgroundColor: '#000358', justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
            {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
          </Text>
        </View>
      );
    }
  };
  

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
        {renderProfileImage()}
        </TouchableOpacity>
        <Text style={styles.libraryText}>Library</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setIsModalVisible(true)}>
          <Ionicons name="add" size={28} color="#000358" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        {['Liked Songs', ...getPlaylists()].map((title, index) => (
          <TouchableOpacity key={index} style={styles.musicCard} onPress={() => handlePlaylistPress(title)}>
            <Image source={require('../../assets/midnightdreams.jpg')} style={styles.cardImage} />
            <Text style={styles.cardTitle}>{title}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={isModalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Playlist</Text>
            <TextInput
              style={styles.input}
              placeholder="Playlist Name"
              placeholderTextColor="#999"
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
            />
            <TouchableOpacity style={styles.createButton} onPress={handleCreatePlaylist}>
              <Text style={styles.createButtonText}>Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Bottom Play Bar - Exact same as in LikedSongsScreen.js */}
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
            <TouchableOpacity onPress={handlePlayPause}>
              <Ionicons name={isPlaying ? "pause" : "play"} size={30} color="#000358" />
            </TouchableOpacity>
          </View>

          {/* Mini Progress Bar */}
          <View 
            style={styles.progressBarContainer}
            ref={ref => miniProgressBarRef.current = ref}
            onLayout={(event) => {
              // Store width in the ref
              if (miniProgressBarRef.current) {
                miniProgressBarRef.current.measure((x, y, width, height) => {
                  if (width) {
                    miniProgressBarRef.current.width = width;
                  }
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
                // Use ref's stored width if available, otherwise get from layout
                const width = miniProgressBarRef.current?.width || event.currentTarget.offsetWidth;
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
                // Store width in the ref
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
                  // Use ref's stored width if available, otherwise get from layout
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
              <TouchableOpacity onPress={handlePlayPause} style={styles.mainControlButton}>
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
                  setIsModalVisible(true);
                }}
              >
                <Text style={{ color: '#000358', fontWeight: 'bold', textAlign: 'center' }}>
                  Make a new playlist
                </Text>
              </TouchableOpacity>
            ) : (
              getPlaylists().map((name, idx) => (
                <TouchableOpacity
                  key={idx}
                  onPress={() => {
                    if (currentSong) {
                      const { addSongToPlaylist } = usePlaylists();
                      addSongToPlaylist(name, currentSong);
                      setIsAddToPlaylistModalVisible(false);
                      Alert.alert("Success", `Added to \"${name}\"`);
                    }
                  }}
                  style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#ccc' }}
                >
                  <Text style={{ color: '#000358' }}>{name}</Text>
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
  },
  scrollArea: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120, 
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 30,
    marginRight: 10,
  },
  libraryText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000358',
    flex: 1,
  },
  addButton: {
    padding: 5,
  },
  musicCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 60,
    borderRadius: 12,
    marginVertical: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    padding: 10,
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },
  cardTitle: {
    flex: 1,
    color: '#000358',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000358',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    color: '#000358',
  },
  createButton: {
    backgroundColor: '#000358',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  // Play bar styles copied from LikedSongsScreen.js
  playBar: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    paddingHorizontal: 10,
    paddingVertical: 0,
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
    resizeMode: 'cover',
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 15,
  },
  songDetailsContainer: {
    position: 'relative', 
    bottom: 0,
    left: 0, // Add this to ensure it's aligned to the left edge
    right: 0, // Add this to ensure it spans the full width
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
    bottom: 10,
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