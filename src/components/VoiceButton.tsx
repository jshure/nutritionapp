import React from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Text, View } from '@/components/Themed';
import type { VoiceInputState } from '../types';

interface VoiceButtonProps {
  state: VoiceInputState;
  onStart: () => void;
  onStop: () => void;
}

const STATE_LABELS: Record<VoiceInputState, string> = {
  idle: 'Tap to speak',
  recording: 'Listening... Tap to stop',
  transcribing: 'Transcribing...',
  parsing: 'Analyzing...',
  clarifying: 'Need more info',
  looking_up: 'Looking up nutrition...',
  done: 'Tap to log another',
  error: 'Tap to try again',
};

export function VoiceButton({ state, onStart, onStop }: VoiceButtonProps) {
  const isRecording = state === 'recording';
  const isProcessing = ['transcribing', 'parsing', 'looking_up'].includes(state);
  const canTap = !isProcessing && state !== 'clarifying';

  const handlePress = () => {
    if (!canTap) return;
    if (isRecording) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          isRecording && styles.recording,
          isProcessing && styles.processing,
        ]}
        onPress={handlePress}
        disabled={!canTap}
        activeOpacity={0.7}
      >
        {isProcessing ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <Text style={styles.icon}>{isRecording ? '⏹' : '🎙'}</Text>
        )}
      </TouchableOpacity>
      <Text style={styles.label}>{STATE_LABELS[state]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  button: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#4A90D9',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  recording: {
    backgroundColor: '#E74C3C',
  },
  processing: {
    backgroundColor: '#95A5A6',
  },
  icon: {
    fontSize: 40,
  },
  label: {
    fontSize: 16,
    opacity: 0.7,
  },
});
