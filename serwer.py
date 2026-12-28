# Mały serwer do gry. Python na Windows potrafi podać pliki .js ze złym typem i wtedy moduły się nie wczytują, więc typy są wpisane na stałe.
import http.server, os, socketserver, sys, webbrowser
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class S(http.server.SimpleHTTPRequestHandler):
    extensions_map = {'': 'application/octet-stream', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.wav': 'audio/wav', '.css': 'text/css'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def log_message(self, *a):
        pass
class T(socketserver.ThreadingTCPServer):
    allow_reuse_address = os.name != 'nt'
    daemon_threads = True
for port in range(8000, 8020):
    try:
        s = T(('127.0.0.1', port), S)
        break
    except OSError:
        continue
else:
    sys.exit('Brak wolnego portu od 8000 do 8019.')
adres = 'http://localhost:%d/' % port
print('Szosa działa pod adresem ' + adres + '\nZamknij to okno, żeby wyłączyć grę.', flush=True)
if '--bez-przegladarki' not in sys.argv:
    webbrowser.open(adres)
try:
    s.serve_forever()
except KeyboardInterrupt:
    pass
