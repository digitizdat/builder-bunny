#!/usr/bin/env python3
import http.server
import socketserver
import os
import webbrowser
from threading import Timer

PORT = 8082

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def open_browser():
    webbrowser.open(f'http://localhost:{PORT}')

if __name__ == "__main__":
    # Change to the directory containing the game files
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
        print(f"🐰 Bunny Builder Game Server starting at http://localhost:{PORT}")
        print("🎮 Game controls:")
        print("   WASD - Move bunny")
        print("   Space - Hop")
        print("   Mouse - Look around")
        print("   Left Click - Collect blocks")
        print("   E - Enter/exit car or claim home")
        print("   1-5 - Select inventory slots")
        print("\n🎯 Objective: Collect 8 blocks, build a car, drive to a house, and claim it as your home!")
        
        # Open browser after a short delay
        Timer(1.0, open_browser).start()
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Server stopped")
            httpd.shutdown()
