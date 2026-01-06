import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';

const AudioContext = createContext();

export const useAudio = () => useContext(AudioContext);

export const AudioProvider = ({ children }) => {
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  
  // Add song history tracking
  const songHistoryRef = useRef([]);
  const currentSongIndexRef = useRef(-1);
  
  // Add status update interval ref
  const statusUpdateIntervalRef = useRef(null);

  // Setup regular status updates when playing
  const setupStatusUpdateInterval = async (currentSound) => {
    // Clear any existing interval
    if (statusUpdateIntervalRef.current) {
      clearInterval(statusUpdateIntervalRef.current);
    }
    
    // Set new interval to update position every 500ms while playing
    statusUpdateIntervalRef.current = setInterval(async () => {
      if (currentSound) {
        try {
          const status = await currentSound.getStatusAsync();
          if (status.isLoaded && status.isPlaying) {
            setPlaybackPosition(status.positionMillis);
            setPlaybackDuration(status.durationMillis);
          }
        } catch (error) {
          console.error('Error getting audio status:', error);
        }
      }
    }, 500);
  };

  const playSong = async (song, addToHistory = true) => {
    try {
      if (currentSong?.title === song.title) {
        // If same song, just resume
        if (sound) {
          const status = await sound.getStatusAsync();
          if (!status.isPlaying) {
            await sound.playAsync();
            setIsPlaying(true);
            setupStatusUpdateInterval(sound);
          }
        }
        return;
      }

      // New song
      if (sound) {
        // Clear interval before unloading
        if (statusUpdateIntervalRef.current) {
          clearInterval(statusUpdateIntervalRef.current);
        }
        await sound.unloadAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync(
        song.audio,
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      setSound(newSound);
      setCurrentSong(song);
      setIsPlaying(true);
      
      // Get initial duration
      const initialStatus = await newSound.getStatusAsync();
      if (initialStatus.isLoaded) {
        setPlaybackDuration(initialStatus.durationMillis);
      }
      
      // Setup status update interval
      setupStatusUpdateInterval(newSound);

      // Update song history
      if (addToHistory) {
        // Remove any "future" songs if we're playing from middle of history
        if (currentSongIndexRef.current < songHistoryRef.current.length - 1) {
          songHistoryRef.current = songHistoryRef.current.slice(0, currentSongIndexRef.current + 1);
        }
        
        // Add current song to history
        songHistoryRef.current.push(song);
        currentSongIndexRef.current = songHistoryRef.current.length - 1;
      }
    } catch (error) {
      console.error('Error playing the song:', error);
    }
  };

  // Callback for playback status updates
  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setPlaybackPosition(status.positionMillis);
      setPlaybackDuration(status.durationMillis);
      
      if (status.didJustFinish) {
        setIsPlaying(false);
        // Clear interval when song finishes
        if (statusUpdateIntervalRef.current) {
          clearInterval(statusUpdateIntervalRef.current);
        }
      }
    }
  };

  // FIXED: Enhanced seekToPosition function for better error handling and web compatibility
  const seekToPosition = async (positionMillis) => {
    try {
      if (!sound) {
        console.warn('Cannot seek: No sound is loaded');
        return;
      }
      
      if (playbackDuration <= 0) {
        console.warn('Cannot seek: Invalid playback duration');
        return;
      }
      
      // Check if positionMillis is a valid number
      if (positionMillis === undefined || positionMillis === null || 
          isNaN(positionMillis) || !isFinite(positionMillis)) {
        console.warn('Invalid position value:', positionMillis);
        return;
      }
      
      // Ensure positionMillis is within valid range
      const clampedPosition = Math.max(0, Math.min(positionMillis, playbackDuration));
      
      console.log('Seeking to position:', clampedPosition, 'ms');
      
      // Update state first for immediate UI feedback
      setPlaybackPosition(clampedPosition);
      
      // Then apply to the sound object
      await sound.setPositionAsync(clampedPosition);
      
      // Get status after seeking to ensure accuracy
      const status = await sound.getStatusAsync();
      if (status.isLoaded) {
        setPlaybackPosition(status.positionMillis);
      }
    } catch (error) {
      console.error('Error seeking to position:', error);
    }
  };

  // Play previous song from history
  const playPreviousSong = async () => {
    try {
      // Check if we have a previous song in history
      if (currentSongIndexRef.current > 0) {
        const previousIndex = currentSongIndexRef.current - 1;
        const previousSong = songHistoryRef.current[previousIndex];
        currentSongIndexRef.current = previousIndex;
        
        // Play without adding to history to avoid duplicates
        await playSong(previousSong, false);
      }
      // If no previous song, do nothing (per requirements)
    } catch (error) {
      console.error('Error playing previous song:', error);
    }
  };

  // Modified stopCurrentSong to accept a parameter that prevents position reset
  const stopCurrentSong = async (resetPosition = true) => {
    try {
      if (sound) {
        // Clear interval when stopping
        if (statusUpdateIntervalRef.current) {
          clearInterval(statusUpdateIntervalRef.current);
        }
        
        if (resetPosition) {
          // Stop and reset position
          await sound.stopAsync();
          setPlaybackPosition(0);
        } else {
          // Just pause without resetting position
          await sound.pauseAsync();
        }
        setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error stopping the song:', error);
    }
  };

  const togglePlayPause = async () => {
    try {
      if (sound) {
        const status = await sound.getStatusAsync();
        if (status.isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
          // Clear interval when pausing
          if (statusUpdateIntervalRef.current) {
            clearInterval(statusUpdateIntervalRef.current);
          }
        } else {
          await sound.playAsync();
          setIsPlaying(true);
          // Restart interval when playing
          setupStatusUpdateInterval(sound);
        }
      }
    } catch (error) {
      console.error('Error toggling play/pause:', error);
    }
  };

  useEffect(() => {
    // Setup Audio mode
    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: true,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
      } catch (error) {
        console.error('Failed to set audio mode:', error);
      }
    };
    
    setupAudio();
    
    // Cleanup function
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
      
      if (statusUpdateIntervalRef.current) {
        clearInterval(statusUpdateIntervalRef.current);
      }
    };
  }, []);

  return (
    <AudioContext.Provider
      value={{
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
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};