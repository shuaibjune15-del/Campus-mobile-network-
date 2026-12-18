# Campus Mobile Signal & Dead-Zone Checker

Complete source package for the **Campus Mobile Signal & Dead-Zone Checker** web app.

## Project Structure
- `index.html` — Main web page layout (smartphone status bar, 3-step checker, diagnosis card, campus spot simulator)
- `style.css` — Responsive styling and color-coded status themes (Red / Amber / Green)
- `script.js` — Client-side signal threshold logic, live DOM updates, and campus spot simulator
- `server.py` — Optional zero-dependency Python web server with `/api/check` JSON endpoint
- `README.md` — Project overview and setup instructions

## Signal Threshold Logic
- `0 bars` → **Dead Zone (No Signal)**
- Base requirement: **2 bars**
- Indoor / Basement: **+1 bar**
- Peak Class / Lunch Rush: **+1 bar**
- If `Current Bars >= Required Bars` → **Good Connection**; otherwise **Weak Connection (Drop Risk)**

## Campus Spots Included
1. Ground Floor Lab (Basement / Thick Walls)
2. FET Block (2nd Floor Indoor)
3. Library Corridor (Open Walkway / Windows)
4. Canteen Courtyard (Outdoor Seating Area)

## How to Run
- **Direct (Offline):** Extract the ZIP and double-click `index.html` to open it in any browser.
- **With Python Server:** Open a terminal in the extracted folder and run:
  ```bash
  python server.py
  ```
  Then open `http://localhost:8080`.
- **Publish Online:**
  - Drag the extracted `campus-mobile-signal-website` folder onto https://app.netlify.com/drop
  - Or upload the files to a public GitHub repository and enable **Settings → Pages → main branch**.
