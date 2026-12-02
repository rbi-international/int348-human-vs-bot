# Walkthrough: every button, every result, and how to do it in UiPath

This is a real run of the demo in Chrome on 2 December 2026, at `http://localhost:8000`, with 14 screenshots. The times are what this run measured; your numbers will differ a little.

## Results in one table

| Run | Settings | Rows handled | Stored correctly | Seconds per row |
|---|---|---|---|---|
| Human | 2 rows typed, then stopped | 2 / 8 | 2 / 2 | **22.2** |
| Selector bot | Slow | 8 / 8 | 8 / 8 | 4.29 |
| Selector bot | Normal | 8 / 8 | 8 / 8 | 1.35 |
| Selector bot | Instant | 8 / 8 | 8 / 8 | 0.02 |
| Recorder bot | Shuffle on | 8 / 8 | **1 / 8** | 1.53 |
| Selector bot | Shuffle on | 8 / 8 | 8 / 8 | 1.33 |
| Selector bot | Shuffle on, business rule **off** | 8 / 8 | 7 / 8 (row 6 = bad data accepted) | 0.02 |

At Normal speed the bot was about 16 times faster per row than the human. At Instant it was about 1,000 times faster. The real lesson is the Recorder row: it was fast, finished every row, and got 7 out of 8 wrong without a single crash.

---

## Step 1: the starting screen

![Start screen](img/01-start.jpg)

Three cards:

- **invoices.xlsx (source sheet)**: the 8 invoices to enter. Row 6 has `-4500` in red on purpose.
- **Vendor payment portal**: the buttons, the options, the form, and the scoreboard.
- **Robot log**: the black panel. Under it, `Saving to file: logs\robot_2026-12-02.log` shows the log is also being written to disk, and **Download log** saves a copy through the browser.

**In UiPath:** the source sheet is what a bot reads with **Read Range** (Excel) or **Read CSV** into a **DataTable**. The portal is any web application the bot must type into. The robot log is what the **Log Message** activity writes.

---

## Step 2: the human round

![Human typing row 1](img/02-human-typing.jpg)

**Start human round** starts the timer and turns into **Stop human round**. The current row in the source sheet turns yellow. You type each field, press `Tab` to move to the next box, and press `Enter` (or click **Submit**) to store the row. The log records `Human round started. Timer running.`

![Human done](img/03-human-done.jpg)

After 2 rows, clicking **Stop human round** ends the run: 2 rows in 44.5 s, so **22.2 seconds per row**. The log shows `Warn Human round stopped early`, and the "What the portal stored" table shows both rows as **correct**.

**In UiPath:** this is the **time study** companies do before automating. They measure how long a person takes per transaction, and the business case compares that with the bot.

---

## Step 3: the Selector bot at three speeds

**Bot speed** controls how fast the bot types. It exists so people can watch; real robots always run at full speed.

### Slow

![Selector slow, first row](img/04-selector-slow-typing.jpg)

**Run Selector bot (finds by label)** starts. The yellow dot is the bot's "cursor", and the yellow outline is the box it is typing into. The log shows `SelectorBot started. Reading invoices.xlsx into a DataTable (8 rows)`, then a `Trace Row 1` line and an `Info INV-1041 stored` line for each row.

![Selector slow, in progress](img/05-selector-slow-progress.jpg)

After each submit, the form flashes green and the stored table grows.

![Selector slow, done](img/06-selector-slow-done.jpg)

The run finishes with 8 of 8 rows handled and 8 of 8 correct, at **4.29 s per row**. Row 6 shows **sent to human**, and the log has a yellow line: `Warn BusinessRuleException on INV-1046: amount -4500 is not above 0. Skipped, sent to human queue.`

### Normal

![Selector normal, typing](img/07-selector-normal-typing.jpg)
![Selector normal, done](img/08-selector-normal-done.jpg)

**Reset** clears the scoreboard, the log panel and the stored table. The log *file* keeps everything. At Normal speed the bot takes **1.35 s per row**.

### Instant

![Selector instant, done](img/09-selector-instant-done.jpg)

All 8 rows in 0.1 s, **0.02 s per row**.

**In UiPath:** the Selector bot is a **Type Into** activity for each field, plus a **Click** on Submit. Each activity finds its box with a **selector** or a **Unified Target** (selector plus anchor plus image), not by screen position. Slow speed corresponds to **Slow Step** while debugging, or **Delay Before/After** on an activity.

---

## Step 4: break the bot (Shuffle fields on, Recorder bot)

**Shuffle fields after every submit** makes the portal rearrange its boxes after every row. Many real websites behave like this after a redesign, or because of different screen sizes.

![Recorder bot with shuffle, typing](img/10-recorder-shuffle-typing.jpg)

**Run Recorder bot (clicks by position)** remembers *where* each box was when it was "recorded". After the first shuffle, it types into whatever box is now in that spot: the email lands in "Invoice date" and the amount in "Invoice No". The log turns red: `Error INV-1042 stored with problem: all fields wrong`.

![Recorder bot with shuffle, done](img/11-recorder-shuffle-done.jpg)

It finished every row, fast (1.53 s per row), but stored only **1 of 8 correctly**. Nothing crashed. The portal happily accepted the junk. Silent wrong data like this is worse than a crash.

**In UiPath:** this is what happens with **recorded clicks at fixed coordinates**, or with fragile selectors that depend on position (for example an index like `idx='3'`).

---

## Step 5: the Selector bot with shuffle on

![Selector bot with shuffle, typing](img/12-selector-shuffle-typing.jpg)

