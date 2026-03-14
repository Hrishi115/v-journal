import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';

export async function ensureDirectories(): Promise<void> {
    // MediaLibrary handles directory creation for public folders
}

export async function requestMediaPermissions(): Promise<boolean> {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    return status === 'granted';
}

export async function saveVideoFile(
    tempUri: string,
    id: string
): Promise<string> {
    const hasPerm = await requestMediaPermissions();
    if (!hasPerm) {
        throw new Error('Media library permissions not granted.');
    }

    // By default, MediaLibrary copies the file to the user's main media directory
    // We optionally save to a specific "VJournal" album
    const asset = await MediaLibrary.createAssetAsync(tempUri);
    const album = await MediaLibrary.getAlbumAsync('VJournal');

    if (!album) {
        await MediaLibrary.createAlbumAsync('VJournal', asset, false);
    } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }

    // MediaLibrary keeps track of its own URIs, we just return the local file URI
    return asset.uri;
}

export async function saveThumbnailFile(
    tempUri: string,
    id: string
): Promise<string> {
    // Thumbnails usually stay hidden, we keep them in the app's document directory
    const THUMBS_DIR = `${FileSystem.documentDirectory}vjournal/thumbs/`;
    await FileSystem.makeDirectoryAsync(THUMBS_DIR, { intermediates: true });

    const dest = `${THUMBS_DIR}${id}.jpg`;
    await FileSystem.copyAsync({ from: tempUri, to: dest });
    return dest;
}

export async function deleteFile(path: string): Promise<void> {
    try {
        await FileSystem.deleteAsync(path, { idempotent: true });
    } catch (e) {
        console.warn('deleteFile failed:', e);
    }
}

export async function getStorageInfo(): Promise<{
    totalVideos: number;
    totalSizeMB: number;
}> {
    // Calculating exact space taken up in the media library is tricky without querying all assets.
    // For MVP purposes while using Media Library we'll return 0 so Settings doesn't crash.
    return { totalVideos: 0, totalSizeMB: 0 };
}
