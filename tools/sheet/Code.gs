/* Phish on the Spot: receives results from the game and writes them to this Google Sheet.
   Paste this into Extensions > Apps Script, run "setup" once, then deploy it as a web app.
   Every step is in docs/google-sheet.md. */

/**
 * Lets this script open only the Sheet it is in, not the owner's other files.
 * @OnlyCurrentDoc
 */

// [id, title, answer] of the 28 scored messages. Keep it the same as the game's scenarios:
// the 20 messages from Monday to Thursday first, then the 4 of test A, then the 4 of test B.
const MESSAGES = [
  ["email-04", "Order confirmation", "Legit"],
  ["email-01", "Account suspension warning", "Phishing"],
  ["email-06", "Unexpected invoice attachment", "Phishing"],
  ["email-08", "Bank transfer receipt", "Legit"],
  ["email-03", "Professor shares a form", "Phishing"],
  ["sms-04", "Login code you requested", "Legit"],
  ["sms-03", "Text asking for your code", "Phishing"],
  ["sms-01", "Locked bank account text", "Phishing"],
  ["sms-06", "Dentist appointment reminder", "Legit"],
  ["sms-07", "Order shipped text", "Legit"],
  ["social-02", "Friend sends a video", "Phishing"],
  ["social-03", "Remote job offer", "Phishing"],
  ["social-05", "Classmate shares an article", "Legit"],
  ["social-06", "Account removal notice", "Phishing"],
  ["social-07", "Block treasurer collects money", "Legit"],
  ["web-01", "Prize for the millionth visitor", "Phishing"],
  ["web-04", "New login notice", "Legit"],
  ["web-06", "Virus warning page", "Phishing"],
  ["web-05", "School login at another address", "Legit"],
  ["web-07", "Flash sale page", "Phishing"],
  ["email-05", "Password reset you requested", "Legit"],
  ["sms-02", "Parcel on hold", "Phishing"],
  ["social-04", "University enrollment announcement", "Legit"],
  ["web-02", "Bank login page", "Phishing"],
  ["email-10", "Security alert after your own login", "Legit"],
  ["social-01", "Giveaway winner", "Phishing"],
  ["web-03", "Student portal login page", "Phishing"],
  ["sms-05", "Promo expiry reminder", "Legit"]
];

// The age groups on the start page. Keep them the same as in index.html.
// "Under 18" is left out on purpose: those results are never saved.
const AGES = ["18 to 24", "25 to 34", "35 to 44", "45 to 59", "60 and up"];

// Every player gets 6 messages of each kind from Monday to Friday.
// A player failed a category when this many or more of the 6 were wrong.
const CATEGORIES = ["Email", "Text messages", "Social media", "Websites"];
const FAILED = 3;
const wrong = category => category + " wrong (of 6)";

// [column, highest value allowed]. Text columns have no highest value.
const COLUMNS = [
  ["ID"], ["Nickname"], ["Age group"], ["Attempt", 1000], ["Test order"], ["Started", 1e14], ["Last saved"],
  ["Days finished", 6], ["Finished"],
  ["Warm-up (of 4)", 4], ["Final (of 4)", 4], ["Change", 4], ["Score (of 28)", 28],
  ["Phishing caught (of 15)", 15], ["Legit recognized (of 13)", 13], ["Strongest clue (of 28)", 28],
  ["Wallet left", 10000], ["Reading seconds", 1e6], ["Looked closer", 28]
].concat(CATEGORIES.map(c => [wrong(c), 6])).concat(MESSAGES.map(m => [m[0], 1]));
const NAMES = COLUMNS.map(c => c[0]);
const MAX_ROWS = 2000; // stops anyone from filling the Sheet

function doPost(e) {
  try {
    const text = e.postData.contents;
    if (text.length > 5000) throw new Error("Too long");
    const row = clean(JSON.parse(text)); // bad requests stop here, so they never hold up a real player
    const lock = LockService.getScriptLock();
    lock.waitLock(20000); // two players can finish at the same moment
    try {
      save(row);
      SpreadsheetApp.flush(); // finish writing before the next player's turn
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err.message || err) });
  }
}

// Opening the web app address in a browser shows this
function doGet() { return reply({ ok: true, message: "Phish on the Spot is ready to save results." }); }

const reply = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);

/* Anyone can send anything to a web app, so only values the game could have sent are kept */
function clean(data) {
  if (!/^[A-Za-z0-9][\w-]{7,59}$/.test(data["ID"])) throw new Error("No ID");
  if (AGES.indexOf(data["Age group"]) < 0) throw new Error("Unknown age group");
  if (["AB", "BA"].indexOf(data["Test order"]) < 0) throw new Error("Unknown test order");
  if (["Yes", "No"].indexOf(data["Finished"]) < 0) throw new Error("Unknown finished value");
  const row = COLUMNS.map(([name, max]) => {
    const v = data[name];
    if (v === undefined || v === null) return "";
    if (name === "Nickname") return nickname(v);
    if (max === undefined) return String(v);
    const low = name === "Change" ? -4 : name === "Attempt" ? 1 : 0;
    if (!Number.isInteger(v) || v < low || v > max) throw new Error("Bad value: " + name);
    return v;
  });
  if ((data["Finished"] === "Yes") !== (data["Days finished"] === 6)) throw new Error("Finished doesn't match the days");
  if (data["Finished"] === "Yes") checkScores(data);
  if (row[NAMES.indexOf("Started")]) row[NAMES.indexOf("Started")] = new Date(data["Started"]);
  row[NAMES.indexOf("Last saved")] = new Date();
  return row;
}

