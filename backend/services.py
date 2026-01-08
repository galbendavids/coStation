import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
import requests
import os
import re

class MusicService:
    def __init__(self):
        # Spotify Setup
        self.spotify_client_id = os.getenv("SPOTIFY_CLIENT_ID")
        self.spotify_client_secret = os.getenv("SPOTIFY_CLIENT_SECRET")
        if self.spotify_client_id and self.spotify_client_secret:
            self.sp = spotipy.Spotify(auth_manager=SpotifyClientCredentials(
                client_id=self.spotify_client_id,
                client_secret=self.spotify_client_secret
            ))
        else:
            self.sp = None
            print("Spotify credentials not found. Spotify integration disabled.")

        # Apple Music Setup (Simplified for POC)
        # In a real app, we'd need a developer token signed with a private key.
        # To enable write access (adding songs to playlists), you would need:
        # 1. A MusicKit JS frontend integration to get a User Token.
        # 2. A Developer Token to sign requests.
        # 3. Use the Apple Music API 'Add Tracks to a Library Playlist' endpoint:
        #    POST https://api.music.apple.com/v1/me/library/playlists/{id}/tracks
        self.apple_music_token = os.getenv("APPLE_MUSIC_TOKEN")

    def resolve_link(self, url: str):
        """
        Identify if link is Spotify or Apple Music.
        If Spotify, fetch metadata and search on Apple Music.
        If Apple Music, return details.
        """
        if "spotify.com" in url:
            return self._handle_spotify(url)
        elif "music.apple.com" in url:
            return self._handle_apple_music(url)
        else:
            raise ValueError("Unsupported URL")

    def _handle_spotify(self, url):
        if not self.sp:
            raise ValueError("Spotify integration not configured")

        try:
            # Check if it's a track, album, or playlist
            if "track" in url:
                track = self.sp.track(url)
                query = f"{track['name']} {track['artists'][0]['name']}"
                return self._search_apple_music(query, type="songs")
            elif "album" in url:
                # complex to import whole album, pick first song? or return album info
                album = self.sp.album(url)
                query = f"{album['name']} {album['artists'][0]['name']}"
                return self._search_apple_music(query, type="albums")
            else:
                 raise ValueError("Only Spotify tracks and albums are currently supported for auto-matching.")
        except Exception as e:
            print(f"Error handling Spotify link: {e}")
            raise ValueError("Could not process Spotify link")

    def _handle_apple_music(self, url):
        # Extract ID from URL
        # e.g., https://music.apple.com/us/album/song-name/123456?i=789012
        # Just return metadata if possible, or scrape it.
        # Since we don't have a full Apple Music API client setup with valid tokens in this env,
        # we might need to scrape the title/artist from the public page or just accept the link.

        # For POC: simple scraping or just trusting the link
        return {
            "title": "Unknown Title (Apple Music Link)",
            "artist": "Unknown Artist",
            "url": url,
            "apple_music_id": "unknown"
        }

    def _search_apple_music(self, query, type="songs"):
        if not self.apple_music_token:
            # Fallback if no token: just return the query so the frontend can display it
            # or return a dummy object
            return {
                "title": f"Match for: {query}",
                "artist": "Unknown",
                "url": "", # We don't have the Apple Music URL yet
                "apple_music_id": ""
            }

        headers = {"Authorization": f"Bearer {self.apple_music_token}"}
        url = f"https://api.music.apple.com/v1/catalog/us/search?term={query}&types={type}&limit=1"

        try:
            response = requests.get(url, headers=headers)
            if response.status_code == 200:
                data = response.json()
                results = data.get("results", {}).get(type, {}).get("data", [])
                if results:
                    item = results[0]["attributes"]
                    return {
                        "title": item["name"],
                        "artist": item["artistName"],
                        "url": item["url"],
                        "apple_music_id": results[0]["id"]
                    }
        except Exception as e:
            print(f"Apple Music search failed: {e}")

        return None

music_service = MusicService()
