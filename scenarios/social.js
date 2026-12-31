/* Connectly scenarios. See the header of story.js for what each field means.
   evidence.facts: [icon, text, at]   rows of the profile; "at" only when a note points at the row
   evidence.chat:  { day, at } is a date line, { me } is the player's own message, { them } is theirs */
SCENARIOS.push(
  {
    id: "social-02", app: "social", isPhishing: true, threat: "Hacked friend",
    title: "Friend sends a video",
    context: "Migs is a friend from high school. You haven't talked in months. Connectly's website is connectly.com.",
    evidence: {
      name: "Migs Santos", short: "Migs", kind: "Friend", time: "11:20 AM",
      facts: [
        ["date", "Joined Connectly in 2016"],
        ["people", "Friends with you since 2018, 64 mutual friends", "account"],
        ["place", "Lives in Quezon City"]
      ],
      chat: [
        { day: "7 months ago", at: "gap" },
        { me: "<p>Happy birthday, Migs!</p>" },
        { them: "<p>Thank you! See you at the reunion.</p>" },
        { day: "Today, 11:20 AM" },
        { them: `<p data-m="words">omg is this you in this video??? 😳</p>
<p>you need to see this</p>
<p><button class="lnk" data-m="link" data-goes="https://connectly-video.watch/v/8821">connectly-video.watch/v/8821</button></p>` }
      ]
    },
    notes: [
      { at: "account", part: "The friendship on the profile", good: null, text: "This is Migs's real account. That proves nothing if someone else is using it." },
      { at: "gap", part: "Your last chat", good: false, text: "Seven months of silence, then a sudden link. Hacked accounts send the same message to every friend." },
      { at: "words", part: "The question about a video", good: false, text: "It is shocking but says nothing about the video. It wants you to click before you think." },
      { at: "link", part: "Where the link goes", good: false, text: "This is connectly-video.watch, not connectly.com. The familiar word in front is only decoration." }
    ],
    best: "link",
    explanation: "The account is real, but the message doesn't sound like Migs and the link leaves Connectly. Someone has probably taken over the account.",
    loss: "The page asked for your card before it would play the video, then charged it.",
    tip: "Call or text your friend to ask if they sent it. Don't ask in the same chat, because the scammer may be the one who answers."
  },
  {
    id: "social-03", app: "social", isPhishing: true, threat: "Job scam",
    title: "Remote job offer",
    context: "Last week you set your Connectly profile to \"open to work\". You never applied to a company called Northwind Digital.",
    evidence: {
      name: "Hiring Manager, Northwind Digital", short: "Northwind", kind: "Not in your friends", time: "10:48 AM",
      facts: [
        ["date", "Joined Connectly 1 week ago, 12 friends", "account"],
        ["people", "No mutual friends"],
        ["work", "No company page linked"]
      ],
      chat: [
        { day: "Your first chat with this account. Today, 10:48 AM" },
        { them: `<p data-m="offer">We reviewed your profile and would like to offer you a remote data entry job at ₱60,000/month, no experience needed.</p>
<p data-m="move">Please message us on another chat app to get started.</p>
<p data-m="fee">A refundable ₱1,500 training kit fee is required.</p>` }
      ]
    },
    notes: [
      { at: "account", part: "The account's age and friends", good: false, text: "The account is one week old, and no company page is linked. Nothing here shows that the company exists." },
      { at: "offer", part: "The job and the pay", good: false, text: "High pay, no experience and no interview, for a job you never applied to." },
      { at: "move", part: "Where to continue the chat", good: false, text: "Moving to another app takes you away from Connectly, where the account can be reported and removed." },
      { at: "fee", part: "The training kit fee", good: false, text: "A real employer pays you. The word \"refundable\" is there to make paying feel safe." }
    ],
    best: "fee",
    explanation: "Scammers look for people who are open to work. They offer an easy job, then ask for money before it starts.",
    loss: "You put down ₱500 for the training kit, and the job never existed.",
    tip: "Never pay to get a job. Look up the company yourself and ask them if the job is real."
  },
  {
    id: "social-05", app: "social", isPhishing: false,
    title: "Classmate shares an article",
    context: "You and your classmate Ana are writing a cybersecurity paper together. Balita Today is a news site at balitatoday.ph.",
    evidence: {
      name: "Ana Cruz", short: "Ana", kind: "Friend", time: "10:31 AM",
      facts: [
        ["date", "Joined Connectly in 2019"],
        ["people", "Friends with you since 2024, 38 mutual friends", "account"],
        ["school", "Studies at Pacific State University"]
      ],
      chat: [
        { day: "Today, 9:58 AM" },
        { them: "<p>I finished the part about fake emails. What's next?</p>" },
        { me: `<p data-m="ask">Smishing, the scam texts. Can you find an article?</p>` },
        { day: "Today, 10:31 AM" },
        { them: `<p data-m="words">this might help with our paper, they explain how smishing works</p>
<p><button class="lnk card" data-m="link" data-goes="https://balitatoday.ph/tech/how-smishing-scams-work"><b>How smishing scams trick Filipinos</b><span>Balita Today</span></button></p>` }
      ]
    },
    notes: [
      { at: "account", part: "The friendship on the profile", good: null, text: "It is Ana's account, but a friend's account can be hacked. This proves nothing by itself." },
      { at: "ask", part: "Your earlier message", good: true, text: "You asked for an article, and she sent one. The link didn't come out of nowhere." },
      { at: "words", part: "What Ana says about the link", good: true, text: "She says what it is and why she sent it. It also sounds like the rest of your chat." },
      { at: "link", part: "Where the link goes", good: true, text: "It goes to balitatoday.ph, the real news site, and the address matches the title." }
    ],
    best: "link",
    explanation: "You asked for an article, and the link goes to the real news site. Reading it needs no password or payment.",
    loss: "You skipped a free article and paid for another one.",
    tip: "Links from friends are often fine. Check that the message fits your chat and that the address is the real site."
  },
  {
    id: "social-06", app: "social", isPhishing: true, threat: "Account scare",
    title: "Account removal notice",
    context: "You have a Connectly account. Connectly's website is connectly.com, and it shows account notices in your settings.",
    evidence: {
      name: "Connectly Help Center", short: "Help Center", kind: "Page", page: true, time: "10:12 AM",
      facts: [
        ["date", "Page created 5 days ago, 8 followers", "account"],
        ["minus", "Not verified"],
        ["globe", "No website listed"]
      ],
      chat: [
        { day: "Your first chat with this page. Today, 10:12 AM" },
        { them: `<p data-m="threat">Your account was reported for copyright and will be deleted in 24 hours.</p>
<p>If this is a mistake, log in to appeal:</p>
<p><button class="lnk" data-m="link" data-goes="https://connectly-appeal.help/login">connectly-appeal.help/login</button></p>` }
      ]
    },
    notes: [
      { at: "name", part: "The page's name", good: null, text: "Anyone can name a page \"Help Center\". The name proves nothing by itself." },
      { at: "account", part: "The page's age and followers", good: false, text: "Connectly's own page would not be five days old with 8 followers." },
      { at: "threat", part: "The warning", good: false, text: "Losing your account in 24 hours is a scare. A real notice would also be in your settings." },
      { at: "link", part: "Where the link goes", good: false, text: "The domain is connectly‑appeal.help, not connectly.com. The login page there would steal your password." }
    ],
    best: "link",
    explanation: "The page pretends to be Connectly. It scares you so you'll type your password on someone else's website.",
    loss: "The fake page took your password, and the scammer used your saved card.",
    tip: "Open the app's settings yourself and look for the notice. If it isn't there, report the page."
  },
  {
    id: "social-07", app: "social", isPhishing: false,
    title: "Block treasurer collects money",
    context: "Liza is your block's treasurer. On Monday, your class agreed that everyone will give her ₱150 for project materials.",
    evidence: {
      name: "Liza Ramos", short: "Liza", kind: "Friend", time: "9:40 AM",
      facts: [
        ["date", "Joined Connectly in 2020"],
        ["people", "Friends with you since 2024, 41 mutual friends", "account"],
        ["school", "Studies at Pacific State University"]
      ],
      chat: [
        { day: "Today, 9:40 AM" },
        { them: `<p>hi! <span data-m="amount">reminder about the ₱150 for our project materials</span></p>
<p data-m="pay">you can hand it to me in class tomorrow</p>
<p data-m="rush">no rush if you don't have it yet :)</p>` }
      ]
    },
    notes: [
      { at: "account", part: "The friendship on the profile", good: null, text: "It is Liza's account, but a friend's account can be hacked. This proves nothing by itself." },
      { at: "amount", part: "The amount and the reason", good: true, text: "It matches what your class agreed on Monday." },
      { at: "pay", part: "How to pay", good: true, text: "You'll hand it to Liza in person. A scammer would want it sent to an account." },
      { at: "rush", part: "The last line", good: true, text: "She gives you time. A scammer would rush you." }
    ],
    best: "pay",
    explanation: "You already knew about the ₱150, and you'll give it to Liza face to face. There is no link and no account to send money to.",
    loss: "You didn't pay on time, and buying the materials later cost more.",
    tip: "If a friend asks you to send money online instead, call them first to make sure it's really them."
  },
  {
    id: "social-01", app: "social", isPhishing: true, threat: "Small-fee scam",
    title: "Giveaway winner",
    context: "You don't follow this page. You haven't joined any giveaway on Connectly.",
    evidence: {
      name: "Free Phone Giveaway PH", short: "Giveaway", kind: "Page", page: true, time: "2:20 PM",
      facts: [
        ["date", "Page created 2 days ago, 31 followers", "account"],
        ["minus", "Not verified"],
        ["globe", "No website listed"]
      ],
      chat: [
        { day: "Your first chat with this page. Today, 2:20 PM" },
        { them: `<p data-m="prize">CONGRATULATIONS! You were randomly selected to win a brand new phone!</p>
<p data-m="pay">Pay only ₱99 shipping and enter your card details to claim within 1 hour.</p>
<p><button class="lnk cta" data-m="link" data-goes="http://free-phone-ph.win/claim">Claim your prize</button></p>` }
      ]
    },
    notes: [
      { at: "account", part: "The page's age and followers", good: false, text: "The page is two days old with 31 followers. Scam pages are often new because old ones get removed." },
      { at: "prize", part: "The prize", good: false, text: "You never joined a giveaway, so you can't have won one." },
      { at: "pay", part: "The shipping payment", good: false, text: "₱99 feels too small to worry about. The scammer wants your card details, and one hour leaves you no time to think." },
      { at: "link", part: "Where the button goes", good: false, text: "It goes to free-phone-ph.win. The page lists no website or company you could check it against." }
    ],
    best: "pay",
    explanation: "A free prize should not need your card. The small fee is an excuse to get the card details and charge more later.",
    loss: "The page charged your card, and no prize came.",
    tip: "Don't pay to receive a prize. If you already entered your card, call your bank right away and ask them to block it."
  },
  {
    id: "social-04", app: "social", isPhishing: false,
    title: "University enrollment announcement",
    context: "You study at Pacific State University and follow its page. The school's website is pacificstate.edu.ph.",
    evidence: {
      name: "Pacific State University", short: "Pacific State", kind: "Page you follow", page: true, time: "8:00 AM",
      facts: [
        ["check", "Verified page, created in 2013, 15,200 followers", "account"],
        ["globe", "Website: pacificstate.edu.ph"],
        ["place", "Located in Manila"]
      ],
      chat: [
        { day: "3 weeks ago" },
        { them: "<p>The library is open until 9 PM during finals week.</p>" },
        { day: "Today, 8:00 AM" },
        { them: `<p data-m="words">Enrollment for 2nd semester opens Jan 5. See the full schedule and requirements on our website.</p>
<p><button class="lnk" data-m="link" data-goes="https://pacificstate.edu.ph/enrollment">pacificstate.edu.ph/enrollment</button></p>` }
      ]
    },
    notes: [
      { at: "name", part: "The page's name", good: null, text: "Anyone can name a page after a school. The name proves nothing by itself." },
      { at: "account", part: "The page's badge and history", good: true, text: "Connectly has verified this page, and it has been active since 2013. That is hard to fake." },
      { at: "words", part: "What the message asks for", good: true, text: "It gives a date and tells you where to read more. It asks for no password or payment." },
      { at: "link", part: "Where the link goes", good: true, text: "It goes to pacificstate.edu.ph, the school's real website." }
    ],
    best: "link",
    explanation: "This is the school's verified page, and the link goes to the school's own website. It only gives you information.",
    loss: "You ignored the dates, enrolled late, and paid a fee.",
    tip: "You can also type the school's address yourself. If the same announcement is there, it's real."
  }
);
