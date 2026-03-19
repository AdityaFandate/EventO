# Smart Event Crowd Management System

A **mini project** built with **Python (Flask)** and **HTML/CSS/JS** to help monitor and manage event crowd density in real time.  
You can create events, track live occupancy, and see risk levels (Normal / Warning / Critical) with recommended actions.

> Stack: **Python (Flask, Flask-SQLAlchemy), SQLite, Bootstrap 5, Vanilla JS**

---

## Features

- **Create events**
  - Name, location, schedule (start/end time)
  - Maximum capacity
  - Configurable safe and warning thresholds (in %)
- **Dashboard**
  - List of all events
  - Current occupancy, percentage, and colored progress bar
  - Status badges: **Normal**, **Warning**, **Critical**
- **Live control panel for each event**
  - Buttons for **Entry (+1)** and **Exit (−1)** to simulate/check in/out at gates
  - Live occupancy bar and percentage
  - Auto-refresh every few seconds (for multiple gates updating at once)
  - Recommended crowd control actions based on risk level

---

## Project Structure

- `app.py` – main Flask application and database models
- `templates/`
  - `base.html` – shared layout with navbar and Bootstrap
  - `index.html` – dashboard + create-event form
  - `event_detail.html` – per-event live control panel
- `static/`
  - `css/style.css` – custom styling for dashboard and status indicators
  - `js/main.js` – crowd update logic (AJAX + auto-refresh)
- `requirements.txt` – Python dependencies

---

## Setup Instructions (Windows, Python)

### 1. Create and activate a virtual environment

Open **PowerShell** in the project folder:

```powershell
cd "C:\Users\harshal khedekar\Desktop\Mini Project(CSEDS)"

python -m venv venv
.\venv\Scripts\activate
```

If activation is blocked, you may need to temporarily allow scripts:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then run the `activate` command again.

### 2. Install dependencies

```powershell
pip install -r requirements.txt
```

### 3. Run the application

Simplest way (directly with Python):

```powershell
python app.py
```

By default, Flask will start on `http://127.0.0.1:5000/`.  
Open that URL in your browser.

---

## How to Use

1. **Open the dashboard** (`/`)
   - Use the **Create New Event** form on the left to add an event.
2. **Monitor events**
   - Right side shows a table with all events, their occupancy, and status.
   - Click **“Open control panel”** for the event you want to manage.
3. **Control panel**
   - Use **“+ Entry (add 1)”** when a person enters.
   - Use **“- Exit (remove 1)”** when a person leaves.
   - Watch the progress bar and status chip for **Normal / Warning / Critical**.
   - Read recommended actions under the control panel to manage the crowd safely.

The data is stored locally in `event_crowd.db` (SQLite) in the same folder.

---

## Customization Ideas (for your mini project report)

- Add **QR-based check-in** at gates.
- Store **per-gate counts** (Gate A, Gate B, etc.) and aggregate them.
- Add **history charts** for occupancy over time using a JS chart library.
- Add **admin login** for securing access to the dashboard.

You can extend `app.py` and the templates to implement any of these features.



