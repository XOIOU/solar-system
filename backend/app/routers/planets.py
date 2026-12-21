from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Planet
from ..schemas import PlanetOut

router = APIRouter(prefix="/api/planets", tags=["planets"])


@router.get("", response_model=List[PlanetOut])
def list_planets(db: Session = Depends(get_db)):
    return db.query(Planet).order_by(Planet.orbit_radius.asc()).all()


@router.get("/{planet_id}", response_model=PlanetOut)
def get_planet(planet_id: str, db: Session = Depends(get_db)):
    planet = db.query(Planet).filter(Planet.id == planet_id).first()
    if not planet:
        raise HTTPException(status_code=404, detail="Celestial body not found")
    return planet