/* A finished game has all 28 answers, so its scores can be worked out again here.
   When they don't match, the result was made up. 500 and 100 are the prices in story.js. */
function checkScores(data) {
  const count = (list, value) => list.filter(m => data[m[0]] === value).length;
  const week = MESSAGES.slice(0, 20), a = MESSAGES.slice(20, 24), b = MESSAGES.slice(24);
  const [warm, final] = data["Test order"] === "AB" ? [a, b] : [b, a];
  const phishing = MESSAGES.filter(m => m[2] === "Phishing"), legit = MESSAGES.filter(m => m[2] === "Legit");
  if (count(MESSAGES, 0) + count(MESSAGES, 1) !== MESSAGES.length) throw new Error("Missing answers");
  const real = {
    "Warm-up (of 4)": count(warm, 1),
    "Final (of 4)": count(final, 1),
    "Change": count(final, 1) - count(warm, 1),
    "Score (of 28)": count(MESSAGES, 1),
    "Phishing caught (of 15)": count(phishing, 1),
    "Legit recognized (of 13)": count(legit, 1),
    "Wallet left": 10000 - 500 * count(phishing, 0) - 100 * count(legit, 0)
  };
  ["email", "sms", "social", "web"].forEach((app, i) =>
    real[wrong(CATEGORIES[i])] = count(week.concat(final).filter(m => m[0].indexOf(app + "-") === 0), 0));
  for (const name in real) if (data[name] !== real[name]) throw new Error("Scores don't match: " + name);
  if (!(data["Strongest clue (of 28)"] <= real["Score (of 28)"])) throw new Error("Scores don't match: clues");
}

