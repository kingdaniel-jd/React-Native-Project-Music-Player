import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const isLoggingOut = useRef(false);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const savedUsers = await AsyncStorage.getItem('users');
        if (savedUsers) {
          setUsers(JSON.parse(savedUsers));
        }

        const currentUser = await AsyncStorage.getItem('currentUser');
        if (currentUser) {
          setUser(JSON.parse(currentUser));
        }
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUsers();
  }, []);

  useEffect(() => {
    const saveUsers = async () => {
      try {
        await AsyncStorage.setItem('users', JSON.stringify(users));
      } catch (error) {
        console.error('Error saving users:', error);
      }
    };

    if (users.length > 0 && !isLoading) {
      saveUsers();
    }
  }, [users, isLoading]);

  useEffect(() => {
    const saveCurrentUser = async () => {
      try {
        if (isLoggingOut.current) return;
        console.log("AuthContext effect: user changed", user);
        if (user) {
          await AsyncStorage.setItem('currentUser', JSON.stringify(user));
        } else {
          await AsyncStorage.removeItem('currentUser');
        }
      } catch (error) {
        console.error('Error saving current user:', error);
      }
    };

    if (!isLoading) {
      saveCurrentUser();
    }
  }, [user, isLoading]);

  const register = async (username, password) => {
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return false;
    }

    const newUser = {
      id: Date.now().toString(),
      username,
      password,
      createdAt: new Date().toISOString()
    };

    setUsers(prevUsers => [...prevUsers, newUser]);
    setUser(newUser);
    return true;
  };

  const login = async (username, password) => {
    const foundUser = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (foundUser) {
      setUser(foundUser);
      return true;
    }

    return false;
  };

  const logout = async () => {
    try {
      console.log("Logout triggered");
      isLoggingOut.current = true;
      await AsyncStorage.removeItem('currentUser');
      console.log("Cleared AsyncStorage, setting user to null");
      setUser(null);
      setTimeout(() => { isLoggingOut.current = false; }, 500);
      return true;
    } catch (error) {
      console.error('Error during logout:', error);
      isLoggingOut.current = false;
      return false;
    }
  };

  const updateUser = async (updates) => {
    if (!user) return false;

    const updatedUser = { ...user, ...updates };

    setUsers(prevUsers =>
      prevUsers.map(u => u.id === user.id ? updatedUser : u)
    );

    setUser(updatedUser);
    return true;
  };

  const deleteAccount = async () => {
    if (!user) return false;

    setUsers(prevUsers => prevUsers.filter(u => u.id !== user.id));
    setUser(null);
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        isLoading,
        register,
        login,
        logout,
        updateUser,
        deleteAccount
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
