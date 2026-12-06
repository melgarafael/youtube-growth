"""A trava que impede mudar a privacidade/horário de um vídeo agendado pelo dono sem pedido explícito."""
import importlib
import sys
import types
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
for mod in ("google", "google.oauth2", "google.oauth2.credentials", "google.auth", "google.auth.transport",
            "google.auth.transport.requests", "googleapiclient", "googleapiclient.discovery", "googleapiclient.http"):
    sys.modules.setdefault(mod, types.ModuleType(mod))
sys.modules["google.oauth2.credentials"].Credentials = object
sys.modules["google.auth.transport.requests"].Request = object
sys.modules["googleapiclient.discovery"].build = lambda *a, **k: None
sys.modules["googleapiclient.http"].MediaFileUpload = object
yt = importlib.import_module("yt")


def _y(status):
    class Lista:
        def execute(self):
            return {"items": [{"status": status}]}

    class Videos:
        def list(self, **_):
            return Lista()

    return types.SimpleNamespace(videos=lambda: Videos())


def test_agendado_sem_pedido_e_recusado(monkeypatch):
    monkeypatch.delenv("YTG_DONO_PEDIU", raising=False)
    with pytest.raises(SystemExit, match="RECUSADO"):
        yt._trava_agendado(_y({"privacyStatus": "private", "publishAt": "2026-12-07T21:00:00Z"}), "abc")


def test_agendado_com_pedido_passa(monkeypatch):
    monkeypatch.setenv("YTG_DONO_PEDIU", "1")
    yt._trava_agendado(_y({"privacyStatus": "private", "publishAt": "2026-12-07T21:00:00Z"}), "abc")


def test_nao_agendado_passa(monkeypatch):
    monkeypatch.delenv("YTG_DONO_PEDIU", raising=False)
    yt._trava_agendado(_y({"privacyStatus": "private"}), "abc")
