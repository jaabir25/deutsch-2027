"""Double-click on Windows to open the local study site with HTTP video embeds."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parent))
with ThreadingHTTPServer(("127.0.0.1", 8027), handler) as server:
    url = "http://127.0.0.1:8027"
    print(f"Deutsch 2027 is open at {url}. Close this window to stop.")
    webbrowser.open(url)
    server.serve_forever()
