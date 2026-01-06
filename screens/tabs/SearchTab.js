import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput, ScrollView, Pressable, Dimensions, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudio } from '../../context/AudioContext'; // Audio context
import { useLikedSongs } from '../../context/LikedSongsContext'; // Add LikedSongs context
import { usePlaylists } from '../../context/PlaylistsContext'; // Add Playlists context
import { useAuth } from '../../context/AuthContext';


export default function SearchTab() {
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
    playPreviousSong
  } = useAudio();
  
  const { isSongLiked, toggleLikeSong } = useLikedSongs(); // Import from context
  const { addSongToPlaylist, getPlaylists } = usePlaylists(); // Import from context
  const { user } = useAuth();


  const [searchQuery, setSearchQuery] = useState('');
  const [isSongDetailsVisible, setIsSongDetailsVisible] = useState(false);
  const [isHeartActive, setIsHeartActive] = useState(false);
  const [isAddToPlaylistModalVisible, setIsAddToPlaylistModalVisible] = useState(false); // Add state for playlist modal
  const screenWidth = Dimensions.get('window').width;
  
  // Create refs to store measured widths
  const miniProgressBarRef = useRef(null);
  const detailProgressBarRef = useRef(null);

  const renderProfileImage = () => {
    if (user?.profilePic) {
      return <Image source={user.profilePic} style={styles.profileImage} />;
    } else {
      return (
        <View style={[styles.profileImage, { backgroundColor: '#000358', justifyContent: 'center', alignItems: 'center', marginTop:"30" }]}>
          <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
            {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
          </Text>
        </View>
      );
    }
  };
  

  // Use the specific song list provided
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
  
  // Song list ref for next/previous functionality
  const songListRef = useRef(songs);

  // Update heart active state based on context when currentSong changes
  React.useEffect(() => {
    if (currentSong) {
      setIsHeartActive(isSongLiked(currentSong.id));
    }
  }, [currentSong, isSongLiked]);

  const handleSongPress = (song) => {
    playSong(song);  // Play song globally via context
  };

  // Filter songs by title OR author
  const filteredSongs = searchQuery.trim() === '' 
    ? songs 
    : songs.filter(song => {
        const query = searchQuery.toLowerCase();
        return song.title.toLowerCase().includes(query) || 
               song.author.toLowerCase().includes(query);
      });

  // Calculate progress
  const progress = playbackDuration > 0 ? (playbackPosition / playbackDuration) * 100 : 0;

  // Format time (mm:ss)
  const formatTime = (milliseconds) => {
    if (!milliseconds) return '0:00';
    
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    
    return `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  };
  
  // PlayBar click handler
  const handlePlayBarClick = () => {
    setIsSongDetailsVisible(!isSongDetailsVisible);
  };
  
  // Close song details modal
  const handleOutsideClick = () => {
    setIsSongDetailsVisible(false);
  };
  
  // Toggle heart/like feature
  const toggleHeart = () => {
    if (currentSong) {
      const newStatus = toggleLikeSong(currentSong);
      setIsHeartActive(newStatus);
    }
  };
  
  // Add to playlist handler
  const handleAddToPlaylist = () => {
    setIsAddToPlaylistModalVisible(true);
  };
  
  // Play next random song
  const playRandomSong = () => {
    const allSongs = songListRef.current;
    if (allSongs.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * allSongs.length);
    playSong(allSongs[randomIndex]);
  };
  
  // Handle seek - reusing the same implementation from HomeTab
  const handleSeek = (event, containerWidth) => {
    try {
      if (!playbackDuration || !containerWidth) {
        console.warn('Missing required values:', { playbackDuration, containerWidth });
        return;
      }

      // Use clientX for web and nativeEvent.locationX for native
      let touchX;
      
      // Get touch position relative to the container
      if (event.nativeEvent.clientX !== undefined) {
        // Web environment - need to calculate position relative to target
        const rect = event.currentTarget.getBoundingClientRect();
        touchX = event.nativeEvent.clientX - rect.left;  
      } else if (event.nativeEvent.locationX !== undefined) {
        // Native environment
        touchX = event.nativeEvent.locationX;
      } else {
        console.warn('Could not determine touch position');
        return;
      }
      
      // Log the touch position for debugging
      console.log('Touch position:', { touchX, containerWidth });
      
      // Make sure the touch position is within bounds
      const clampedX = Math.max(0, Math.min(touchX, containerWidth));
      
      // Calculate the percentage of the touch position relative to the container width
      const percentage = clampedX / containerWidth;
      
      // Calculate the position in milliseconds
      const position = Math.floor(percentage * playbackDuration);
      
      console.log('Calculated position:', { percentage, position, playbackDuration });
      
      // Call the seek function
      seekToPosition(position);
    } catch (error) {
      console.error('Error in handleSeek:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
      {renderProfileImage()}

        <Text style={styles.searchText}>Search</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search by song title or artist..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <Ionicons name="search" size={20} color="#000358" style={styles.searchIcon} />
      </View>

      {/* Search Results */}
      <ScrollView style={styles.musicList}>
        {filteredSongs.map((song, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.musicCard} 
            onPress={() => handleSongPress(song)}
          >
            <Image source={song.image} style={styles.cardImage} />
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitle}>{song.title}</Text>
              <Text style={styles.cardAuthor}>{song.author}</Text>
            </View>
          </TouchableOpacity>
        ))}
        
        {filteredSongs.length === 0 && (
          <View style={styles.noResultsContainer}>
            <Ionicons name="search-outline" size={50} color="#cccccc" />
            <Text style={styles.noResultsText}>No songs found</Text>
            <Text style={styles.noResultsSubText}>Try searching for another song or artist</Text>
          </View>
        )}
      </ScrollView>

      {/* Now Playing Bar */}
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
            
            {/* Using Pressable for better touch handling */}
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
              {/* Add to playlist button */}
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
              {/* Using Pressable for better touch handling */}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom:'0'
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    marginBottom:'35',
  },
  searchText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000358',
  },
  searchContainer: {
    position: 'relative',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingLeft: 40,
    paddingVertical: 10,
    fontSize: 16,
    color: '#000358',
  },
  searchIcon: {
    position: 'absolute',
    left: 10,
    top: 12,
  },
  musicList: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 120, 
  },
  musicCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 60,
    borderRadius: 12,
    marginBottom: 10,
    paddingHorizontal: 10,
    // Updated shadow props for web compatibility
    boxShadow: '0px 2px 5px rgba(0, 0, 0, 0.1)',
    // Keep elevation for Android
    elevation: 3,
  },
  cardImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 10,
  },
  cardTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000358',
  },
  cardAuthor: {
    fontSize: 12,
    color: '#666',
  },
  noResultsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 10,
  },
  noResultsSubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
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
  },
  playingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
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
  // Added styles for song details modal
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
  progressBarContainerDetail: {
    width: '100%',
    marginTop: 30,
    paddingVertical: 15, // Increased touch area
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