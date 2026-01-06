import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './screens/LoginScreen';
import MainScreen from './screens/MainScreen';
import { AudioProvider } from './context/AudioContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PlaylistsProvider } from './context/PlaylistsContext';
import { LikedSongsProvider } from './context/LikedSongsContext';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { user } = useAuth();

  return (
    <NavigationContainer key={user ? 'main' : 'auth'}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AudioProvider>
        <LikedSongsProvider>
          <PlaylistsProvider>
            <AppNavigator />
          </PlaylistsProvider>
        </LikedSongsProvider>
      </AudioProvider>
    </AuthProvider>
  );
}
