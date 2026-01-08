from pydantic import BaseModel
from typing import Optional, List

class UserBase(BaseModel):
    email: str
    name: str
    picture: Optional[str] = None

class UserCreate(UserBase):
    google_id: str

class User(UserBase):
    id: int

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class GoogleLoginRequest(BaseModel):
    token: str

class StationBase(BaseModel):
    name: str
    apple_music_playlist_url: str

class StationCreate(StationBase):
    pass

class Station(StationBase):
    id: int
    creator_id: int
    songs: List["Song"] = []

    class Config:
        from_attributes = True

class SongBase(BaseModel):
    url: str

class SongCreate(SongBase):
    pass

class Song(BaseModel):
    id: int
    title: str
    artist: str
    album: str
    url: str
    added_by_user_id: int

    class Config:
        from_attributes = True
