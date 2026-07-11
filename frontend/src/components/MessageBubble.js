import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

function StatusTicks({ status }) {
  if (status === 'read') return <Text style={styles.ticksRead}>✓✓</Text>;
  if (status === 'delivered') return <Text style={styles.ticksGrey}>✓✓</Text>;
  return <Text style={styles.ticksGrey}>✓</Text>; // sent
}

export default function MessageBubble({ message, isOwn }) {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={[styles.bubble, isOwn ? styles.own : styles.other]}>
      {!isOwn && <Text style={styles.sender}>{message.sender}</Text>}
      <Text style={styles.text}>{message.text}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.time}>{time}</Text>
        {isOwn && <StatusTicks status={message.status} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '75%',
    padding: 10,
    borderRadius: 12,
    marginVertical: 4,
    marginHorizontal: 10,
  },
  own: {
    backgroundColor: '#DCF8C6',
    alignSelf: 'flex-end',
  },
  other: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  sender: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
    marginBottom: 2,
  },
  text: {
    fontSize: 15,
    color: '#000',
  },
  metaRow: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  time: {
    fontSize: 10,
    color: '#999',
    marginRight: 4,
  },
  ticksGrey: {
    fontSize: 11,
    color: '#999',
  },
  ticksRead: {
    fontSize: 11,
    color: '#4FC3F7',
  },
});