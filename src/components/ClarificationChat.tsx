import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';

interface ClarificationChatProps {
  question: string;
  onSubmit: (answer: string) => void;
}

export function ClarificationChat({ question, onSubmit }: ClarificationChatProps) {
  const [answer, setAnswer] = useState('');

  const handleSubmit = () => {
    if (answer.trim()) {
      onSubmit(answer.trim());
      setAnswer('');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.questionBubble}>
        <Text style={styles.questionText}>{question}</Text>
      </View>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={answer}
          onChangeText={setAnswer}
          placeholder="Type your answer..."
          placeholderTextColor="#999"
          onSubmitEditing={handleSubmit}
          returnKeyType="send"
          autoFocus
        />
        <TouchableOpacity
          style={[styles.sendButton, !answer.trim() && styles.sendDisabled]}
          onPress={handleSubmit}
          disabled={!answer.trim()}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingHorizontal: 16,
  },
  questionBubble: {
    backgroundColor: '#E8F0FE',
    borderRadius: 16,
    padding: 14,
    alignSelf: 'flex-start',
    maxWidth: '85%',
  },
  questionText: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 22,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#FFF',
    color: '#1A1A1A',
  },
  sendButton: {
    backgroundColor: '#4A90D9',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  sendDisabled: {
    opacity: 0.5,
  },
  sendText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 15,
  },
});
