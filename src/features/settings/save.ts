import { Alert } from 'react-native';

/** Runs a write and says so if it did not happen, for example on a full phone. True when saved. */
export function attempt(write: () => void): boolean {
  try {
    write();
    return true;
  } catch (error) {
    Alert.alert('Not saved', error instanceof Error ? error.message : String(error));
    return false;
  }
}
