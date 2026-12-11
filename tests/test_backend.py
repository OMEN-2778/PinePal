from fastapi.testclient import TestClient
from backend import app as module

def test_storage_and_state(tmp_path, monkeypatch):
    monkeypatch.setattr(module, 'DB', tmp_path / 'test.sqlite3')
    with TestClient(module.app) as client:
        assert client.get('/health').json()['status'] == 'ok'
        assert client.post('/notes', json={'text': ''}).status_code == 422
        assert client.post('/notes', json={'text': '菠萝头测试'}).status_code == 201
        assert client.get('/notes').json()[0]['text'] == '菠萝头测试'
        assert client.get('/state').json()['codex']['status'] == 'not_configured'
        with client.websocket_connect('/events') as ws:
            assert ws.receive_json()['type'] == 'state'
    with TestClient(module.app) as client:
        assert len(client.get('/notes').json()) == 1


def test_studio_routes(tmp_path, monkeypatch):
    monkeypatch.setattr(module, 'DB', tmp_path / 'studio.sqlite3')
    with TestClient(module.app) as client:
        page = client.get('/')
        assert page.status_code == 200
        assert 'PinePal Studio' in page.text
        assert page.url.path == '/studio/'
        for name in ('style.css', 'app.js', 'motion.js'):
            assert client.get('/studio/' + name).status_code == 200
        assert client.get('/studio/missing.js').status_code == 404
