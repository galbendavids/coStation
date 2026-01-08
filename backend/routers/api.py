from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, database, auth
from ..services import music_service

router = APIRouter(tags=["api"])

@router.post("/stations", response_model=schemas.Station)
def create_station(station: schemas.StationCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Validate Apple Music Playlist URL (basic check)
    if "music.apple.com" not in station.apple_music_playlist_url:
         raise HTTPException(status_code=400, detail="Must be a valid Apple Music playlist URL")

    # Extract ID maybe? For now just store.

    new_station = models.Station(
        name=station.name,
        apple_music_playlist_url=station.apple_music_playlist_url,
        creator_id=current_user.id
    )
    db.add(new_station)
    db.commit()
    db.refresh(new_station)
    return new_station

@router.get("/stations", response_model=List[schemas.Station])
def get_stations(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db)):
    stations = db.query(models.Station).offset(skip).limit(limit).all()
    return stations

@router.get("/stations/{station_id}", response_model=schemas.Station)
def get_station(station_id: int, db: Session = Depends(database.get_db)):
    station = db.query(models.Station).filter(models.Station.id == station_id).first()
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
    return station

@router.post("/stations/{station_id}/songs", response_model=schemas.Song)
def add_song(station_id: int, song_request: schemas.SongCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    station = db.query(models.Station).filter(models.Station.id == station_id).first()
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")

    try:
        # Resolve song details
        details = music_service.resolve_link(song_request.url)

        # In a real app with Write access to Apple Music, we would call the API here to add the song to the playlist.
        # api.add_to_playlist(station.apple_music_playlist_id, details['apple_music_id'])

        if not details:
             raise HTTPException(status_code=400, detail="Could not resolve song link")

        new_song = models.Song(
            title=details.get("title", "Unknown"),
            artist=details.get("artist", "Unknown"),
            album=details.get("album", ""), # Not always fetched
            apple_music_id=details.get("apple_music_id", ""),
            url=details.get("url", song_request.url),
            station_id=station.id,
            added_by_user_id=current_user.id
        )
        db.add(new_song)
        db.commit()
        db.refresh(new_song)
        return new_song
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/recommendations")
def get_recommendations():
    # Hardcoded recommendations for POC
    return [
        {"id": "calm-coffee", "name": "Calm Coffee Shop", "vibe": "calm", "playlist_url": "https://music.apple.com/us/playlist/coffee-shop-essentials/pl.b671c6eeb6f64243b67946927d704d9e"},
        {"id": "stressed-coffee", "name": "Stressed Coffee Shop", "vibe": "stressed", "playlist_url": "https://music.apple.com/us/playlist/focus-beats/pl.f541979401724d2787e997fdd752a704"},
        {"id": "buzzy-office", "name": "Buzzy Office", "vibe": "buzzy", "playlist_url": "https://music.apple.com/us/playlist/office-dj/pl.2b0e6e33140645c5896328906364e7d8"},
        {"id": "calm-office", "name": "Calm Office", "vibe": "calm", "playlist_url": "https://music.apple.com/us/playlist/acoustic-chill/pl.12345"}, # Fake ID
        {"id": "elevation", "name": "Elevation", "vibe": "elevation", "playlist_url": "https://music.apple.com/us/playlist/pure-motivation/pl.67890"},
    ]
