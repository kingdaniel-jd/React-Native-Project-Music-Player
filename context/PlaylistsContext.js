import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const PlaylistsContext = createContext();

export const usePlaylists = () => useContext(PlaylistsContext);

export const PlaylistsProvider = ({ children }) => {
  const { user } = useAuth();
  const [allPlaylists, setAllPlaylists] = useState({}); // { userId: { playlistName: [songs] } }
  const [isLoading, setIsLoading] = useState(true);

  // Load playlists from storage on initial mount
  useEffect(() => {
    const loadPlaylists = async () => {
      try {
        const savedPlaylists = await AsyncStorage.getItem('userPlaylists');
        if (savedPlaylists) {
          setAllPlaylists(JSON.parse(savedPlaylists));
        }
      } catch (error) {
        console.error('Error loading playlists:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadPlaylists();
  }, []);

  // Save playlists whenever they change
  useEffect(() => {
    const savePlaylists = async () => {
      try {
        await AsyncStorage.setItem('userPlaylists', JSON.stringify(allPlaylists));
      } catch (error) {
        console.error('Error saving playlists:', error);
      }
    };
    
    if (!isLoading) {
      savePlaylists();
    }
  }, [allPlaylists, isLoading]);

  const getCurrentUserPlaylists = () => {
    if (!user) return {};
    return allPlaylists[user.id] || {};
  };

  const addPlaylist = (name) => {
    if (!user) return false;
    if (!name) return false;
    
    const userPlaylists = getCurrentUserPlaylists();
    if (userPlaylists[name]) return false;
    
    setAllPlaylists(prev => ({
      ...prev,
      [user.id]: {
        ...userPlaylists,
        [name]: []
      }
    }));
    
    return true;
  };

  const addSongToPlaylist = (playlistName, song) => {
    if (!user) return false;
    
    const userPlaylists = getCurrentUserPlaylists();
    if (!userPlaylists[playlistName]) return false;
    
    const playlistSongs = [...userPlaylists[playlistName]];
    if (!playlistSongs.find(s => s.id === song.id)) {
      playlistSongs.push(song);
    }
    
    setAllPlaylists(prev => ({
      ...prev,
      [user.id]: {
        ...userPlaylists,
        [playlistName]: playlistSongs
      }
    }));
    
    return true;
  };

  const removeSongFromPlaylist = (playlistName, songId) => {
    if (!user) return false;
    
    const userPlaylists = getCurrentUserPlaylists();
    if (!userPlaylists[playlistName]) return false;
    
    const filteredSongs = userPlaylists[playlistName].filter(song => song.id !== songId);
    
    setAllPlaylists(prev => ({
      ...prev,
      [user.id]: {
        ...userPlaylists,
        [playlistName]: filteredSongs
      }
    }));
    
    return true;
  };

  const deletePlaylist = (playlistName) => {
    if (!user) return false;
    
    const userPlaylists = getCurrentUserPlaylists();
    if (!userPlaylists[playlistName]) return false;
    
    const updatedPlaylists = { ...userPlaylists };
    delete updatedPlaylists[playlistName];
    
    setAllPlaylists(prev => ({
      ...prev,
      [user.id]: updatedPlaylists
    }));
    
    return true;
  };

  const getPlaylists = () => {
    if (!user) return [];
    const userPlaylists = getCurrentUserPlaylists();
    return Object.keys(userPlaylists);
  };

  const getSongsInPlaylist = (name) => {
    if (!user) return [];
    const userPlaylists = getCurrentUserPlaylists();
    return userPlaylists[name] || [];
  };

  return (
    <PlaylistsContext.Provider value={{
      addPlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      deletePlaylist,
      getPlaylists,
      getSongsInPlaylist,
      isLoading
    }}>
      {children}
    </PlaylistsContext.Provider>
  );
};