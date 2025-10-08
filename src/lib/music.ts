
import { collection, getDocs, doc, getDoc, setDoc, updateDoc, arrayUnion, addDoc, onSnapshot, query, where, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import type { Song, Playlist } from "./data";

function parseDuration(duration: string | number): number {
  if (typeof duration === 'number') {
    return duration;
  }
  if (typeof duration === 'string') {
    const parts = duration.split(':').map(Number);
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
  }
  return 0;
}

export async function getAllSongs(): Promise<Song[]> {
    try {
        const musicCollection = collection(db, "musicTracks");
        const musicSnapshot = await getDocs(musicCollection);
        const musicList = musicSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                title: data.title,
                artist: data.artist,
                album: data.album,
                duration: parseDuration(data.duration),
                coverImageUrl: data.coverImageUrl,
                audioUrl: data.musicFileUrl,
            } as Song;
        });
        return musicList;
    } catch (error) {
        console.error("Error fetching music from Firestore:", error);
        return [];
    }
}


async function getMusicFromFirestore(): Promise<Playlist[] | null> {
  try {
    const musicList = await getAllSongs();
    if (musicList.length === 0) {
      return null;
    }

    const albums: { [albumName: string]: Playlist } = {};

    musicList.forEach(song => {
      if (!albums[song.album]) {
        albums[song.album] = {
          id: song.album.toLowerCase().replace(/\s+/g, '-'),
          name: song.album,
          description: `Songs from the album ${song.album}`,
          songs: [],
          coverImageUrl: song.coverImageUrl || "https://placehold.co/300x300.png",
        };
      }
      albums[song.album].songs.push(song);
    });
    
    return Object.values(albums);

  } catch (error) {
    console.error("Error fetching music from Firestore:", error);
    return null;
  }
}

export async function getPlaylists(userId?: string): Promise<{
    firestorePlaylists: Playlist[];
    userPlaylists: Playlist[];
    allPlaylists: Playlist[];
    allSongs: Song[];
}> {
    const allSongs = await getAllSongs();
    
    const initialPlaylists: Playlist[] = [
        {
          id: "favourite-songs",
          name: "Favourite Songs",
          description: "Your most loved tracks.",
          songs: [],
          coverImageUrl: "https://d2py10ayqu2jji.cloudfront.net/post/default/favorite-song-2yly8p.jpg",
        },
    ];

    const firestorePlaylists = await getMusicFromFirestore() || [];
    let allPlaylists = [...initialPlaylists, ...firestorePlaylists];
    let userPlaylists: Playlist[] = [];
    
    if (userId) {
        const favSongs = await getFavouriteSongsFromFirestore(userId);
        const favPlaylist = allPlaylists.find(p => p.id === 'favourite-songs');
        if (favPlaylist) {
            favPlaylist.songs = favSongs;
            if (favSongs.length > 0) {
              favPlaylist.coverImageUrl = favSongs[favSongs.length - 1].coverImageUrl;
            }
        }

        const userPlaylistsCollection = collection(db, `users-musicapp/${userId}/playlists`);
        const userPlaylistsSnapshot = await getDocs(userPlaylistsCollection);
        const songMap = new Map(allSongs.map(s => [s.id, s]));

        userPlaylists = userPlaylistsSnapshot.docs.map(doc => {
            const data = doc.data();
            const playlistSongs = (data.songIds || []).map((id: string) => songMap.get(id)).filter(Boolean) as Song[];
            return {
                id: doc.id,
                name: data.name,
                description: `Created by you`,
                songs: playlistSongs,
                coverImageUrl: playlistSongs[0]?.coverImageUrl || "https://placehold.co/300x300.png",
            };
        });

        allPlaylists.push(...userPlaylists);
    }
    
    return { 
      firestorePlaylists,
      userPlaylists,
      allPlaylists, 
      allSongs 
    };
}


export async function getFavouriteSongsFromFirestore(userId: string): Promise<Song[]> {
  const allSongs = await getAllSongs();
  try {
    const userDocRef = doc(db, "users-musicapp", userId);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      const favouriteSongIds = userData.favouriteSongs || [];
      const songMap = new Map(allSongs.map(s => [s.id, s]));
      // Return in the order they were added
      return favouriteSongIds.map((id: string) => songMap.get(id)).filter(Boolean) as Song[];
    }
    return [];
  } catch (error) {
    console.error("Error fetching favourite songs from Firestore:", error);
    return [];
  }
}

export async function updateFavouriteSongsInFirestore(userId: string, favouriteSongs: Song[]) {
  try {
    const userDocRef = doc(db, "users-musicapp", userId);
    const favouriteSongIds = favouriteSongs.map(song => song.id);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
      await updateDoc(userDocRef, {
        favouriteSongs: favouriteSongIds
      });
    } else {
      // This case might not be strictly necessary if user doc is created at signup
      await setDoc(userDocRef, {
        favouriteSongs: favouriteSongIds
      }, { merge: true });
    }
  } catch (error) {
    console.error("Error updating favourite songs in Firestore:", error);
  }
}

