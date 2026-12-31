/* Phish on the Spot: receives results from the game and writes them to this Google Sheet.
   Paste this into Extensions > Apps Script, run "setup" once, then deploy it as a web app.
   Every step is in docs/google-sheet.md. */

// [id, title, answer] of the 28 scored messages. Keep it the same as the game's scenarios.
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

// The questions on the start page. Keep the choices the same as in index.html.
const ABOUT = {
  "Year level": ["1st year", "2nd year", "3rd year", "4th year or higher", "Not in college"],
  "Field of study": ["IT or computing", "Engineering", "Business", "Health", "Arts or education", "Other"]
};

// [column, highest value allowed]. Text columns have no highest value.
const COLUMNS = [
  ["ID"], ["Nickname"], ["Year level"], ["Field of study"], ["Attempt", 1000], ["Test order"], ["Started", 1e14], ["Last saved"],
  ["Days finished", 6], ["Finished"],
  ["Warm-up (of 4)", 4], ["Final (of 4)", 4], ["Change", 4], ["Score (of 28)", 28],
  ["Phishing caught (of 15)", 15], ["Legit recognized (of 13)", 13], ["Strongest clue (of 28)", 28],
  ["Wallet left", 10000], ["Reading seconds", 1e6], ["Looked closer", 28]
].concat(MESSAGES.map(m => [m[0], 1]));
const NAMES = COLUMNS.map(c => c[0]);
const MAX_ROWS = 2000; // stops anyone from filling the Sheet

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); // two players can finish at the same moment
    const text = e.postData.contents;
    if (text.length > 5000) throw new Error("Too long");
    save(clean(JSON.parse(text)));
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app address in a browser shows this
function doGet() { return reply({ ok: true, message: "Phish on the Spot is ready to save results." }); }

const reply = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);

/* Anyone can send anything to a web app, so only values the game could have sent are kept */
function clean(data) {
  if (!/^[\w-]{8,60}$/.test(data["ID"])) throw new Error("No ID");
  Object.keys(ABOUT).forEach(q => { if (ABOUT[q].indexOf(data[q]) < 0) throw new Error("Unknown choice: " + q); });
  if (["AB", "BA"].indexOf(data["Test order"]) < 0) throw new Error("Unknown test order");
  if (["Yes", "No"].indexOf(data["Finished"]) < 0) throw new Error("Unknown finished value");
  const row = COLUMNS.map(([name, max]) => {
    const v = data[name];
    if (v === undefined || v === null) return "";
    if (max === undefined) return safeText(v);
    const low = name === "Change" ? -4 : 0;
    if (typeof v !== "number" || !isFinite(v) || v < low || v > max) throw new Error("Bad value: " + name);
    return v;
  });
  if (row[NAMES.indexOf("Started")]) row[NAMES.indexOf("Started")] = new Date(data["Started"]);
  row[NAMES.indexOf("Last saved")] = new Date();
  return row;
}

// A name like "=1+1" must stay a name and not become a formula
function safeText(v) {
  const s = String(v).replace(/[\u0000-\u001f]/g, " ").slice(0, 60);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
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
  const rows = [
    ["Phish on the Spot: summary", "", "", "", "", ""],
    ["Finished first attempts only", "", "", "", "", ""],
    ["", "", "", "", "", ""],
    ["Players who started", "=COUNTIFS(" + col("Attempt") + ",1)", "", "", "", ""],
    ["Players who finished (target 30)", "=COUNTIFS(" + only + ")", "", "", "", ""],
    ["Average warm-up (of 4)", mean("Warm-up (of 4)"), "", "", "", ""],
    ["Average final (of 4)", mean("Final (of 4)"), "", "", "", ""],
    ["Average change", mean("Change"), "", "", "", ""],
    ["Players who improved", "=COUNTIFS(" + only + "," + col("Change") + ',">0")', "", "", "", ""],
    ["Players who stayed the same", "=COUNTIFS(" + only + "," + col("Change") + ",0)", "", "", "", ""],
    ["Players who did worse", "=COUNTIFS(" + only + "," + col("Change") + ',"<0")', "", "", "", ""],
    ["Average score (of 28)", mean("Score (of 28)"), "", "", "", ""],
    ["Average phishing caught (of 15)", mean("Phishing caught (of 15)"), "", "", "", ""],
    ["Average legit recognized (of 13)", mean("Legit recognized (of 13)"), "", "", "", ""],
    ["Average wallet left", mean("Wallet left"), "", "", "", ""]
  ];
  const heads = [], tenths = [];
  Object.keys(ABOUT).forEach(question => {
    rows.push(["", "", "", "", "", ""], [question, "Players", "Warm-up", "Final", "Change", "Score"]);
    heads.push(rows.length);
    ABOUT[question].forEach(choice => {
      const group = "," + col(question) + ',"' + choice + '"';
      rows.push([choice, "=COUNTIFS(" + only + group + ")"].concat(["Warm-up (of 4)", "Final (of 4)", "Change", "Score (of 28)"].map(n => mean(n, group))));
    });
    tenths.push([heads[heads.length - 1] + 1, ABOUT[question].length]);
  });
  rows.push(["", "", "", "", "", ""], ["Message", "Answer", "Got it right", "ID", "", ""]);
  const messageHead = rows.length;
  MESSAGES.forEach(m => rows.push([m[1], m[2], mean(m[0]), m[0], "", ""]));
  sheet.getRange(1, 1, rows.length, 6).setValues(rows);
  sheet.getRange(1, 1).setFontWeight("bold").setFontSize(14);
  heads.concat(messageHead).forEach(r => sheet.getRange(r, 1, 1, 6).setFontWeight("bold"));
  sheet.getRange(6, 2, 10, 1).setNumberFormat("0.0");
  sheet.getRange(9, 2, 3, 1).setNumberFormat("0");
  tenths.forEach(([row, size]) => sheet.getRange(row, 3, size, 4).setNumberFormat("0.0"));
  sheet.getRange(messageHead + 1, 3, MESSAGES.length, 1).setNumberFormat("0%");
  sheet.setColumnWidth(1, 280);
}

function letter(n) { let s = ""; for (; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; }
