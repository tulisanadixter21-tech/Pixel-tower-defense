# Anime Pixel Tower Defense

A browser based pixel tower defense game set across five anime inspired realms.

## Run locally

You need Python 3 installed. The game has no build step or package installation.

1. Open a terminal in this project folder.
2. Start Python's built in web server:

   ```powershell
   py -m http.server 5173 --bind 127.0.0.1
   ```

   If `py` is unavailable, use `python -m http.server 5173 --bind 127.0.0.1`.

3. Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in a browser.
4. Keep the terminal open while playing. Press `Ctrl+C` there to stop the server.

If port 5173 is busy, replace `5173` in the command and URL with another free port, such as `8000`.

## Progress

Progress and settings are saved in the browser's local storage for the site and browser profile you use. Clearing that site's data removes the save. Use **Save & Settings → Reset Progress / New Game** to start over from inside the game.
