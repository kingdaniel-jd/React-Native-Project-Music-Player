import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Image } from 'react-native';
import HomeTab from './tabs/HomeTab';
import SearchTab from './tabs/SearchTab';
import LibraryTab from './tabs/LibraryTab';
import ProfileTab from './tabs/ProfileTab';
import LikedSongsScreen from './tabs/LikedSongsScreen';
import PlaylistDetail from './tabs/PlaylistDetail';
import { LikedSongsProvider } from '../context/LikedSongsContext';
import { PlaylistsProvider } from '../context/PlaylistsContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          height: 55,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          borderTopLeftRadius: 5,
          borderTopRightRadius: 5,
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: -15,
          elevation: 10,
          borderTopWidth: 0,
          overflow: 'hidden',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../assets/home.png')}
              style={{ width: 24, height: 24, tintColor: focused ? '#000358' : '#999' }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../assets/search.png')}
              style={{ width: 24, height: 24, tintColor: focused ? '#000358' : '#999' }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../assets/justlibrary.png')}
              style={{ width: 24, height: 24, tintColor: focused ? '#000358' : '#999' }}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image
              source={require('../assets/profile.png')}
              style={{ width: 24, height: 24, tintColor: focused ? '#000358' : '#999' }}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function MainScreen() {
  return (
    <LikedSongsProvider>
      <PlaylistsProvider>
        <Stack.Navigator>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen 
            name="LikedSongs" 
            component={LikedSongsScreen} 
            options={{ 
              headerShown: false, // Hide the default header
              // Make sure bottom tab bar doesn't show on this screen
              tabBarVisible: false
            }} 
          />
          <Stack.Screen 
            name="PlaylistDetail" 
            component={PlaylistDetail} 
            options={{ 
              headerShown: false
            }} 
          />
        </Stack.Navigator>
      </PlaylistsProvider>
    </LikedSongsProvider>
  );
}