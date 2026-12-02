# Run the demo with a real UiPath robot

This guide installs UiPath Studio (free Community Edition) on Windows and builds a robot that fills the demo portal at `http://localhost:8000`, the same job as the built-in Selector bot.

Time: about 30 minutes for the install, 20 minutes for the build. Do the whole thing once before class.

---

## Part A: install UiPath Studio

You need Windows 10 or 11, Chrome (or Edge), and an internet connection for sign-up and activation.

1. **Create a free account.** Open `https://cloud.uipath.com` and sign up (Google, Microsoft, LinkedIn or email). Choose the **Community** plan when asked. You get an organisation (Automation Cloud) for free.
2. **Download Studio.** In Automation Cloud, on the Home page, click **Download Studio** (also under **Resource Center**). The file is called `UiPathPlatform.msi` (older pages name it `UiPathStudioCommunity.msi`; both are fine).
   - If you get `UiPathPlatformRobot.msi`, you clicked the Robot link. Go back and choose Studio.
3. **Install.** Double-click the `.msi`. Choose **Quick** (recommended for Community users) and **Install**. Quick installs Studio, Assistant and a user-mode Robot, no admin rights needed. If Chrome is installed, the Chrome extension option is usually ticked; leave it ticked.
4. **Sign in.** Open **UiPath Studio**. Choose **Sign in** and use the same account as step 1. Studio activates with the Community licence.
5. **Profile.** If Studio asks, pick the **UiPath Studio** profile (StudioX is now built into it in 2025.10 and later).
6. **Chrome extension.** In Studio: **Home > Tools > UiPath Extensions > Chrome > Install** (method: **Current User**). Then in Chrome open `chrome://extensions` and check that **UiPath Browser Automation** is **On**. Restart Chrome.
   - Use Edge instead? Same place, choose **Edge**, then check `edge://extensions`.

Check: Studio opens, the bottom-left shows you are signed in, and the UiPath extension is on in Chrome.

---

## Part B: start the demo

In Git Bash, inside the repo:

```bash
./run.sh
```

Keep the terminal open and the page at `http://localhost:8000` open in Chrome. Use the server (not `open-demo.html`): the robot needs a stable address.

What the robot will use on the page:

| On screen | id | What the robot does |
|---|---|---|
| Start human round | `btnHuman` | Click once at the start. The portal accepts Submit only while a round runs |
| Invoice No | `in_inv` | Type `InvoiceNo` |
| Vendor name | `in_vendor` | Type `Vendor` |
| Vendor email | `in_email` | Type `Email` |
| Amount (Rs) | `in_amount` | Type `Amount` |
| Invoice date | `in_date` | Type `Date` |
| Submit | `btnSubmit` | Click after each good row |
| Send to human | `btnSkip` | Click for a row that fails the business rule (row 6) |
| Shuffle fields after every submit | `optShuffle` | You tick it by hand for the second run |

The portal checks rows **in order**, so a bad row must be handed over with **Send to human**, not just skipped, or every later row is judged against the wrong invoice.

You do not click **Stop**: the round ends by itself after row 8.

---

## Part C: build the robot

1. **New project.** Studio **Home > Start > Process**. Name `InvoiceEntryBot`, location your choice, language **VB**, compatibility **Windows**. Create.
2. **Copy the data.** Put a copy of `data/invoices.csv` from the repo into the project folder (next to `Main.xaml`).
3. **Variables.** Open `Main.xaml`, in the **Variables** panel add `dtInvoices`, type `DataTable` (Browse for Types > `System.Data.DataTable`).
4. **Read CSV.** Search **Read CSV** in Activities, drag it in.
   - File path: `"invoices.csv"`
   - Output to: `dtInvoices`
   - **Has headers**: ticked
   All columns come in as text, which is what we want (the date stays `02-12-2026`).
5. **Use Application/Browser.** Drag it below Read CSV. Click **Indicate application** and click on the demo page in Chrome.
   - Browser URL: `"http://localhost:8000"`
   - Open: **IfNotOpen**, Close: **Never**
   Everything below goes **inside** its Do block.
6. **Click Start.** **Click** activity, **Indicate target on screen**, click **Start human round**, confirm.
   - Open the target's **Selector** and keep only the id: `<webctrl id='btnHuman' tag='BUTTON' />`. The button text changes during the round, so do not match on its text.
