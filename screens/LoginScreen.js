import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
  SafeAreaView,
  KeyboardAvoidingView,
  ScrollView,
  Alert
} from 'react-native';
import logo from '../assets/horizon.png';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const { login, register, users } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);


  useEffect(() => {
    // Reset form when switching modes
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setError('');
  }, [isRegisterMode]);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    try {
      const success = await login(username, password);
      if (!success) {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    }
  };

  const handleRegister = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const success = await register(username, password);
      if (!success) {
        setError('Username already exists');
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    }
  };

  const handleQuickLogin = async (user) => {
    try {
      const success = await login(user.username, user.password);
      if (!success) {
        setError('Quick login failed. Please try manual login.');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    }
  };


  return (
    <SafeAreaView style={styles.background}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollView}
          keyboardShouldPersistTaps="handled"
        >
          <Image source={logo} style={styles.logo} resizeMode="contain" />

          <View style={styles.container}>
            <Text style={styles.title}>
              {isRegisterMode ? 'Create Account' : 'Welcome Back'}
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                placeholder="Username"
                placeholderTextColor="#000358"
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <TextInput
                placeholder="Password"
                placeholderTextColor="#000358"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
              />

              {isRegisterMode && (
                <TextInput
                  placeholder="Confirm Password"
                  placeholderTextColor="#000358"
                  secureTextEntry
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
              )}

              {error !== '' && <Text style={styles.errorText}>{error}</Text>}
            </View>

            {isRegisterMode ? (
              <TouchableOpacity style={styles.loginButton} onPress={handleRegister}>
                <Text style={styles.loginButtonText}>Register</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                <Text style={styles.loginButtonText}>Login</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={styles.registerButton} 
              onPress={() => setIsRegisterMode(!isRegisterMode)}
            >
              <Text style={styles.registerText}>
                {isRegisterMode 
                  ? 'Already have an account? Login' 
                  : "Don't have an account? Register"}
              </Text>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#eeeeee',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: Platform.OS === 'ios' ? 20 : 60,
    paddingBottom: 20,
  },
  logo: {
    width: width * 0.4,
    height: width * 0.4,
    maxWidth: 180,
    maxHeight: 180,
    marginBottom: 20,
  },
  container: {
    backgroundColor: '#ffffff',
    width: Platform.OS === 'web' ? (width > 1024 ? '50%' : '80%') : '90%',
    maxWidth: 500,
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 5,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#000358',
    marginBottom: 20,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 20,
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#e1effc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#e1effc',
    color: '#000358',
    marginBottom: 15,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: -10,
    marginBottom: 10,
  },
  loginButton: {
    backgroundColor: '#000358',
    width: '100%',
    height: 50,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerButton: {
    marginTop: 5,
    marginBottom: 15,
  },
  registerText: {
    color: '#000358',
    fontSize: 14,
  },
  recentUsersSection: {
    width: '100%',
    marginTop: 10,
  },
  recentUsersToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  recentUsersText: {
    color: '#000358',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 5,
  },
  recentUsersList: {
    width: '100%',
    marginTop: 10,
  },
  recentUserItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e1effc',
  },
  profileCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#000358',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  profileInitial: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  recentUsername: {
    color: '#000358',
    fontSize: 14,
  },
});