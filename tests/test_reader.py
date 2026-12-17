from pathlib import Path
import hashlib
import http.client
import json
import tempfile
import threading
import unittest
import zipfile

from ai.models import check
from scripts.build import examples, html, OUT, VERSION
from server.start import Reader, pair, select
from http.server import ThreadingHTTPServer


class Sample(unittest.TestCase):
    def test_pairs(self):
        for i, story in enumerate(examples()):
            for e in (1, 2):
                _, rows = pair(dict(idx=i, ep=e, q="Кто?"))
                self.assertEqual({x["e"] for x in rows}, {0, e})
                for n in (0, e):
                    self.assertEqual(" ".join(x["text"] for x in rows if x["e"] == n), story["variants"][n]["text"])
                self.assertLessEqual(len(rows), 15)
                self.assertEqual(select("A,A,B", rows)["quotes"], rows[:2])

    def test_untrusted_output(self):
        _, rows = pair(dict(idx=1, ep=2, q="Куда?"))
        self.assertEqual(select("-", rows), {"mode": "abstain"})
        for value in ["", "A,B,C,D", "Z", "0", "A.<script>", "A\n", "Кто-то пошёл домой."]:
            with self.assertRaises(ValueError):
                select(value, rows)

    def test_input(self):
        for i, e, q in [(-1, 2, "?"), (2, 0, "?"), (True, 1, "?"), (1, False, "?"), (3, 1, "?"), (1, 2, " "), (1, 1, "x" * 401)]:
            with self.assertRaises(ValueError):
                pair(dict(idx=i, ep=e, q=q))

    def test_weights(self):
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "mock.gguf"
            f.write_bytes(b"xyz")
            expected = dict(size=3, sha256=hashlib.sha256(b"xyz").hexdigest())
            check(f, expected)
            f.write_bytes(b"123")
            with self.assertRaises(ValueError):
                check(f, expected)

    def test_build(self):
        page = html()
        self.assertNotIn(b"window.IZ_LOCAL=true", page)
        self.assertIn(b"connect-src 'none'", page)
        self.assertIn(b"connect-src 'self'", html(local=True))
        self.assertNotIn(b"%%DATA%%", page)
        self.assertEqual(page, (OUT / "Start.html").read_bytes())
        with zipfile.ZipFile(OUT / f"Izvod-{VERSION}-Demo.zip") as z:
            self.assertIsNone(z.testzip())
            self.assertEqual(z.read("Izvod/Start.html"), page)
            self.assertEqual(len(z.namelist()), 4)
            self.assertTrue(z.getinfo("Izvod/Start-Mac.command").external_attr >> 16 & 0o111)

    def test_loopback(self):
        with ThreadingHTTPServer(("127.0.0.1", 0), Reader) as s:
            s.page = html()
            worker = threading.Thread(target=s.serve_forever, daemon=True)
            worker.start()
            try:
                def request(method="GET", path="/", **headers):
                    c = http.client.HTTPConnection("127.0.0.1", s.server_port, timeout=3)
                    c.request(method, path, json.dumps({}), {"Content-Type": "application/json", **headers})
                    r = c.getresponse()
                    r.read()
                    c.close()
                    return r.status
                self.assertEqual(request(), 200)
                self.assertEqual(request(path="/models"), 404)
                self.assertEqual(request(Host="example.org"), 404)
                self.assertEqual(request("POST", "/ask", Origin="https://example.org"), 403)
                self.assertEqual(request("POST", "/ask"), 400)
            finally:
                s.shutdown()
                worker.join()


if __name__ == "__main__":
    unittest.main()
