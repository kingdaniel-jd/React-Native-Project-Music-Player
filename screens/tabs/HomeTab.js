import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Pressable, Dimensions, Modal, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../../context/AudioContext';
import { useLikedSongs } from '../../context/LikedSongsContext';
import { usePlaylists } from '../../context/PlaylistsContext';
import { useAuth } from '../../context/AuthContext'; // <-- ADDED

export default function HomeTab() {
  const navigation = useNavigation();
  const { 
    sound, 
    currentSong, 
    isPlaying, 
    playSong, 
    stopCurrentSong, 
    togglePlayPause,
    playbackPosition, 
    playbackDuration,
    seekToPosition,
    playPreviousSong,
  } = useAudio();

  const { isSongLiked, toggleLikeSong } = useLikedSongs();
  const { addSongToPlaylist, getPlaylists } = usePlaylists();
  const { user } = useAuth(); // <-- ADDED

  const [filter, setFilter] = useState('all');
  const [isSongDetailsVisible, setIsSongDetailsVisible] = useState(false);
  const [isHeartActive, setIsHeartActive] = useState(false);
  const [isAddToPlaylistModalVisible, setIsAddToPlaylistModalVisible] = useState(false);
  const songListRef = useRef([]);
  const playlistNames = getPlaylists();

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
  

  // My songs
  const songs = [
    { 
      id: 1, 
      title: 'Midnight Dreams', 
      author: 'Luna Echo', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 2, 
      title: 'This Love', 
      author: 'Maroon 5', 
      image: require('../../assets/maroon5thislove.jpg'), 
      audio: require('../../assets/audio/thislove.mp3') 
    },
    { 
      id: 3, 
      title: 'City Lights', 
      author: 'Urban Beats', 
      image: require('../../assets/citylights.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 4, 
      title: 'B.E.D', 
      author: 'Kanye', 
      image: require('../../assets/bed.jpg'), 
      audio: require('../../assets/audio/B.E.D..mp3') 
    },
    { 
      id: 5, 
      title: 'Confident', 
      author: 'Justin Bieber', 
      image: require('../../assets/confident.png'), 
      audio: require('../../assets/audio/Confident.mp3') 
    },
    { 
      id: 6, 
      title: 'Passionfruit', 
      author: 'Drake', 
      image: require('../../assets/drake.jpg'), 
      audio: require('../../assets/audio/Drake - Passionfruit (Lyrics).mp3') 
    },
    { 
      id: 7, 
      title: 'Flatline', 
      author: 'Justin Bieber', 
      image: require('../../assets/flatline.jpg'), 
      audio: require('../../assets/audio/Flatline.mp3') 
    },
    { 
      id: 8, 
      title: 'Godspeed', 
      author: 'Frank Ocean', 
      image: require('../../assets/frankoceangodspeed.jpg'), 
      audio: require('../../assets/audio/Frank Ocean - Godspeed.mp3') 
    },
    { 
      id: 9, 
      title: 'Get you', 
      author: 'Daniel Caesar', 
      image: require('../../assets/getyou.jpg'), 
      audio: require('../../assets/audio/Get You (feat. Kali Uchis).mp3') 
    },
    { 
      id: 10, 
      title: 'Heart Break Anniversary', 
      author: 'Giveon', 
      image: require('../../assets/givheart.jpg'), 
      audio: require('../../assets/audio/GIVĒON - Heartbreak Anniversary (Lyrics).mp3') 
    },
    { 
      id: 11, 
      title: 'Twenties', 
      author: 'Giveon', 
      image: require('../../assets/givtwenties.jpg'), 
      audio: require('../../assets/audio/GIVEON - TWENTIES (Lyrics).mp3') 
    },
    { 
      id: 12, 
      title: 'Chest Pain', 
      author: 'Malcolm', 
      image: require('../../assets/malcomchest.jpg'), 
      audio: require('../../assets/audio/Malcolm Todd - Chest Pain (Lyrics).mp3') 
    },
    { 
      id: 13, 
      title: 'Winter Frost', 
      author: 'Ice Crystal', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 14, 
      title: 'Autumn Leaves', 
      author: 'Fall Harmony', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 15, 
      title: 'Spring Blossom', 
      author: 'New Growth', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 16, 
      title: 'Urban Jungle', 
      author: 'Concrete Beats', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 17, 
      title: 'Zen Garden', 
      author: 'Peaceful Mind', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 18, 
      title: 'Golden Hour', 
      author: 'Sunset Melody', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 19, 
      title: 'Celestial Bodies', 
      author: 'Astral Project', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    },
    { 
      id: 20, 
      title: 'Neon Lights', 
      author: 'City Nights', 
      image: require('../../assets/midnightdreams.jpg'), 
      audio: require('../../assets/audio/sample.mp3') 
    }
  ];

  // Update song lists to include author
  const playlists = [
    { title: 'Chill Vibes', image: require('../../assets/midnightdreams.jpg') },
    { title: 'Workout Hits', image: require('../../assets/midnightdreams.jpg') },
    { title: 'Rainy', image: require('../../assets/midnightdreams.jpg') },
    { title: 'Study Session', image: require('../../assets/midnightdreams.jpg') },
  ];

  const recentSongs = [
    { title: 'Obsessed - Jason', author: "Example Author", image: require('../../assets/midnightdreams.jpg'), audio: require('../../assets/audio/sample.mp3') },
    { title: 'Dilaw - Maki', author: "Example Author", image: require('../../assets/midnightdreams.jpg'), audio: require('../../assets/audio/sample.mp3') },
    { title: 'NOKIA - Drake', author: "Example Author", image: require('../../assets/midnightdreams.jpg'), audio: require('../../assets/audio/sample.mp3') },
  ];

  // Combine all songs into one reference list for next/previous functionality
  useEffect(() => {
    songListRef.current = [...songs, ...recentSongs];
  }, []);

  useEffect(() => {
    if (sound) {
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          playRandomSong();
        }
      });
    }
  }, [sound]);

  useEffect(() => {
    if (currentSong) {
      setIsHeartActive(isSongLiked(currentSong.id));
    }
  }, [currentSong, isSongLiked]);

  const handleSongPress = (song) => {
    playSong(song);
  };

  const handlePlayPause = () => {
    togglePlayPause();
  };

  const progress = playbackDuration > 0 ? (playbackPosition / playbackDuration) * 100 : 0;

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
    const allSongs = songListRef.current;
    if (allSongs.length === 0) return;
    const randomIndex = Math.floor(Math.random() * allSongs.length);
    playSong(allSongs[randomIndex]);
  };

  const formatTime = (milliseconds) => {
    if (!milliseconds) return '0:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };

  const miniProgressBarRef = useRef(null);
  const detailProgressBarRef = useRef(null);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            {renderProfileImage()}
          </TouchableOpacity>

          <View style={styles.filterTabs}>
            <TouchableOpacity 
              style={[styles.filterButton, filter === 'all' && styles.activeFilter]} 
              onPress={() => setFilter('all')}
            >
              <Text style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>All</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.filterButton, filter === 'music' && styles.activeFilter]} 
              onPress={() => setFilter('music')}
            >
              <Text style={[styles.filterText, filter === 'music' && styles.activeFilterText]}>Music</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        {filter === 'all' ? (
          <>
            <Text style={styles.sectionTitle}>Explore</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
              {[0, 1, 2, 3].map(columnIndex => (
                <View key={columnIndex} style={styles.column}>
                  {songs.slice(columnIndex * 2, columnIndex * 2 + 2).map((song, index) => (
                    <TouchableOpacity key={index} style={styles.musicCard} onPress={() => handleSongPress(song)}>
                      <Image source={song.image} style={styles.cardImage} />
                      <View style={styles.cardTextContainer}>
                        <Text style={styles.cardTitle}>{song.title}</Text>
                        <Text style={styles.cardAuthor}>{song.author}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
              <TouchableOpacity
                style={[styles.musicCard, styles.exploreMoreCard]} 
                onPress={() => navigation.navigate('Search')}
              >
                <Text style={styles.exploreMoreText}>Explore More</Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Recent Songs */}
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>You might like</Text>
              {recentSongs.map((song, index) => (
                <TouchableOpacity key={index} style={styles.recentItem} onPress={() => handleSongPress(song)}>
                  <Image source={song.image} style={styles.recentImage} />
                  <View>
                    <Text style={styles.songTitle}>{song.title}</Text>
                    <Text style={styles.songAuthor}>{song.author}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* Playlists - Updated section */}
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>Playlists</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                {playlistNames.length === 0 ? (
                  <TouchableOpacity style={styles.playlistCard} onPress={() => navigation.navigate('Library')}>
                    <View style={[styles.playlistImage, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#e1effc' }]}>
                      <Text style={{ fontSize: 36, color: '#000358' }}>+</Text>
                    </View>
                    <Text style={styles.playlistTitle}>Create Playlist</Text>
                  </TouchableOpacity>
                ) : (
                  playlistNames.map((name, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.playlistCard}
                      onPress={() => navigation.navigate('PlaylistDetail', { name })}
                    >
                      <Image source={require('../../assets/midnightdreams.jpg')} style={styles.playlistImage} />
                      <Text style={styles.playlistTitle}>{name}</Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            </View>
          </>
        ) : (
          <View style={styles.musicList}>
            <Text style={styles.sectionTitle}>Music You Might Like</Text>
            <ScrollView>
              {songs.map((song, index) => (
                <TouchableOpacity key={index} style={styles.musicCard} onPress={() => handleSongPress(song)}>
                  <Image source={song.image} style={styles.cardImage} />
                  <View style={styles.cardTextContainer}>
                    <Text style={styles.cardTitle}>{song.title}</Text>
                    <Text style={styles.cardAuthor}>{song.author}</Text>
                  </View>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={[styles.musicCard, styles.exploreMoreCard]} 
                onPress={() => navigation.navigate('Search')}
              >
                <Text style={styles.exploreMoreText}>Explore More</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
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
            <TouchableOpacity onPress={handlePlayPause}>
              <Ionicons name={isPlaying ? "pause" : "play"} size={30} color="#000358" />
            </TouchableOpacity>
          </View>

          {/* Mini Progress Bar - FIXED: Using Pressable for better touch handling */}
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
            
            {/* FIXED: Using Pressable instead of TouchableWithoutFeedback for better touch handling */}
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
            
            {/* FIXED: Progress bar in detail view */}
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
              {/* FIXED: Using Pressable for better touch handling */}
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
                  navigation.navigate('Library');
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
                    addSongToPlaylist(name, currentSong);
                    setIsAddToPlaylistModalVisible(false);
                    Alert.alert("Success", `Added to \"${name}\"`);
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
    paddingTop: 40,
    paddingBottom: 120,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 30,
    marginRight: 10,
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 10,
  },
  filterButton: {
    backgroundColor: '#e1effc',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeFilter: {
    backgroundColor: '#000358',
  },
  filterText: {
    color: '#000358',
    fontWeight: 'bold',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  horizontalScroll: {
    marginBottom: 20,
  },
  column: {
    flexDirection: 'column',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  musicCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    width: 250,
    height: 60,
    borderRadius: 12,
    marginVertical: 5,
    // FIXED: Updated shadow props for web compatibility
    boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
    // Keep elevation for Android
    elevation: 3,
  },
  cardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 8,
    resizeMode: 'cover',
  },
  cardTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    color: '#000358',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardAuthor: {
    color: '#666',
    fontSize: 10,
  },
  recentSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000358',
    marginBottom: 10,
  },
  recentItem: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    // FIXED: Updated shadow props for web compatibility
    boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
    // Keep elevation for Android
    elevation: 3,
  },
  recentImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 10,
    resizeMode: 'cover',
  },
  songTitle: {
    fontSize: 14,
    color: '#000358',
  },
  songAuthor: {
    fontSize: 12,
    color: '#666',
  },
  playlistCard: {
    marginRight: 10,
    alignItems: 'center',
  },
  playlistImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  playlistTitle: {
    textAlign: 'center',
    color: '#000358',
    fontSize: 14,
    marginTop: 5,
  },
  exploreMoreCard: {
    backgroundColor: '#e1effc',
    alignItems: 'center',
    justifyContent: 'center',
    width: 250,
    height: 60,
  },
  exploreMoreText: {
    color: '#000358',
    fontSize: 16,
    fontWeight: 'bold',
  },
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
  // Fixed detail progress bar container styles
  progressBarContainerDetail: {
    width: '100%',
    marginTop: 30,
    paddingVertical: 15, // Increased touch area
  },
  // Added timestamp container style for details view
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