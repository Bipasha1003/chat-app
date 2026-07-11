import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import MessageBubble from '../components/MessageBubble';
import { fetchMessages, sendMessageApi } from '../services/api';
import { getSocket } from '../services/socket';

export default function ChatScreen({ username }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const listRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const socket = getSocket();

    const init = async () => {
      setLoading(true);
      setError(null);
      try {
        const history = await fetchMessages();
        if (!isMounted) return;
        setMessages(history);

        // Retroactively mark older messages from others as read now that
        // this client is actively viewing the chat.
        history.forEach((msg) => {
          if (msg.sender !== username && msg.status !== 'read') {
            socket.emit('messageDelivered', msg.id);
            socket.emit('messageRead', msg.id);
          }
        });
      } catch (err) {
        if (isMounted) {
          setError('Could not load chat history. Check your backend URL and connection.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    init();
    socket.emit('userJoined', username);

    const handleNewMessage = (message) => {
      setMessages((prev) => [...prev, message]);
      if (message.sender !== username) {
        // We received it -> tell the sender it was delivered, then mark read
        // since the chat screen is open and visible.
        socket.emit('messageDelivered', message.id);
        socket.emit('messageRead', message.id);
      }
    };

    const handleStatusUpdate = ({ id, status }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
    };

    const handleTyping = (name) => {
      if (name === username) return;
      setTypingUsers((prev) => (prev.includes(name) ? prev : [...prev, name]));
    };
    const handleStopTyping = (name) => {
      setTypingUsers((prev) => prev.filter((u) => u !== name));
    };
    const handleOnlineUsers = (users) => {
      setOnlineUsers(users.filter((u) => u !== username));
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messageStatusUpdate', handleStatusUpdate);
    socket.on('userTyping', handleTyping);
    socket.on('userStoppedTyping', handleStopTyping);
    socket.on('onlineUsers', handleOnlineUsers);

    return () => {
      isMounted = false;
      socket.off('newMessage', handleNewMessage);
      socket.off('messageStatusUpdate', handleStatusUpdate);
      socket.off('userTyping', handleTyping);
      socket.off('userStoppedTyping', handleStopTyping);
      socket.off('onlineUsers', handleOnlineUsers);
    };
  }, [username]);

  const handleChangeText = (text) => {
    setInput(text);
    const socket = getSocket();
    socket.emit('typing', username);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', username);
    }, 1500);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput('');

    const socket = getSocket();
    socket.emit('stopTyping', username);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    try {
      const saved = await sendMessageApi(username, text);
      setMessages((prev) => [...prev, saved]);
      socket.emit('sendMessage', saved);
    } catch (err) {
      setError('Message failed to send. Try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {onlineUsers.length > 0 && (
        <Text style={styles.onlineText}>Online: {onlineUsers.join(', ')}</Text>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MessageBubble message={item} isOwn={item.sender === username} />
        )}
        onContentSizeChange={() => {
          if (listRef.current) listRef.current.scrollToEnd({ animated: true });
        }}
        contentContainerStyle={{ paddingVertical: 10 }}
      />
      {typingUsers.length > 0 && (
        <Text style={styles.typingText}>
          {typingUsers.join(', ')} {typingUsers.length > 1 ? 'are' : 'is'} typing...
        </Text>
      )}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={handleChangeText}
          placeholder="Type a message..."
          returnKeyType="send"
          onSubmitEditing={handleSend}
          blurOnSubmit={false}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ECE5DD' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: 'red', textAlign: 'center', padding: 6 },
  onlineText: {
    fontSize: 12,
    color: '#555',
    backgroundColor: '#fff',
    padding: 6,
    textAlign: 'center',
  },
  typingText: {
    fontSize: 12,
    color: '#777',
    fontStyle: 'italic',
    paddingHorizontal: 10,
    paddingBottom: 2,
  },
  inputRow: {
    flexDirection: 'row',
    padding: 8,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: '#25D366',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  sendText: { color: '#fff', fontWeight: '600' },
});