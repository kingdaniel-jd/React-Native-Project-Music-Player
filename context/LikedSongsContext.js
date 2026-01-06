import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const LikedSongsContext = createContext();

export const useLikedSongs = () => useContext(LikedSongsContext);

export const LikedSongsProvider = ({ children }) => {
  const { user } = useAuth();
  const [likedSongsMap, setLikedSongsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadLikedSongs = async () => {
      try {
        const stored = await AsyncStorage.getItem('likedSongsMap');
        if (stored) setLikedSongsMap(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to load liked songs:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadLikedSongs();
  }, []);

  const saveToStorage = async (map) => {
    try {
      await AsyncStorage.setItem('likedSongsMap', JSON.stringify(map));
    } catch (error) {
      console.error('Failed to save liked songs:', error);
    }
  };

  const addLikedSong = (song) => {
    if (!user) return;
    setLikedSongsMap(prev => {
      const current = prev[user.id] || [];
      if (current.find(s => s.id === song.id)) return prev;
      const updated = [...current, song];
      const newMap = { ...prev, [user.id]: updated };
      saveToStorage(newMap);
      return newMap;
    });
  };

  const removeLikedSong = (songId) => {
    if (!user) return;
    setLikedSongsMap(prev => {
      const current = prev[user.id] || [];
      const updated = current.filter(song => song.id !== songId);
      const newMap = { ...prev, [user.id]: updated };
      saveToStorage(newMap);
      return newMap;
    });
  };

  const isSongLiked = (songId) => {
    return (likedSongsMap[user?.id] || []).some(song => song.id === songId);
  };

  const toggleLikeSong = (song) => {
    if (!user) return false;
    if (isSongLiked(song.id)) {
      removeLikedSong(song.id);
      return false;
    } else {
      addLikedSong(song);
      return true;
    }
  };

  return (
    <LikedSongsContext.Provider
      value={{
        likedSongs: likedSongsMap[user?.id] || [],
        addLikedSong,
        removeLikedSong,
        isSongLiked,
        toggleLikeSong,
        isLoading,
      }}
    >
      {children}
    </LikedSongsContext.Provider>
  );
};
