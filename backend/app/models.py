from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, UniqueConstraint
)
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    notes = relationship("UserNote", back_populates="user", cascade="all, delete-orphan")
    favorites = relationship("UserFavorite", back_populates="user", cascade="all, delete-orphan")


class Planet(Base):
    __tablename__ = "planets"

    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False)
    type = Column(String(20), nullable=False)
    color = Column(String(20), nullable=False)
    texture = Column(String(255), nullable=False)
    radius = Column(Float, nullable=False)
    orbit_radius = Column(Float, nullable=False)
    speed = Column(Float, nullable=False)
    rotation_speed = Column(Float, nullable=False)
    axial_tilt = Column(Float, nullable=False)
    period_days = Column(Float, nullable=True)
    mean_longitude_j2000 = Column(Float, nullable=True)
    description = Column(Text, nullable=False)
    has_rings = Column(Boolean, nullable=False, default=False)
    diameter = Column(String(100), nullable=True)
    distance_from_sun = Column(String(100), nullable=True)
    orbital_period = Column(String(100), nullable=True)
    day_length = Column(String(100), nullable=True)
    temperature = Column(String(150), nullable=True)
    moons = Column(String(150), nullable=True)
    gravity = Column(String(100), nullable=True)
    facts = Column(ARRAY(Text), nullable=True)


class UserNote(Base):
    __tablename__ = "user_notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    planet_id = Column(String(50), ForeignKey("planets.id", ondelete="CASCADE"), nullable=False)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    user = relationship("User", back_populates="notes")
    planet = relationship("Planet")


class UserFavorite(Base):
    __tablename__ = "user_favorites"
    __table_args__ = (UniqueConstraint("user_id", "planet_id", name="uq_user_planet_favorite"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    planet_id = Column(String(50), ForeignKey("planets.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    user = relationship("User", back_populates="favorites")
    planet = relationship("Planet")