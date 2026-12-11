"""Loopback-only companion foundation. No remote task execution or fake providers."""
import os
import sqlite3
import time
from pathlib import Path
from contextlib import asynccontextmanager
import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field

DB = Path(os.environ.get('PINEPAL_DB', 'data/pinepal.sqlite3'))

def connect():
    DB.parent.mkdir(parents=True, exist_ok=True)
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    return c

@asynccontextmanager
async def lifespan(app):
    with connect() as c:
        c.execute('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, text TEXT NOT NULL, created REAL NOT NULL)')
    yield

app = FastAPI(title='PinePal companion', lifespan=lifespan)

class Note(BaseModel):
    text: str = Field(min_length=1, max_length=2000)

@app.get('/health')
def health():
    with connect() as c:
        c.execute('SELECT 1').fetchone()
    return {'status': 'ok', 'storage': 'sqlite', 'schema': 1}

@app.get('/state')
def state():
    return {'source': 'companion', 'codex': {'status': 'not_configured'},
            'voice': {'status': 'not_configured'}, 'ble': {'status': 'not_configured'}}

@app.post('/notes', status_code=201)
def add_note(note: Note):
    with connect() as c:
        cur = c.execute('INSERT INTO notes(text,created) VALUES (?,?)', (note.text, time.time()))
        return {'id': cur.lastrowid, 'text': note.text}

@app.get('/notes')
def notes():
    with connect() as c:
        return [dict(row) for row in c.execute('SELECT * FROM notes ORDER BY id DESC LIMIT 100')]

@app.websocket('/events')
async def events(ws: WebSocket):
    await ws.accept()
    try:
        while True:
            await ws.send_json({'type': 'state', **state()})
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        pass

# Serve same-origin development UI without a separate frontend toolchain.
app.mount("/studio", StaticFiles(directory=Path(__file__).resolve().parent.parent / "studio", html=True), name="studio")

@app.get("/", include_in_schema=False)
def studio_home():
    return RedirectResponse("/studio/")