Same shuffled portal. The Selector bot finds each box by its **label** ("Invoice No", "Vendor email" and so on), so it types into the right box wherever that box has moved.

![Selector bot with shuffle, done](img/13-selector-shuffle-done.jpg)

The result is 8 of 8 correct at 1.33 s per row, with row 6 sent to a person.

**In UiPath:** use selectors built on stable attributes (`aaname`, `id`, `name`) or an **anchor** (the label next to the box). Check them in **UI Explorer**. With Modern activities, **Unified Target** combines a selector, a fuzzy selector, an image and anchors.

---

## Step 6: turn off the business rule

![Business rule off](img/14-rule-off-bad-data.jpg)

Unticking **Business rule: amount must be above 0** and running again stores row 6 as **bad data accepted** (red), so only 7 of 8 rows are correct. The log shows `Error INV-1046 stored with problem: bad data accepted`.

**In UiPath:** a business rule is an **If** (or **Flow Decision**) that checks the data before typing it, followed by `Throw New BusinessRuleException("...")`. In **REFramework** this marks just that transaction as *Failed (Business)*: it is not retried, it appears in the Orchestrator queue for a person, and the robot carries on with the next invoice.

---

## Every control, what it does, and its UiPath equivalent

| Control | What it does here | In UiPath |
|---|---|---|
| Source sheet (invoices.xlsx) | the input data | Read Range / Read CSV into a DataTable, then For Each Row |
| Start / Stop human round | timer for a person typing | the time study before automation |
| Run Recorder bot | types by screen position | Recorder output with fixed coordinates or positional selectors |
| Run Selector bot | finds each box by its label | Type Into / Click with a selector, anchor or Unified Target |
| Reset | clears scoreboard, log panel and stored table | a fresh job; REFramework's Init state |
| Shuffle fields | moves boxes after every submit | a website redesign; testing selector robustness |
| Business rule | refuses amounts of 0 or less | If + Throw BusinessRuleException |
| Bot speed | Slow / Normal / Instant | Slow Step in debug, Delay Before/After; production runs at full speed |
| Scoreboard | time, rows handled, rows correct, seconds per row | Orchestrator queue and job statistics, Insights dashboards |
| Robot log panel | Trace, Info, Warn, Error lines | Log Message activity; Studio's Output panel |
| `logs/robot_YYYY-MM-DD.log` | same lines as JSON, on disk | robot log files on the machine (`%LocalAppData%\UiPath\Logs`) |
| Download log | save the log through the browser | exporting logs from Orchestrator > Jobs > View Logs |
| What the portal stored | green correct, red wrong, amber to a person | queue item status: Successful, Failed (Application), Failed (Business) |

---

## What more you can try

1. **Beat your own time.** Do the human round again with `Tab` and `Enter` only, no mouse. How close can you get to 10 seconds per row?
2. **Shuffle during your human round.** Tick Shuffle, then do a human round. You will slow down, but you will still be correct, because you read the labels. That is exactly what the Selector bot does.
3. **Change the data.** Edit `src/js/data.js`: add a ninth invoice with an empty email, or a vendor name with a comma. Refresh and run the Selector bot. What should a business rule check?
4. **Read the log file.** In Git Bash, in the project folder:
   ```bash
   cat logs/robot_*.log | tail -5
   grep '"level": "Warn"' logs/robot_*.log
   grep -c RecorderBot logs/robot_*.log
   ```
5. **Compare the two bots in the log.** Count `Error` lines for RecorderBot against SelectorBot after a shuffled run.

---

## Build the same bot in UiPath (lab)

You need UiPath Studio (the Community Edition is free) and the **UiPath extension for Chrome**, installed from Studio > Tools > Extensions.

1. Start the demo with `./run.sh` and keep `http://localhost:8000` open.
2. In Studio: **New > Process**, named `InvoiceEntryBot`.
3. **Read CSV**: file `data\invoices.csv`, output `dtInvoices` (DataTable), with **Add headers** ticked.
4. **Use Application/Browser**: indicate the Chrome tab at `http://localhost:8000`.
5. Inside it, **Click** on *Start human round*. The portal only accepts Submit while a round is running, so your UiPath robot plays the "human".
6. **For Each Row in Data Table** over `dtInvoices`. Inside it:
   - **If** `CDec(CurrentRow("Amount").ToString) <= 0`. Then: **Log Message** (Warn) `"Skipping " + CurrentRow("InvoiceNo").ToString + ": amount not above 0"` and **Continue**.
   - **Type Into** *Invoice No* with `CurrentRow("InvoiceNo").ToString`. When you indicate the box, also indicate its **label** as the anchor.
   - Do the same for *Vendor name* (`Vendor`), *Vendor email* (`Email`), *Amount (Rs)* (`Amount`) and *Invoice date* (`Date`).
   - **Click** *Submit*.
   - **Log Message** (Info) `CurrentRow("InvoiceNo").ToString + " stored"`.
7. After the loop, **Click** *Stop human round*.
8. **Run** it. The scoreboard should show 7 correct and row 6 skipped by your bot.
9. **Now tick Shuffle** on the page, Reset, and run your bot again. If your targets used anchors (labels), you still get 7 correct. If not, see which fields went wrong, fix the targets in **UI Explorer**, and run again.
10. **Stretch goal:** wrap the row's steps in **Try Catch**. Catch `BusinessRuleException` and log it at Warn; catch `Exception`, log it at Error and take a screenshot. That is the core of what REFramework does for you.

Compare your robot's seconds per row on the portal's scoreboard with your human round.
