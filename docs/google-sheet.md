# Connecting the game to the Google Sheet

Do this once. You need edit access to the Sheet.

1. Copy the script. In PowerShell, in the project folder:
   `Get-Content tools/sheet/Code.gs -Raw -Encoding UTF8 | Set-Clipboard`
2. Open the Sheet, then **Extensions > Apps Script**. Delete what is there, paste, and save.
3. Choose **setup** in the list beside Debug and press **Run**. Google asks for permission the first time.
   The Sheet now has two new tabs, **Responses** and **Summary**.
4. **Deploy > New deployment > Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Press **Deploy**.
5. Copy the web app address. It ends in `/exec`.
6. Put it in `sheet.js`: `const config = { url: "https://script.google.com/macros/s/.../exec" };`

To check it, open the address in a browser. It should say the game is ready to save results.

## What is saved

One row per game, only for players who ticked the box on the start page. The row appears after Sunday and is updated after every day.
In the message columns (such as `email-04`), 1 is right and 0 is wrong. Summary counts only finished first attempts.

## Before the real respondents

- Delete the test rows in **Responses**, but keep the first row.
- After changing `Code.gs`, paste it again, then **Deploy > Manage deployments > Edit > New version**. The address stays the same.
- If a scored message is added or removed, change `MESSAGES` in `Code.gs` too.