7. **Loop.** **For Each Row in Data Table**, In: `dtInvoices`. Inside its Body:
   1. **Log Message**, level **Trace**: `"Row " + CurrentRow("InvoiceNo").ToString`
   2. **If**, condition: `CDec(CurrentRow("Amount").ToString) <= 0`
      - **Then:**
        - **Log Message**, level **Warn**: `"BusinessRuleException on " + CurrentRow("InvoiceNo").ToString + ": amount not above 0, sent to human"`
        - **Click** on **Send to human** (selector `<webctrl id='btnSkip' tag='BUTTON' />`)
      - **Else:**
        - **Type Into** *Invoice No*: indicate the box; if Studio asks for an anchor, click the label *Invoice No*. Text: `CurrentRow("InvoiceNo").ToString`
        - **Type Into** *Vendor name*: `CurrentRow("Vendor").ToString`
        - **Type Into** *Vendor email*: `CurrentRow("Email").ToString`
        - **Type Into** *Amount (Rs)*: `CurrentRow("Amount").ToString`
        - **Type Into** *Invoice date*: `CurrentRow("Date").ToString`
        - **Click** on **Submit**
        - **Log Message**, level **Info**: `CurrentRow("InvoiceNo").ToString + " stored"`
8. **Save** (Ctrl+S).

### Check every target

For each Type Into, open its target and look at the selector. It should be, for example:

```xml
<webctrl id='in_email' tag='INPUT' />
```

If you see `idx=` or `parentid=` in it, delete those parts: they depend on position. Use **UI Explorer** (ribbon, or right-click the target > Open in UI Explorer) and **Validate**; the target must turn green.

Window (application) selector, if you need to set it by hand:

```xml
<html app='chrome.exe' title='Human vs Bot*' />
```

---

## Part D: run it

1. In the page, click **Reset**. Untick Shuffle.
2. In Studio: **Debug File** (F6) with **Slow Step** on, for a first look. Watch rows go into the portal. Stop with Shift+F5 if something is wrong.
3. Then **Run File** (Ctrl+F6).
4. Expected on the page: **8 / 8 rows handled, 8 / 8 stored correctly**; row 6 shows **sent to human**. The robot plays the "human" here, so its time shows in **best human, s/row**.
5. Expected in Studio **Output** panel: 7 lines `INV-104x stored` (Info) and 1 Warn for INV-1046.
6. **Second run, the real test:** Reset, tick **Shuffle fields after every submit**, run again. Still 8 / 8 if your selectors use ids or labels.

Logs:
- the page's file: `logs/robot_YYYY-MM-DD.log` in the repo (lines from your robot have `"robotName": "Human"`)
- UiPath's own robot logs: `%LocalAppData%\UiPath\Logs` (paste in the Explorer address bar)

---

## If it fails

| What you see | Fix |
|---|---|
| Studio cannot find the browser / "Cannot communicate with the browser" | Extension not on. Home > Tools > UiPath Extensions > Chrome > Install, then `chrome://extensions`, turn it on, restart Chrome |
| Click on Start works once, then later runs fail | The selector still has the button text. Keep only `id='btnHuman'` |
| Rows 7 and 8 marked wrong | The robot skipped row 6 without clicking **Send to human** |
| Some fields typed into the wrong box after Shuffle | Selector has `idx=` or position. Edit to the id, or add the label as anchor |
| `Conversion from string "" to type 'Decimal'` | An empty line at the end of the CSV. Open it in Notepad and delete the blank last line |
| "Invoice date" wrong | Read CSV must keep text: do not convert the date; type `CurrentRow("Date").ToString` |
| Typing too fast, characters lost | Type Into > Input mode **Simulate**, or set Delay between keys |
| Page shows nothing after Submit | The round is not running. Reset, and make sure the first Click is on Start human round |

---

## Stretch goals

1. Put the Else part in **Try Catch**: catch `BusinessRuleException` (Warn) and `System.Exception` (Error + **Take Screenshot**).
2. Replace the If with **Throw** `New BusinessRuleException("Amount not above 0")` and catch it. This is how REFramework separates business and system exceptions.
3. Read the data from an Excel file instead (**Use Excel File > Read Range**).
4. **Publish** the project and run it from **UiPath Assistant**.
