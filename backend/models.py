from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    google_id = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    picture = Column(String)

    stations = relationship("Station", back_populates="creator")
    added_songs = relationship("Song", back_populates="added_by_user")

class Station(Base):
    __tablename__ = "stations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    apple_music_playlist_id = Column(String)
    apple_music_playlist_url = Column(String)
    creator_id = Column(Integer, ForeignKey("users.id"))

    creator = relationship("User", back_populates="stations")
    songs = relationship("Song", back_populates="station")

class Song(Base):
    __tablename__ = "songs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    artist = Column(String)
    album = Column(String)
    apple_music_id = Column(String)
    url = Column(String)
    station_id = Column(Integer, ForeignKey("stations.id"))
    added_by_user_id = Column(Integer, ForeignKey("users.id"))

    station = relationship("Station", back_populates="songs")
    added_by_user = relationship("User", back_populates="added_songs")
