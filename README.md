# Human vs Bot: Invoice Entry Race

An offline classroom demo for **INT348 Bot Automation (RPA with UiPath)** at Lovely Professional University.

A person and two software bots enter the same 8 vendor invoices into a payment portal. You watch, live:

- how much faster a bot is than a person,
- why a bot that clicks by **screen position** breaks when the page layout changes,
- why a bot that finds fields by **selectors / labels** keeps working,
- how a **business rule exception** stops bad data (a negative amount) from reaching the system,
- what a **robot log** looks like (Trace, Info, Warn, Error), on screen and in a real log file.

No installation, no internet, no account. Plain HTML, CSS and JavaScript.

---

## Contents

1. [Quick start](#1-quick-start)
2. [What you need](#2-what-you-need)
3. [Step-by-step setup](#3-step-by-step-setup)
   - [Windows with Git Bash](#windows-with-git-bash)
   - [Windows with Command Prompt or PowerShell](#windows-with-command-prompt-or-powershell)
   - [macOS](#macos)
   - [Linux](#linux)
   - [No Git installed (download ZIP)](#no-git-installed-download-zip)
4. [Check that it works](#4-check-that-it-works)
5. [How to use the demo](#5-how-to-use-the-demo)
6. [Exercises](#6-exercises)
7. [Project structure](#7-project-structure)
8. [How it works](#8-how-it-works)
9. [Change the data](#9-change-the-data)
   - [Robot log files](#robot-log-files)
10. [Troubleshooting](#10-troubleshooting)
11. [FAQ](#11-faq)
12. [Get the latest version](#12-get-the-latest-version)

Run it with a real UiPath robot: **[docs/uipath-lab.md](docs/uipath-lab.md)**

---

## 1. Quick start

```bash
git clone https://github.com/rbi-international/int348-human-vs-bot.git
cd int348-human-vs-bot
./run.sh
```

Your browser opens at `http://localhost:8000` (or the next free port). Press `Ctrl+C` in the terminal to stop.

No terminal? Just double-click **`open-demo.html`** inside the folder.

Want to see a full run first? **[Walkthrough with 14 screenshots](docs/walkthrough/README.md)**: every button, real timings, and how to build the same bot in UiPath.

---

## 2. What you need

| Tool | Needed? | Check it | Get it |
|---|---|---|---|
| A browser (Chrome, Edge, Firefox) | Yes | | already on your laptop |
| Git | Only to clone | `git --version` | https://git-scm.com/downloads (Windows installer includes Git Bash) |
| Python 3 | Optional, for the local server | `python --version` or `python3 --version` | https://www.python.org/downloads/ |

Without Python the demo still runs: the scripts open the HTML file directly, and that works exactly the same.

---

## 3. Step-by-step setup

### Windows with Git Bash

1. Open **Git Bash** (Start menu, type "Git Bash").
2. Go to the drive where you keep your work. Git Bash writes drives as `/c`, `/d`, `/e`:
   ```bash
   cd /d
   ```
3. Clone the repository:
   ```bash
   git clone https://github.com/rbi-international/int348-human-vs-bot.git
   ```
4. Go into the folder and start it:
   ```bash
   cd int348-human-vs-bot
   ./run.sh
   ```
5. The browser opens. Keep the Git Bash window open while you use the demo.
6. To stop, click the Git Bash window and press `Ctrl+C`.

Tip: in File Explorer you can right-click inside the folder and choose **Open Git Bash here**.

### Windows with Command Prompt or PowerShell

```bat
cd /d D:\
git clone https://github.com/rbi-international/int348-human-vs-bot.git
cd int348-human-vs-bot
run.bat
```

In PowerShell type `.\run.bat` instead of `run.bat`.
You can also simply double-click `run.bat` in File Explorer.

### macOS

```bash
cd ~/Desktop
git clone https://github.com/rbi-international/int348-human-vs-bot.git
cd int348-human-vs-bot
chmod +x run.sh
./run.sh
```

macOS already has Python 3 on most machines (`python3 --version`). If Git is missing, macOS offers to install the Command Line Tools the first time you type `git`.

### Linux

```bash
git clone https://github.com/rbi-international/int348-human-vs-bot.git
cd int348-human-vs-bot
chmod +x run.sh
./run.sh
```

### No Git installed (download ZIP)

1. Open https://github.com/rbi-international/int348-human-vs-bot
2. Click the green **Code** button, then **Download ZIP**.
3. Right-click the ZIP, choose **Extract All**.
4. Open the extracted folder and double-click **`open-demo.html`** (or `run.bat`).

If you see a folder inside a folder with the same name, go into the inner one: it is the one that contains `run.sh`.

---

## 4. Check that it works

You should see three cards:

| Card | What it is |
|---|---|
| **invoices.xlsx (source sheet)** | the 8 invoices to be entered (row 6 has a negative amount on purpose) |
| **Vendor payment portal** | the form, the buttons, and the scoreboard |
| **Robot log** | a black panel; its first line starts with `Info  Ready.` |

Quick test: click **Run Selector bot (finds by label)**. When it finishes, the scoreboard shows `8 / 8` rows handled and `8 / 8` stored correctly.

---

## 5. How to use the demo

### Controls

| Control | What it does |
|---|---|
| **Start human round** | starts the timer; you type rows from the sheet into the form and press Enter or Submit after each row. Click again (**Stop human round**) to stop |
| **Run Recorder bot (clicks by position)** | a bot that remembers *where* each box was when it was recorded, and types into those positions |
| **Run Selector bot (finds by label)** | a bot that finds each box by its *label*, the way UiPath selectors and anchors do |
| **Reset** | clears the scoreboard, the log and the stored table |
| **Shuffle fields after every submit** | the portal rearranges its boxes after each row (like rpachallenge.com) |
| **Business rule: amount must be above 0** | when ticked, the Selector bot refuses row 6 and sends it to a human |
| **Bot speed** | Slow (to watch the bot type), Normal, Instant |
| **Send to human** (next to Submit) | during the human round, hands the current row to a person instead of storing it. Use it for row 6, by hand or from your UiPath robot |

### Scoreboard

| Number | Meaning |
|---|---|
| time | seconds since the run started |
| rows handled | rows submitted or skipped |
| rows stored correctly | rows where every field matches the sheet (a row sent to a human counts as handled correctly) |
| best human / recorder / selector, s/row | best seconds per row for each player |

### What the portal stored

Every submitted row appears here. Green = correct, red = wrong fields or bad data accepted, amber = sent to a human.

---

## 6. Exercises

Do them in order. Write your answers in your notebook.

1. **Speed.** Do one human round of at least 2 rows. Then run the Selector bot at Normal speed. How many times faster is the bot per row?
2. **Break the recorder.** Tick *Shuffle fields after every submit* and run the Recorder bot. How many rows are stored correctly? Did anything crash? Why is a wrong-but-silent bot more dangerous than a crashed bot?
3. **Selectors.** With shuffle still on, run the Selector bot. Why does it still get 8 of 8?
4. **Business exception.** Untick *Business rule* and run the Selector bot. What happens to row 6? Should a bot retry this row? (Hint: system exception vs business exception.)
5. **Logs.** Read the robot log after exercise 4. Which lines are Info, Warn, Error, Trace? Which one would you search for first if the finance team complained?
6. **Build it in UiPath (lab).** `data/invoices.csv` has the same 8 rows. In UiPath Studio:
   - Read the CSV with **Read CSV** into a DataTable.
   - Open `http://localhost:8000` with **Use Application/Browser**.
   - For each row, **Type Into** each field, targeting the field by its label, then **Click** Submit.
   - Turn on shuffle. Does your bot still get 8 of 8? If not, fix your selectors.
   - Add an **If** before typing: if `CDec(row("Amount")) <= 0`, **Throw** a `BusinessRuleException` and **Log Message** at Warn level.

---

## 7. Project structure

```
int348-human-vs-bot/
├── README.md              this guide
├── open-demo.html         double-click to open the demo (no setup)
├── server.py              local web server; also writes the robot log file
├── run.sh                 launcher for Git Bash, macOS, Linux
├── run.bat                launcher for Windows (double-click)
├── .gitattributes         keeps line endings correct for the scripts
├── logs/                  robot_YYYY-MM-DD.log files appear here (not committed)
├── src/                   the web app (this folder is served)
│   ├── index.html         page layout
│   ├── css/
│   │   └── style.css      all styling
│   └── js/
│       ├── data.js        the 8 invoice rows and the portal fields
│       └── app.js         race logic, both bots, logging, scoring
├── data/
│   └── invoices.csv       same 8 rows as CSV, for the UiPath lab
└── docs/
    ├── walkthrough/       full run with 14 screenshots + UiPath lab steps
    ├── uipath-lab.md      install UiPath Studio and build the robot for this portal
    ├── student-setup.md   short setup sheet for students
    └── classroom-guide.md plan for running it in class (instructor)
```

### What `run.sh` does

1. Checks that it is in the project folder (`src/` and `server.py` next to it).
2. Looks for a working Python (`python3`, `python`, `py`). It skips the fake Windows Store `python` that only opens the Store.
3. Finds a free port from 8000 to 8020 (or uses the one you pass: `./run.sh 9000`).
4. Starts `server.py` on `127.0.0.1` only, so nobody else on the network can reach it. `server.py` serves `src/` and writes the robot log file.
5. Opens your browser (`explorer.exe` on Windows, `open` on macOS, `xdg-open` on Linux).
6. If there is no Python, it opens `src/index.html` directly instead.

`run.bat` does the same on Windows, on port 8000.

---

## 8. How it works

All logic is in `src/js/app.js`.

- **Recorder bot** (`runBot("rec")`): reads the input boxes in on-screen order and types the values in the order it remembers (Invoice, Vendor, Email, Amount, Date). After a shuffle, the order on screen is different, so values land in the wrong boxes. Like a recorded click at fixed coordinates.
- **Selector bot** (`runBot("sel")`): for each field it finds the `<label>` with the right text, then the input that label points to. Position does not matter. Like a UiPath selector or anchor-based target.
- **Business rule**: before typing a row, the Selector bot checks `amount > 0`. If not, it logs a `Warn` line (`BusinessRuleException ...`) and skips the row, the way a REFramework process marks a transaction as a business exception and moves on.
- **Judge**: after each submit, the stored values are compared with the source sheet to decide correct, wrong, or bad data accepted.

---

## 9. Change the data

Edit the `ROWS` list in `src/js/data.js`. Each row has `inv`, `vendor`, `email`, `amount`, `date`. Save, then refresh the browser.

If you use the CSV in the UiPath lab, update `data/invoices.csv` too.

---

### Robot log files

Every line you see in the **Robot log** panel is also saved, three ways:

| Where | When | How |
|---|---|---|
| `logs/robot_YYYY-MM-DD.log` | running through `./run.sh`, `run.bat` or `python server.py` | written automatically, one file per day |
| A downloaded `robot_log_....log` | any time, even when opened as a file | click **Download log** under the log panel |
| Browser memory | while the page is open | shown in the panel; cleared by Reset or refresh |

The panel shows where it is saving (`Saving to file: logs/robot_2026-12-02.log`).

Each line is one JSON object with the same field names the UiPath Robot uses:

```json
{"message": "BusinessRuleException on INV-1046: amount -4500 is not above 0. Skipped, sent to human queue.", "level": "Warn", "logType": "User", "timeStamp": "2026-12-02T10:41:07.512+05:30", "fileName": "Main", "processName": "HumanVsBot_Demo", "robotName": "SelectorBot", "machineName": "LAPTOP-01", "jobId": "6b1f2c0e-41d7-4e7b-9a2f-0c8e5d3a7b19"}
```

Read it in Git Bash:

```bash
cat logs/robot_*.log                       # everything
grep '"level": "Warn"' logs/robot_*.log    # only warnings
grep SelectorBot logs/robot_*.log | wc -l  # how many lines the Selector bot wrote
```

**How this maps to UiPath.** On your laptop, a UiPath Robot writes the same kind of JSON lines to local log files (`%LocalAppData%\UiPath\Logs`). When the robot is connected to **Orchestrator** in the cloud, the same entries are also sent there and appear under **Orchestrator > Jobs > View Logs**, searchable by level, robot and process. This demo's `logs/` folder plays the local part; Orchestrator is the "later, on the cloud" part.

## 10. Troubleshooting

| What you see | Why | What to do |
|---|---|---|
| `git: command not found` | Git is not installed | install from https://git-scm.com/downloads, or use [Download ZIP](#no-git-installed-download-zip) |
| `bash: ./run.sh: Permission denied` | the file is not marked executable | `bash run.sh`, or `chmod +x run.sh` then `./run.sh` |
| `$'\r': command not found` or `bad interpreter` | the file got Windows line endings | `sed -i 's/\r$//' run.sh` then `./run.sh` |
| `bash: ./run.sh: No such file or directory` | you are in the wrong folder | `ls` should list `run.sh`. If not, `cd` into the right folder (maybe an inner folder with the same name) |
| Typing `python` opens the Microsoft Store | Windows has a fake `python` shortcut | nothing to do, the scripts skip it. To install real Python, get it from python.org and tick *Add Python to PATH* |
| `Python not found. Opening the demo straight from the file` | no Python installed | fine, the demo works the same from the file |
| `Address already in use` | another program uses the port | `./run.sh` already picks the next free port; or choose one: `./run.sh 9000` |
| Browser says "This site can't be reached" | the server stopped (window closed or `Ctrl+C`) | run `./run.sh` again, or double-click `open-demo.html` |
| The browser does not open by itself | some systems block auto-open | copy the address printed in the terminal (for example `http://localhost:8000`) into the browser |
| Page loads but has no colours, or buttons do nothing | `css/` or `js/` is missing | re-clone or re-extract; check that `src/css/style.css` and `src/js/app.js` exist |
| Old version still showing after an update | browser cache | press `Ctrl+F5` (Windows) or `Cmd+Shift+R` (macOS) |
| `fatal: destination path 'int348-human-vs-bot' already exists` | you cloned before | `cd int348-human-vs-bot` and `git pull`, or delete the old folder first |
| macOS: "cannot be opened because it is from an unidentified developer" | Gatekeeper | in Terminal: `chmod +x run.sh` then `./run.sh` |
| Antivirus warns about `run.bat` | batch files are often flagged | open `run.bat` in Notepad to see it only starts `server.py`; or use `open-demo.html` |
| No `logs/robot_....log` file appears | the page was opened as a file, not through the server | start with `./run.sh` or `run.bat`; or click **Download log** |

---

## 11. FAQ

**Does it need the internet?**
No. Everything runs on your laptop. The local server listens only on `127.0.0.1`.

**Do I need UiPath installed?**
Not for the demo. Only for exercise 6.

**Can I open it on my phone?**
Not from the server (it only listens on your own laptop). Use a laptop or desktop.

**Is it safe to run?**
`run.sh` and `run.bat` only start `server.py`, which uses Python's built-in web server to serve the `src` folder and append log lines to `logs/`. It listens on your own laptop only. Open the files in any editor to read every line.

**Where are the logs kept?**
In `logs/robot_YYYY-MM-DD.log` on your laptop (see [Robot log files](#robot-log-files)). Nothing is sent anywhere else.

**Why does the Recorder bot not crash when it types into the wrong boxes?**
Because the portal accepts any text in any box. That is exactly the danger: wrong data with no error. Real bots need selectors, validation and logs.

---

## 12. Get the latest version

```bash
cd int348-human-vs-bot
git pull
```

Then refresh the browser with `Ctrl+F5`.

---

INT348 Bot Automation, School of Computer Science and Engineering, Lovely Professional University. Maintained by Rohit Bharti.
