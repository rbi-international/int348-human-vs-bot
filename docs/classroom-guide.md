# Classroom guide

About 7 minutes in total: 4 for the race, 3 for "break the bot".

## Before class

1. In Git Bash, `cd` into the folder containing `run.sh` and run `./run.sh`.
2. Check that `http://localhost:8000` opens on the projector screen.
3. Set **Bot speed** to **Slow** for the first bot run.

## Part 1: the race

1. **Human round.** Click *Start human round*. A volunteer types rows from the source sheet into the portal and presses Enter or Submit after each row. Click *Stop human round* after 2 or 3 rows. The scoreboard shows seconds per row.
2. **Selector bot.** Click *Run Selector bot*. The class watches it type at Slow speed. Switch to *Normal* and run it again.
3. Compare seconds per row: human against bot.
4. Point at row 6 in the robot log: the negative amount is logged as a **Warn** and sent to the human queue instead of being entered.

## Part 2: break the bot

1. Tick **Shuffle fields after every submit**. The portal now rearranges its fields after every row, like rpachallenge.com.
2. Click *Run Recorder bot*. It types by screen position, so after the first shuffle the data lands in the wrong boxes. Accuracy drops to about 1 of 8, and nothing crashes. That is the dangerous part.
3. Click *Run Selector bot*. It finds each field by its label and stays at 8 of 8.
4. Untick **Business rule: amount must be above 0** and run the Selector bot again. Row 6 is now stored as bad data.

Click *Reset* between demos.

## What each part teaches

| On screen | Course topic |
|---|---|
| `invoices.xlsx` table | Excel Read Range into a DataTable |
| Recorder bot | Recording by screen position, and why it is fragile |
| Selector bot | UiPath selectors and anchors |
| Row 6 skipped | BusinessRuleException, Try Catch |
| Robot log | Log Message levels: Trace, Info, Warn, Error |
| Shuffle | Dynamic web pages |

## Lab extension

`data/invoices.csv` holds the same 8 rows. Students can build a UiPath bot that reads it with Read CSV or Read Range and fills the portal at `http://localhost:8000`, using selectors on the field labels.
