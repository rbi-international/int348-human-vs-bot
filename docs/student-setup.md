# Student setup: run the Human vs Bot demo on your laptop

Takes 2 minutes. Pick **one** of the three ways below. All three show the same demo.

## Step 0: get the folder

**With Git (recommended).** Open Git Bash and run:

```bash
cd /d
git clone https://github.com/rbi-international/int348-human-vs-bot.git
cd int348-human-vs-bot
```

**Without Git.** Open https://github.com/rbi-international/int348-human-vs-bot, click the green **Code** button, then **Download ZIP**. Right-click the ZIP, choose **Extract All**, and open the extracted folder.

Either way, the folder should contain:

```
data   docs   src   open-demo.html   README.md   run.bat   run.sh
```

If you see another folder with the same name inside, go into that one.

## Way 1: double-click (easiest, works everywhere)

Double-click **`open-demo.html`**. The demo opens in your browser. No installation needed.

## Way 2: Windows launcher

Double-click **`run.bat`**. A black window opens and the browser goes to `http://localhost:8000`.
Keep the black window open while you use the demo. Close it when you are done.
If you have no Python, it opens the demo from the file instead (same as Way 1).

## Way 3: Git Bash (Windows), Terminal (macOS / Linux)

```bash
cd /d/int348-human-vs-bot   # Git Bash path for D:\int348-human-vs-bot. On macOS: cd ~/Desktop/int348-human-vs-bot
./run.sh
```

The terminal prints the address, for example `http://localhost:8000`, and opens the browser.
Press `Ctrl+C` in the terminal to stop.

Path tip for Git Bash: `D:\int348-human-vs-bot` is written `/d/int348-human-vs-bot`, and `C:\Users\you\Desktop` is `/c/Users/you/Desktop`. You can also right-click inside the folder and choose **Open Git Bash here**.

## Check it worked

You should see three cards: **invoices.xlsx (source sheet)**, **Vendor payment portal** and **Robot log**. The log's first line says `Ready.`

Quick test: click **Run Selector bot (finds by label)**. The scoreboard should end at `8 / 8` rows handled.

## Troubleshooting

| What you see | What to do |
|---|---|
| `bash: ./run.sh: Permission denied` | Run `bash run.sh` |
| `$'\r': command not found` | Run `sed -i 's/\r$//' run.sh`, then `./run.sh` |
| `No such file or directory` | You are in the wrong folder. Run `ls` and check that `run.sh` is listed, then `cd` into the right folder |
| `python` opens the Microsoft Store | Ignore it. The scripts skip that fake Python and fall back to opening the file |
| `Address already in use` | Run `./run.sh 9000` (any free number) |
| Browser shows "This site can't be reached" | The server window was closed. Start `run.sh` or `run.bat` again, or use Way 1 |
| Blank page or no buttons work | Make sure the `src` folder still has `css` and `js` inside. Re-extract the zip |
| Mac: "cannot be opened because it is from an unidentified developer" | In Terminal run `chmod +x run.sh` then `./run.sh` |

## Optional: check your Python

```bash
python --version      # Windows
python3 --version     # macOS / Linux
```

Any Python 3 works. If it is missing, use Way 1. You do not need to install anything.

## Lab extension (after class)

`data/invoices.csv` holds the 8 rows in the source sheet. Try building a UiPath bot that reads this CSV and fills the portal at `http://localhost:8000`, finding each field by its label. Then tick **Shuffle fields after every submit** and see if your bot still gets all 8 right.
