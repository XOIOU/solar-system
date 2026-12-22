from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routers import auth, favorites, notes, planets

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Solar System API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(planets.router)
app.include_router(auth.router)
app.include_router(notes.router)
app.include_router(favorites.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}