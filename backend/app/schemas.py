from datetime import datetime
from typing import List, Optional, Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class PlanetOut(CamelModel):
    id: str
    name: str
    type: Literal["star", "planet", "system"]
    color: str
    texture: str
    radius: float
    orbit_radius: float
    speed: float
    rotation_speed: float
    axial_tilt: float
    period_days: Optional[float] = None
    mean_longitude_j2000: Optional[float] = None
    description: str
    has_rings: bool = False
    diameter: Optional[str] = None
    distance_from_sun: Optional[str] = None
    orbital_period: Optional[str] = None
    day_length: Optional[str] = None
    temperature: Optional[str] = None
    moons: Optional[str] = None
    gravity: Optional[str] = None
    facts: Optional[List[str]] = None


class UserRegister(CamelModel):
    email: EmailStr
    username: str = Field(min_length=2, max_length=50)
    password: str = Field(min_length=6, max_length=128)


class UserLogin(CamelModel):
    email: EmailStr
    password: str


class UserOut(CamelModel):
    id: int
    email: EmailStr
    username: str
    created_at: datetime


class TokenOut(CamelModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class NoteCreate(CamelModel):
    planet_id: str
    text: str = Field(min_length=1, max_length=2000)


class NoteUpdate(CamelModel):
    text: str = Field(min_length=1, max_length=2000)


class NoteOut(CamelModel):
    id: int
    user_id: int
    planet_id: str
    text: str
    created_at: datetime
    updated_at: datetime


class FavoriteCreate(CamelModel):
    planet_id: str


class FavoriteOut(CamelModel):
    id: int
    planet_id: str
    created_at: datetime