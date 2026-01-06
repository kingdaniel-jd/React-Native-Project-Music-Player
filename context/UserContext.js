import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const UserContext = createContext();

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState([]);

  // Load users and current user on initial mount
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const savedUsers = await AsyncStorage.getItem('users');
        const currentUserId = await AsyncStorage.getItem('currentUserId');
        
        const parsedUsers = savedUsers ? JSON.parse(savedUsers) : [];
        setUsers(parsedUsers);
        
        if (currentUserId) {
          const user = parsedUsers.find(u => u.id === currentUserId);
          setCurrentUser(user || null);
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadUserData();
  }, []);

  // Save users whenever the array changes
  useEffect(() => {
    const saveUsers = async () => {
      try {
        await AsyncStorage.setItem('users', JSON.stringify(users));
      } catch (error) {
        console.error('Error saving users:', error);
      }
    };
    
    if (users.length > 0) {
      saveUsers();
    }
  }, [users]);

  // Save current user ID whenever it changes
  useEffect(() => {
    const saveCurrentUser = async () => {
      try {
        if (currentUser) {
          await AsyncStorage.setItem('currentUserId', currentUser.id);
        } else {
          await AsyncStorage.removeItem('currentUserId');
        }
      } catch (error) {
        console.error('Error saving current user:', error);
      }
    };
    
    if (!isLoading) {
      saveCurrentUser();
    }
  }, [currentUser, isLoading]);

  const registerUser = (username, profilePic = null) => {
    // Check if username already exists
    if (users.some(user => user.username === username)) {
      return { success: false, message: 'Username already exists' };
    }
    
    const newUser = {
      id: Date.now().toString(),
      username,
      profilePic: profilePic || require('../assets/profilepic.jpg'),
      createdAt: new Date().toISOString()
    };
    
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    
    return { success: true, user: newUser };
  };

  const loginUser = (username) => {
    const user = users.find(u => u.username === username);
    if (user) {
      setCurrentUser(user);
      return { success: true, user };
    }
    return { success: false, message: 'User not found' };
  };

  const logoutUser = () => {
    setCurrentUser(null);
  };

  const updateUserProfile = (updates) => {
    if (!currentUser) return { success: false, message: 'No user logged in' };
    
    const updatedUser = { ...currentUser, ...updates };
    
    setUsers(prev => 
      prev.map(user => user.id === currentUser.id ? updatedUser : user)
    );
    
    setCurrentUser(updatedUser);
    return { success: true, user: updatedUser };
  };

  return (
    <UserContext.Provider value={{
      currentUser,
      users,
      isLoading,
      registerUser,
      loginUser,
      logoutUser,
      updateUserProfile
    }}>
      {children}
    </UserContext.Provider>
  );
};