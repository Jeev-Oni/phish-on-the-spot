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
Results of players under 18 are never saved.

## Keeping the Sheet safe

- In **Share**, use **Restricted** and add only the group as editors. Anyone who can edit the Sheet can also change its script.
- The permission screen should ask only for the spreadsheet this script is in. That is what `@OnlyCurrentDoc` is for.
- Opening the web app address never shows results. It can only receive them.
- The address can be seen by anyone who plays, so a made-up result can still be sent. The script refuses scores that don't match the answers,
  but it can't know who sent them. Look for odd rows before using the results, such as many games in the same minute.
- Nicknames are typed by strangers. Don't open a link you see in that column.

## The phishing failure index

Summary shows which age group fails which category: email, text messages, social media and websites.

- From Monday to Friday, every player gets 6 messages in each category: 5 on its own day and 1 on Friday. Sunday isn't counted, because it comes before any explanation.
- A player **failed** a category when 3 or more of its 6 messages were wrong. Trusting a scam and doubting a real message both count as wrong.
- The index is the share of an age group that failed. Example: 10 players aged 45 to 59, 4 of them failed Websites, so the index is 40%.
- To use another limit, change `FAILED` in `Code.gs` and run **setup** again.

An index from only a few players can change a lot with one more player, so always report the number of players beside it.

## Before the real respondents

- Delete the test rows in **Responses**, but keep the first row.
- After changing `Code.gs`, paste it again, run **setup**, then **Deploy > Manage deployments > Edit > New version**. The address stays the same.
- When the columns change, the old results move to a tab named **Responses old 1** and a new **Responses** tab is started. Run **setup** again so Summary uses the new tab.
- If a scored message is added or removed, change `MESSAGES` in `Code.gs` too. The same goes for the wallet prices in `checkScores`.
