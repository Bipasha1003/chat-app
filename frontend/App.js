import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  SafeAreaView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import ChatScreen from './src/screens/ChatScreen';

export default function App() {
  const [username, setUsername] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const handleEnterChat = () => {
    if (nameInput.trim()) {
      setUsername(nameInput.trim());
      setLoggedIn(true);
    }
  };

  if (!loggedIn) {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar style="dark" />
        <View style={styles.card}>
          <Text style={styles.title}>Enter a username</Text>
          <TextInput
            style={styles.input}
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="e.g. Bipasha"
            returnKeyType="done"
            onSubmitEditing={handleEnterChat}
            autoFocus
          />
          <TouchableOpacity style={styles.button} onPress={handleEnterChat}>
            <Text style={styles.buttonText}>Enter Chat</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <ChatScreen username={username} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  // Caps the width on wide (web) screens; on phone it just fills the padded area.
  card: {
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 360 : '100%',
    alignItems: 'center',
  },
  title: { fontSize: 20, marginBottom: 20, fontWeight: '600' },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#25D366',
    padding: 14,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});