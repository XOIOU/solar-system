from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Planet, User, UserFavorite
from ..schemas import FavoriteCreate, FavoriteOut, PlanetOut

router = APIRouter(prefix="/api/favorites", tags=["favorites"])


@router.get("", response_model=List[PlanetOut])
def list_favorites(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    favorites = (
        db.query(UserFavorite)
        .filter(UserFavorite.user_id == current_user.id)
        .order_by(UserFavorite.created_at.desc())
        .all()
    )
    return [fav.planet for fav in favorites]


@router.post("", response_model=FavoriteOut, status_code=status.HTTP_201_CREATED)
def add_favorite(
    payload: FavoriteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    planet = db.query(Planet).filter(Planet.id == payload.planet_id).first()
    if not planet:
        raise HTTPException(status_code=404, detail="Celestial body not found")

    existing = (
        db.query(UserFavorite)
        .filter(
            UserFavorite.user_id == current_user.id,
            UserFavorite.planet_id == payload.planet_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Already in favorites")

    fav = UserFavorite(user_id=current_user.id, planet_id=payload.planet_id)
    db.add(fav)
    db.commit()
    db.refresh(fav)
    return fav


@router.delete("/{planet_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    planet_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    fav = (
        db.query(UserFavorite)
        .filter(
            UserFavorite.user_id == current_user.id,
            UserFavorite.planet_id == planet_id,
        )
        .first()
    )
    if not fav:
        raise HTTPException(status_code=404, detail="Favorite not found")

    db.delete(fav)
    db.commit()
    return None