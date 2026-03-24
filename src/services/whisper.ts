import { OPENAI_API_URL } from '../utils/constants';
import { getRecordingFileExtension } from './audio';

const API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

export async function transcribeAudio(audioUri: string): Promise<string> {
  if (!API_KEY) {
    throw new Error('OpenAI API key not configured. Set EXPO_PUBLIC_OPENAI_API_KEY in your .env file.');
  }

  const ext = getRecordingFileExtension();

  // Use React Native's FormData which supports file URIs directly
  const formData = new FormData();
  formData.append('file', {
    uri: audioUri,
    type: `audio/${ext}`,
    name: `recording.${ext}`,
  } as unknown as Blob);
  formData.append('model', 'whisper-1');
  formData.append('language', 'en');

  const response = await fetch(`${OPENAI_API_URL}/audio/transcriptions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Whisper API error: ${errorBody}`);
  }

  const result = await response.json();
  return result.text;
}