export async function getRecentlyPlayedFromFirestore(userId: string): Promise<Song[]> {
  const allSongs = await getAllSongs();
  try {
    const userDocRef = doc(db, "users-musicapp", userId);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      const recentlyPlayedIds = userData.recentlyPlayed || [];
      const songMap = new Map(allSongs.map(s => [s.id, s]));
      return recentlyPlayedIds.map((id: string) => songMap.get(id)).filter(Boolean) as Song[];
    }
    return [];
  } catch (error) {
    console.error("Error fetching recently played songs from Firestore:", error);
    return [];
  }
}


export function onRecentlyPlayedUpdate(userId: string, callback: (songs: Song[]) => void): () => void {
    const userDocRef = doc(db, "users-musicapp", userId);

    const unsubscribe = onSnapshot(userDocRef, async (doc) => {
        if (doc.exists()) {
            const userData = doc.data();
            const recentlyPlayedIds = userData.recentlyPlayed || [];
            if (recentlyPlayedIds.length > 0) {
              const allSongs = await getAllSongs();
              const songMap = new Map(allSongs.map(s => [s.id, s]));
              const songs = recentlyPlayedIds.map((id: string) => songMap.get(id)).filter(Boolean) as Song[];
              callback(songs);
            } else {
              callback([]);
            }
        } else {
            callback([]);
        }
    });

    return unsubscribe;
}

export async function updateRecentlyPlayedInFirestore(userId: string, song: Song) {
  if (!userId || !song) return;
  try {
    const userDocRef = doc(db, "users-musicapp", userId);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      let recentlyPlayed = userData.recentlyPlayed || [];
      
      // Remove the song if it already exists to avoid duplicates and move it to the front
      recentlyPlayed = recentlyPlayed.filter((id: string) => id !== song.id);

      // Add the new song to the beginning of the array
      const updatedRecentlyPlayed = [song.id, ...recentlyPlayed];

      // Keep only the last 10 songs
      const finalRecentlyPlayed = updatedRecentlyPlayed.slice(0, 10);

      await updateDoc(userDocRef, {
        recentlyPlayed: finalRecentlyPlayed
      });
    } else {
       await setDoc(userDocRef, {
        recentlyPlayed: [song.id]
      }, { merge: true });
    }
  } catch (error) {
    console.error("Error updating recently played in Firestore:", error);
  }
}


export async function getPlaylistById(playlistId: string, userId?: string): Promise<Playlist | null> {
    const { allPlaylists, allSongs } = await getPlaylists(userId);
    
    if (playlistId === 'favourite-songs') {
        const favPlaylist = allPlaylists.find(p => p.id === 'favourite-songs');
        return favPlaylist || null;
    }
    
    const songMap = new Map(allSongs.map(s => [s.id, s]));
    
    // Check firestore playlists (albums)
    const firestorePlaylist = allPlaylists.find(p => p.id === playlistId && p.description.startsWith('Songs from the album'));
    if (firestorePlaylist) {
        return firestorePlaylist;
    }

    // Check user-created playlists
    if (userId) {
        const playlistDocRef = doc(db, `users-musicapp/${userId}/playlists`, playlistId);
        const playlistDocSnap = await getDoc(playlistDocRef);
        if (playlistDocSnap.exists()) {
            const data = playlistDocSnap.data();
            const playlistSongs = (data.songIds || []).map((id: string) => songMap.get(id)).filter(Boolean) as Song[];
            return {
                id: playlistDocSnap.id,
                name: data.name,
                description: `Created by you`,
                songs: playlistSongs,
                coverImageUrl: playlistSongs[0]?.coverImageUrl || "https://placehold.co/300x300.png",
            };
        }
    }
    
    return null;
}

export async function saveUserPlaylist(userId: string, name: string, songIds: string[]) {
    try {
        const userPlaylistsCollection = collection(db, `users-musicapp/${userId}/playlists`);
        await addDoc(userPlaylistsCollection, {
            name: name,
            songIds: songIds,
            createdAt: Timestamp.now()
        });
    } catch (error) {
        console.error("Error saving user playlist:", error);
        throw error;
    }
}

export async function addSongsToPlaylist(userId: string, playlistId: string, songIds: string[]) {
    try {
        const playlistDocRef = doc(db, `users-musicapp/${userId}/playlists`, playlistId);
        await updateDoc(playlistDocRef, {
            songIds: arrayUnion(...songIds)
        });
    } catch (error) {
        console.error("Error adding songs to playlist:", error);
        throw error;
    }
}

export function getUserPlaylists(userId: string, callback: (playlists: Playlist[]) => void): () => void {
    const q = query(collection(db, `users-musicapp/${userId}/playlists`));
    
    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const allSongs = await getAllSongs();
        const songMap = new Map(allSongs.map(s => [s.id, s]));
        
        const playlists = querySnapshot.docs.map(doc => {
            const data = doc.data();
            const playlistSongs = (data.songIds || []).map((id: string) => songMap.get(id)).filter(Boolean) as Song[];
            return {
                id: doc.id,
                name: data.name,
                description: `Created by you`,
                songs: playlistSongs,
                coverImageUrl: playlistSongs[0]?.coverImageUrl || "https://placehold.co/300x300.png",
            };
        });
        callback(playlists);
    });

    return unsubscribe;
}

export async function updateUserProfile(userId: string, data: { name?: string, photoURL?: string }) {
    if (!userId) return;
    try {
        const userDocRef = doc(db, "users-musicapp", userId);
        await updateDoc(userDocRef, data);
    } catch (error) {
        console.error("Error updating user profile:", error);
        throw error;
    }
}
      
