/* Email scenarios. See the header of story.js for what each field means. */
SCENARIOS.push(
  {
    id: "email-04", app: "email", isPhishing: false,
    title: "Order confirmation",
    context: "You ordered a wireless mouse on TindaHub at 9:30 AM today. TindaHub's website is tindahub.ph.",
    evidence: {
      name: "TindaHub Orders",
      address: "orders@tindahub.ph",
      subject: "Order TH-482913 confirmed",
      time: "9:32 AM", daysAgo: 0,
      body: `<p>Hi {name},</p>
<p>Thanks for your order. <span data-m="item">Your wireless mouse (₱649.00)</span> will ship within 2 days.</p>
<p><button class="lnk cta" data-m="link" data-goes="https://www.tindahub.ph/orders/TH-482913">View order</button></p>
<p><span data-m="app">You can also track it in the TindaHub app under My Orders.</span></p>
<p>TindaHub Customer Care</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: true, text: "The address ends in tindahub.ph, the store's real domain." },
      { at: "item", part: "The item and price", good: true, text: "This matches the order you placed two minutes earlier." },
      { at: "link", part: "Where the button goes", good: true, text: "The link stays on tindahub.ph, the same domain as the sender." },
      { at: "app", part: "The mention of the app", good: true, text: "It offers the app as another way to check, so you never need the link." }
    ],
    best: "from",
    explanation: "You expected this email, the domain is correct, and it asks for no password, card number or code.",
    loss: "You cancelled your own order and paid a fee.",
    tip: "Expecting a message is a good start, but still check the domain. Scammers send fake order emails too."
  },
  {
    id: "email-06", app: "email", isPhishing: true, threat: "Fake invoice",
    title: "Unexpected invoice attachment",
    context: "You have never bought anything from a company called Northgate Supplies.",
    evidence: {
      name: "Northgate Supplies Billing",
      address: "billing@northgate-supplies.com",
      subject: "Overdue invoice 88413",
      time: "8:40 AM", daysAgo: 0,
      body: `<p>Good day,</p>
<p>Our records show that <span data-m="debt">invoice 88413 for ₱18,750.00 is now overdue.</span> Please open the attached copy and settle it today to avoid a late charge.</p>
<p><span data-m="signin">You may be asked to sign in with your email password to view the document.</span></p>
<p>Accounts Department<br>Northgate Supplies</p>
<p><button class="file" data-m="file" data-file="Invoice_88413.pdf.html">Invoice_88413.pdf…</button></p>`
    },
    notes: [
      { at: "debt", part: "The unpaid invoice", good: false, text: "You never bought anything from this company. The large amount is there to alarm you into opening the file." },
      { at: "signin", part: "The sign-in request", good: false, text: "An invoice never needs your email password. This is how the attacker steals it." },
      { at: "file", part: "The attached file", good: false, text: "The full name ends in .pdf.html. It is a web page dressed up as a PDF, and it can show a fake login form." },
      { at: "from", part: "The sender's address", good: null, text: "The address looks ordinary and proves nothing. Anyone can register a normal-looking domain." }
    ],
    best: "file",
    explanation: "The sender's domain looks ordinary here, so the clues are elsewhere: a bill you don't owe, a disguised file and a request for your password.",
    loss: "The fake form took your email password, and the scammer used it to open your wallet.",
    tip: "Don't open attachments you didn't expect. If a bill might be real, contact the company using details you find yourself."
  },
  {
    id: "email-03", app: "email", isPhishing: true, threat: "Impersonation",
    title: "Professor shares a form",
    context: "Dr. Maria Reyes is your professor. Her emails always come from @pacificstate.edu.ph. Your school shares forms through spotdocs.com.",
    evidence: {
      name: "Dr. Maria Reyes",
      address: "maria.reyes.faculty@mabilismail.com",
      subject: "Grade adjustment form, please fill out today",
      time: "7:58 AM", daysAgo: 0,
      body: `<p>Hello {name},</p>
<p>Please complete this shared form so I can finalize your section's grade adjustments <span data-m="deadline">before the deadline tonight.</span></p>
<p><button class="lnk" data-m="link" data-goes="https://spotdocs.shared-files.net/forms/adjust">Grade adjustment form (SpotDocs)</button></p>
<p><span data-m="signin">Sign in with your school account to open it.</span></p>
<p>Dr. Maria Reyes</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: false, text: "The name is right, but anyone can type any name. The address is a personal mailbox, not @pacificstate.edu.ph." },
      { at: "deadline", part: "The deadline", good: false, text: "Grades plus a deadline tonight leaves you little time to check with her." },
      { at: "link", part: "Where the link goes", good: false, text: "Read the end of the domain: this is shared-files.net. The word spotdocs in front is only decoration." },
      { at: "signin", part: "The sign-in request", good: false, text: "Signing in here would hand your school password to the attacker." }
    ],
    best: "from",
    explanation: "This is spear phishing: an email aimed at you that borrows the name of someone you trust.",
    loss: "The scammer used your school account to borrow money, and you had to pay it back.",
    tip: "Ask your professor in class or write to the address you already have. Don't reply to the suspicious email."
  },
  {
    id: "email-05", app: "email", isPhishing: false,
    title: "Password reset you requested",
    context: "You clicked \"Forgot password\" on the TindaHub login page at 7:29 AM today. TindaHub's website is tindahub.ph.",
    evidence: {
      name: "TindaHub Accounts",
      address: "no-reply@accounts.tindahub.ph",
      subject: "Reset your TindaHub password",
      time: "7:30 AM", daysAgo: 0,
      body: `<p>Hi {name},</p>
<p><span data-m="request">We received a request to reset your password.</span> This link expires in 30 minutes.</p>
<p><button class="lnk cta" data-m="link" data-goes="https://accounts.tindahub.ph/reset?token=9fa2c1e7">Reset password</button></p>
<p><span data-m="ignore">If you didn't request this, you can safely ignore this email.</span></p>
<p>TindaHub Accounts</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: true, text: "accounts.tindahub.ph is a section of tindahub.ph. What matters is the end of the domain." },
      { at: "request", part: "The reset request", good: true, text: "You asked for this one minute before it arrived." },
      { at: "link", part: "Where the button goes", good: true, text: "The link goes to the same real domain as the sender." },
      { at: "ignore", part: "The advice to ignore it", good: true, text: "No threat. Doing nothing is a safe option." }
    ],
    best: "request",
    explanation: "Password resets are a common disguise for phishing, but you started this one and the domain is genuine.",
    loss: "You ignored your own reset link, stayed locked out, and missed a sale.",
    tip: "Only use a reset link you asked for yourself. If one arrives out of nowhere, ignore it."
  },
  {
    id: "email-10", app: "email", isPhishing: false,
    title: "Security alert after your own login",
    context: "You signed in to Connectly on a library computer in Manila at 10:15 AM yesterday. Connectly's website is connectly.com.",
    evidence: {
      name: "Connectly Security",
      address: "security@connectly.com",
      subject: "New sign-in to your Connectly account",
      time: "10:16 AM", daysAgo: 1,
      body: `<p>Hi {name},</p>
<p>Your account was just signed in to from a new device.</p>
<table data-m="details"><tr><td>Device</td><td>Windows computer</td></tr><tr><td>Location</td><td>Manila, Philippines</td></tr><tr><td>Time</td><td>10:15 AM</td></tr></table>
<p><span data-m="noaction">If this was you, there is nothing else to do.</span></p>
<p>If not, <button class="lnk" data-m="link" data-goes="https://www.connectly.com/settings/security">review your account activity</button>.</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: true, text: "The address ends in connectly.com, the real domain." },
      { at: "details", part: "The sign-in details", good: true, text: "The device, place and time match your library sign-in." },
      { at: "noaction", part: "What it asks you to do", good: true, text: "It informs you without pressuring you to act." },
      { at: "link", part: "Where the link goes", good: true, text: "The link goes to the settings page on the real domain." }
    ],
    best: "details",
    explanation: "It looks a lot like the scam alerts, but every detail matches what you did and the domain is genuine.",
    loss: "You went all the way back to the library to check, and paid the fare.",
    tip: "If an alert describes a sign-in you don't recognize, open the app yourself and change your password there."
  },
  {
    id: "email-08", app: "email", isPhishing: false,
    title: "Bank transfer receipt",
    context: "You sent ₱1,500 to Marco Santos from your LakbayBank app at 8:20 AM today. LakbayBank's website is lakbaybank.com.ph.",
    evidence: {
      name: "LakbayBank",
      address: "notifications@lakbaybank.com.ph",
      subject: "Funds transfer confirmation",
      time: "8:21 AM", daysAgo: 0,
      body: `<p>Dear {name},</p>
<p>You have successfully submitted a funds transfer.</p>
<table data-m="details"><tr><td>Amount</td><td>₱1,500.00</td></tr><tr><td>Sent to</td><td>Marco S.</td></tr><tr><td>From account</td><td>ending in 4471</td></tr><tr><td>Reference</td><td>LB-20931174</td></tr></table>
<p><span data-m="help">If you did not make this transfer, call the number on the back of your card.</span></p>
<p><span data-m="promise">LakbayBank will never ask for your password or one-time code by email.</span></p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: true, text: "The address ends in lakbaybank.com.ph, the bank's real domain." },
      { at: "details", part: "The transfer details", good: true, text: "The amount, recipient and time match the transfer you just made." },
      { at: "help", part: "The phone advice", good: true, text: "No link to click. It sends you to a phone number you already have on your card." },
      { at: "promise", part: "The promise at the end", good: null, text: "True, but a scammer can type this sentence too. It proves nothing by itself." }
    ],
    best: "details",
    explanation: "It confirms something you did moments earlier, comes from the bank's own domain and asks you for nothing.",
    loss: "You blocked your card for nothing and paid for a new one.",
    tip: "If a receipt shows a transfer you did not make, call the number on your card right away. Don't reply to the email."
  },
  {
    id: "email-01", app: "email", isPhishing: true, threat: "Account scare",
    title: "Account suspension warning",
    context: "You have a KabayanPay e-wallet. KabayanPay's website is kabayanpay.com.",
    evidence: {
      name: "KabayanPay Support",
      address: "support@kabayanpay-verify.com",
      subject: "URGENT: Your account will be suspended in 24 hours",
      time: "9:05 AM", daysAgo: 0,
      body: `<p><span data-m="greet">Dear Customer,</span></p>
<p>We detected unusual activity on your account. Verify your identity <span data-m="threat">within 24 hours or your wallet will be permanently suspended.</span></p>
<p><button class="lnk cta" data-m="link" data-goes="http://kabayanpay-verify.com/login">Verify now</button></p>
<p>KabayanPay Support Team</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: false, text: "The domain is kabayanpay-verify.com. The real one is kabayanpay.com. Adding a word makes it a different website." },
      { at: "greet", part: "The greeting", good: false, text: "Your e-wallet knows your name. A generic greeting suggests a mass mailing." },
      { at: "threat", part: "The 24-hour limit", good: false, text: "A threat with a short deadline pushes you to act before you think." },
      { at: "link", part: "Where the button goes", good: false, text: "The button opens the same fake domain, where a copied login page would collect your password." }
    ],
    best: "from",
    explanation: "The sender and the link both use a lookalike domain, and the message relies on fear and a deadline.",
    loss: "You logged in on the fake page, and the scammer sent your money out.",
    tip: "Don't use the button. Open the KabayanPay app yourself. If there is a real problem, you will see it there."
  },
  {
    id: "email-09", app: "email", isPhishing: false,
    title: "Terms of service update",
    context: "You use Guhit, an online drawing app. Guhit's website is guhit.app.",
    evidence: {
      name: "Guhit",
      address: "hello@guhit.app",
      subject: "We're updating our Terms of Service",
      time: "4:12 PM", daysAgo: 1,
      body: `<p><span data-m="greet">Hi {name},</span></p>
<p>We're making our Terms of Service easier to read. The new version also explains how shared drawings are stored.</p>
<p><button class="lnk" data-m="link" data-goes="https://www.guhit.app/legal/terms">Read the updated terms</button></p>
<p><span data-m="noaction">You don't need to do anything. The changes take effect next month.</span></p>
<p>The Guhit team</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: true, text: "The address ends in guhit.app, the real domain of an app you use." },
      { at: "link", part: "Where the link goes", good: true, text: "The link opens a public page on the same domain. No sign-in is needed to read it." },
      { at: "noaction", part: "What it asks you to do", good: true, text: "It asks for nothing and sets no urgent deadline." },
      { at: "greet", part: "The greeting", good: null, text: "It uses your name, but scammers can find names too. It proves nothing by itself." }
    ],
    best: "from",
    explanation: "You weren't expecting it, but unexpected doesn't mean malicious. The domain is right and there is nothing to lose or hand over.",
    tip: "When a notice surprises you, ask what it wants from you. Here the answer is nothing."
  },
  {
    id: "email-02", app: "email", isPhishing: true, threat: "Account scare",
    title: "New device login alert",
    context: "You have a LakbayBank online account. LakbayBank's website is lakbaybank.com.ph.",
    evidence: {
      name: "LakbayBank Alerts",
      address: "alerts@lakbaybank-secure.com",
      subject: "New device login: confirm it was you",
      time: "1:47 PM", daysAgo: 1,
      body: `<p><span data-m="greet">Hi {name},</span></p>
<p>We noticed a login to your account from a new device in Cebu.</p>
<p>If this wasn't you, <span data-m="confirm">confirm your account details now to protect your funds.</span></p>
<p><button class="lnk cta" data-m="link" data-goes="https://lakbaybank-secure.com/confirm">Confirm details</button></p>
<p>LakbayBank Security</p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: false, text: "The domain is lakbaybank-secure.com, not lakbaybank.com.ph. The word secure proves nothing." },
      { at: "confirm", part: "What it asks you to do", good: false, text: "A real alert tells you what happened. It doesn't ask you to hand over your details." },
      { at: "link", part: "Where the button goes", good: false, text: "https only means the connection is private. It doesn't mean the website is honest." },
      { at: "greet", part: "The greeting", good: null, text: "It uses your name, but scammers can find names too. It proves nothing by itself." }
    ],
    best: "from",
    explanation: "It uses your name and a secure-looking link, which makes it convincing, but the domain does not belong to the bank.",
    tip: "Check for alerts in the bank's own app, or call the number on the back of your card."
  },
  {
    id: "email-07", app: "email", isPhishing: true, threat: "Fake refund",
    title: "Refund you never asked for",
    context: "Your electricity comes from Liwanag Electric. Its website is liwanagelectric.ph. You have not asked for a refund.",
    evidence: {
      name: "Liwanag Electric Refunds",
      address: "refunds@liwanag-rebate.top",
      subject: "You have an unclaimed refund of ₱3,284.50",
      time: "6:20 PM", daysAgo: 2,
      body: `<p>Dear Valued Customer,</p>
<p><span data-m="refund">You were overcharged on your last bill and are entitled to a refund of ₱3,284.50.</span></p>
<p>To receive it, <span data-m="card">enter your card number, expiry date and CVV.</span> Unclaimed refunds are cancelled at midnight.</p>
<p><button class="lnk cta" data-m="link" data-goes="http://liwanag-rebate.top/claim">Claim refund</button></p>`
    },
    notes: [
      { at: "from", part: "The sender's address", good: false, text: "The domain is liwanag-rebate.top. The real company uses liwanagelectric.ph." },
      { at: "refund", part: "The refund amount", good: false, text: "Surprise money is bait. You never asked for this refund." },
      { at: "card", part: "The details it asks for", good: false, text: "Nobody needs your CVV to send you money. That code is for taking payments." },
      { at: "link", part: "Where the button goes", good: false, text: "The button leads to the same unrelated .top domain." }
    ],
    best: "card",
    explanation: "It swaps fear for good news, but the goal is the same: get you to type your card details into a fake page.",
    tip: "Check refunds on your bill or by calling the company. Never enter card details to receive money."
  }
);
