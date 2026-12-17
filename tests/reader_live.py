"""Run against the loopback teaching server started with Qwen."""
import argparse
import http.client
import json
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from server.start import pair


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    opt = parser.parse_args()
    tests = [
        (0, 1, "Что делает рыба, когда дрожит земля? Как бык перемещает землю?", "переворачивается"),
        (1, 2, "Куда пошли семеро и кого они искали?", "семеро"),
        (2, 1, "Кто перепутал слова?", "перепутал слова"),
        (0, 1, "Какая валюта в Японии?", None)
    ]
    failed = []
    for i, e, q, clue in tests:
        c = http.client.HTTPConnection("127.0.0.1", opt.port, timeout=70)
        query = dict(idx=i, ep=e, q=q)
        c.request("POST", "/ask", json.dumps(query), {"Content-type": "application/json"})
        r = c.getresponse()
        data = json.loads(r.read())
        c.close()
        print(i, e, r.status, data, flush=True)
        assert r.status == 200
        if clue:
            assert data["mode"] == "reader"
            assert all(x in pair(query)[1] for x in data["quotes"])
            if not any(clue in x["text"].lower() for x in data["quotes"]):
                failed.append(q)
        else:
            assert data["mode"] == "abstain"
    assert not failed, failed


if __name__ == "__main__":
    main()