// A name like "=1+1" must not become a formula, here or in Excel after a download. So the signs in front are removed.
function nickname(v) {
  return String(v).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/^[\s=+\-@'＝＋－＠]+/, "").trim().slice(0, 20) || "Player";
}

// One row per game: the first save adds it and later saves replace it
function save(row) {
  const sheet = responses(), last = sheet.getLastRow();
  const ids = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues().map(r => r[0]) : [];
  const at = ids.indexOf(row[0]);
  if (at < 0 && ids.length >= MAX_ROWS) throw new Error("The Sheet is full");
  const target = at < 0 ? last + 1 : at + 2;
  if (at >= 0) {
    const before = sheet.getRange(target, NAMES.indexOf("Days finished") + 1).getValue();
    if (before > row[NAMES.indexOf("Days finished")]) return; // an older save that arrived late
  }
  sheet.getRange(target, 1, 1, row.length).setValues([row]);
}

function responses() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName("Responses");
  // Results saved with other columns are kept in a tab of their own, and a new Responses tab is started
  if (sheet && sheet.getLastRow() && sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].join() !== NAMES.join()) {
    let n = 1;
    while (book.getSheetByName("Responses old " + n)) n++;
    sheet.setName("Responses old " + n);
    sheet = null;
  }
  if (!sheet) sheet = book.insertSheet("Responses");
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, NAMES.length).setValues([NAMES]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/* Run this once. It makes the Responses and Summary tabs. Running it again only rebuilds Summary. */
function setup() {
  responses();
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName("Summary");
  if (!sheet) sheet = book.insertSheet("Summary");
  sheet.clear();
  const col = name => { const a = letter(NAMES.indexOf(name) + 1); return "Responses!" + a + "2:" + a; };
  // Only first attempts that were finished. A second attempt is made after seeing the answers.
  const only = col("Finished") + ',"Yes",' + col("Attempt") + ",1";
  const mean = (name, more) => '=IFERROR(AVERAGEIFS(' + col(name) + "," + only + (more || "") + '),"")';
  const rows = [], bold = [], ONE = "0.0", WHOLE = "0", PERCENT = "0%";
  const formats = []; // [first row, first column, rows, columns, format]
  const WIDTH = 7;
  const add = (...cells) => { rows.push(cells.concat(Array(WIDTH - cells.length).fill(""))); return rows.length; };
  const title = (...cells) => bold.push(add(...cells));
  const inAge = age => "," + col("Age group") + ',"' + age + '"';

  title("Phish on the Spot: summary");
  add("Finished first attempts only");
  add();
  add("Players who started", "=COUNTIFS(" + col("Attempt") + ",1)");
  add("Players who finished (target 30)", "=COUNTIFS(" + only + ")");
  const first = add("Average warm-up (of 4)", mean("Warm-up (of 4)"));
  add("Average final (of 4)", mean("Final (of 4)"));
  add("Average change", mean("Change"));
  const counts = add("Players who improved", "=COUNTIFS(" + only + "," + col("Change") + ',">0")');
  add("Players who stayed the same", "=COUNTIFS(" + only + "," + col("Change") + ",0)");
  add("Players who did worse", "=COUNTIFS(" + only + "," + col("Change") + ',"<0")');
  add("Average score (of 28)", mean("Score (of 28)"));
  add("Average phishing caught (of 15)", mean("Phishing caught (of 15)"));
  add("Average legit recognized (of 13)", mean("Legit recognized (of 13)"));
  const end = add("Average wallet left", mean("Wallet left"));
  formats.push([first, 2, end - first + 1, 1, ONE], [counts, 2, 3, 1, WHOLE]);

  // Which age group fails which category. "who" is a filter for one age group, or empty for everyone.
  const groups = AGES.map(age => [age, inAge(age)]).concat([["Everyone", ""]]);
  const players = who => "=COUNTIFS(" + only + who + ")";
  const failed = (c, who) => "COUNTIFS(" + only + who + "," + col(wrong(c)) + ',">=' + FAILED + '")';
  // The headings of the highest values, or "None" when every value is 0
  const highest = (empty, values, names) => "=IF(" + empty + '=0,"",IF(MAX(' + values + ')=0,"None",TEXTJOIN(", ",TRUE,FILTER(' + names + "," + values + "=MAX(" + values + ")))))";

  add();
  title("Phishing failure index, Monday to Friday");
  add("The share of each age group that failed. Failed means " + FAILED + " or more of the 6 messages were wrong: a scam was trusted or a real message was doubted.");
  const head = add("Age group", "Players", ...CATEGORIES, "Failed most");
  bold.push(head);
  const top = head + 1, last = head + AGES.length, everyone = last + 1;
  groups.forEach(([name, who], i) => {
    const r = top + i, values = "C" + r + ":F" + r;
    add(name, players(who), ...CATEGORIES.map(c => "=IF(B" + r + '=0,"",' + failed(c, who) + "/B" + r + ")"), highest("B" + r, values, "$C$" + head + ":$F$" + head));
  });
  add("Age group that failed most", "", ...["C", "D", "E", "F"].map(a => highest("$B$" + everyone, a + top + ":" + a + last, "$A$" + top + ":$A$" + last)));
  formats.push([top, 3, groups.length, 4, PERCENT]);
  const index = sheet.getRange(top, 3, groups.length, 4);

  add();
  title("How many players failed");
  bold.push(add("Age group", "Players", ...CATEGORIES));
  groups.forEach(([name, who]) => add(name, players(who), ...CATEGORIES.map(c => "=" + failed(c, who))));

  add();
  title("Average share of messages answered wrong");
  bold.push(add("Age group", "Players", ...CATEGORIES));
  formats.push([rows.length + 1, 3, groups.length, 4, PERCENT]);
  groups.forEach(([name, who]) => add(name, players(who), ...CATEGORIES.map(c => "=IFERROR(AVERAGEIFS(" + col(wrong(c)) + "," + only + who + ')/6,"")')));

  add();
  title("Before and after");
  bold.push(add("Age group", "Players", "Warm-up", "Final", "Change", "Score"));
  formats.push([rows.length + 1, 3, groups.length, 4, ONE]);
  groups.forEach(([name, who]) => add(name, players(who), ...["Warm-up (of 4)", "Final (of 4)", "Change", "Score (of 28)"].map(n => mean(n, who))));

  add();
  bold.push(add("Message", "Answer", "Got it right", "ID"));
  formats.push([rows.length + 1, 3, MESSAGES.length, 1, PERCENT]);
  MESSAGES.forEach(m => add(m[1], m[2], mean(m[0]), m[0]));

  // Whole numbers unless "formats" says otherwise, so no format from an earlier Summary stays behind
  sheet.getRange(1, 1, rows.length, WIDTH).setValues(rows).setNumberFormat(WHOLE);
  bold.forEach(r => sheet.getRange(r, 1, 1, WIDTH).setFontWeight("bold"));
  sheet.getRange(1, 1).setFontSize(14);
  formats.forEach(([r, c, h, w, format]) => sheet.getRange(r, c, h, w).setNumberFormat(format));
  // The higher the index, the redder the cell
  const kind = SpreadsheetApp.InterpolationType.NUMBER;
  sheet.setConditionalFormatRules([SpreadsheetApp.newConditionalFormatRule()
    .setGradientMinpointWithValue("#ffffff", kind, "0").setGradientMaxpointWithValue("#e67c73", kind, "1").setRanges([index]).build()]);
  sheet.setColumnWidth(1, 280);
  sheet.setColumnWidths(2, WIDTH - 1, 130);
}

function letter(n) { let s = ""; for (; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; }
