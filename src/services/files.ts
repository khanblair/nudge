import { Directory, File } from 'expo-file-system';

/** The folder picked in Android's own picker, or null when it was closed. Access survives a restart. */
export async function pickFolder(): Promise<string | null> {
  try {
    return (await Directory.pickDirectoryAsync()).uri;
  } catch (error) {
    if (String(error).includes('cancelled')) return null;
    throw error;
  }
}

export type PickedText = { text: string } | { tooLarge: true } | null;

export async function pickTextFile(maxBytes: number): Promise<PickedText> {
  const picked = await File.pickFileAsync();
  if (picked.canceled) return null;
  // Checked before reading, so a huge file is never loaded.
  if ((picked.result.size ?? 0) > maxBytes) return { tooLarge: true };
  return { text: await picked.result.text() };
}

/**
 * Always a new file. Writing over an old one can leave its tail behind on Android, and a
 * write that stops half way would take the only good copy with it.
 */
export async function createTextFile(folder: string, name: string, text: string): Promise<string> {
  const file = new Directory(folder).createFile(name, 'application/json');
  try {
    await file.write(text);
  } catch (error) {
    removeFile(file.uri);
    throw error;
  }
  return file.uri;
}

export function removeFile(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('File not removed', error);
  }
}
