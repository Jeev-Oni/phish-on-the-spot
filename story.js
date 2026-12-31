/*
  The week the player goes through, and where each message appears.

  SCENARIOS (one file per app in scenarios/) use these fields:
    id, app        "email", "sms", "social" or "web"
    isPhishing     the correct answer
    threat         phishing only: the kind of scam, shown on the results page
    context        What the player already knows. Include the company's real web address
                   when the message can't be judged fairly without it.
    evidence       What the app draws. Each app reads its own fields.
                   {name} is replaced with the player's name.
                   Links:  <button class="lnk" data-goes="https://...">Text</button>
                   Files:  <button class="file" data-file="full-name.pdf">Text</button>
                   They never open anything. They only reveal their address.
    notes          Exactly four. Each points at the part marked data-m="<at>".
                     part  neutral name shown as a clue choice. It must not hint at the answer.
                     good  true = good sign, false = warning, null = proves nothing
                     text  shown beside the box in the explanation
    best           the "at" of the strongest clue
    explanation    Why the answer is what it is.
    loss           What the wrong answer cost the player. Shown after "You lost ₱500."
                   Bonus messages don't touch the wallet, so they have none.
    tip            What to do when this happens in real life.

  Use made-up companies only. Real names and logos can get the site flagged as phishing.
*/
const SCENARIOS = [];
const APPS = {};

// The player's wallet. A scam that gets through costs more than a real message that was doubted.
// All 28 messages wrong costs 8,800, so the wallet never runs out.
const WALLET = { start: 10000, scam: 500, doubt: 100 };

// Two tests of the same difficulty. Half the players get A first, the other half B first.
const TESTS = {
  A: ["email-05", "sms-02", "social-04", "web-02"],
  B: ["email-10", "social-01", "web-03", "sms-05"]
};

const ROUNDS = [
  { id: "warmup", day: "Sunday", title: "Warm-up", short: "Warm-up", test: 0, button: "Start the warm-up",
    story: "The week hasn't started yet, but four messages have. Decide which ones to trust. You'll see the answers at the end of the week." },
  { id: "email", day: "Monday", title: "Email", short: "Email", app: "email", button: "Open SpotMail",
    ids: ["email-04", "email-01", "email-06", "email-08", "email-03"],
    story: "This morning you ordered a mouse on TindaHub. Five new emails arrived before class." },
  { id: "sms", day: "Tuesday", title: "Text messages", short: "Texts", app: "sms", button: "Check your phone",
    ids: ["sms-04", "sms-03", "sms-01", "sms-06", "sms-07"],
    story: "You're on the jeepney to school, and your phone keeps buzzing." },
  { id: "social", day: "Wednesday", title: "Social media", short: "Social", app: "social", button: "Open Connectly",
    ids: ["social-02", "social-03", "social-05", "social-06", "social-07"],
    story: "You have a free period. Five new chats are waiting on Connectly." },
  { id: "web", day: "Thursday", title: "Websites", short: "Web", app: "web", button: "Open your browser",
    ids: ["web-01", "web-04", "web-06", "web-05", "web-07"],
    story: "It's enrollment day. You're on your laptop with five tabs open." },
  { id: "final", day: "Friday", title: "Final challenge", short: "Final", test: 1, button: "Start the final challenge",
    story: "Four new messages. Use what you learned this week. When you finish, you'll see every answer and what your mistakes cost." },
  { id: "bonus", day: "Weekend", title: "Bonus emails", app: "email", bonus: true, button: "Open SpotMail",
    ids: ["email-09", "email-02", "email-07"],
    story: "Three more emails for extra practice. They don't change your score." }
];

// Used by the How to play guide. It is never scored.
const PRACTICE = {
  id: "practice", app: "email", isPhishing: false,
  title: "Practice email",
  context: "You and your cousin Bea are planning lunch this Saturday. Bea's address is bea@mabilismail.com.",
  evidence: {
    name: "Bea", address: "bea@mabilismail.com", subject: "Saturday lunch", time: "8:15 AM", daysAgo: 0,
    body: `<p><span data-m="greet">Hi {name},</span></p>
<p><span data-m="plan">Are we still on for lunch this Saturday?</span> Here's the menu so you can choose early.</p>
<p><button class="lnk" data-m="link" data-goes="https://www.kusinanibea.ph/menu">See the menu</button></p>
<p>Bea</p>`
  },
  notes: [
    { at: "from", part: "The sender's address", good: true, text: "This is the address Bea always uses." },
    { at: "greet", part: "The greeting", good: null, text: "Anyone could write this. It proves nothing by itself." },
    { at: "plan", part: "The lunch plan", good: true, text: "You were already planning this with her." },
    { at: "link", part: "Where the link goes", good: true, text: "It goes to a menu, as she said." }
  ],
  best: "from",
  explanation: "You expected it, it came from Bea's own address, and it asks for nothing private.",
  tip: "If a message from someone you know feels odd, ask them another way."
};
