/* Website scenarios. See the header of story.js for what each field means.
   evidence: tab = the page's title, site = which design to draw, address = the address bar, body = the page.
   <div class="fld">Label</div> draws an empty form box. Nothing can be typed in it. */
SCENARIOS.push(
  {
    id: "web-01", app: "web", isPhishing: true, threat: "Fake prize",
    title: "Prize for the millionth visitor",
    context: "You were browsing a free movie site when this pop-up took over the tab.",
    evidence: {
      tab: "You won ₱50,000!", site: "movies",
      address: `http://<span data-m="address">claim-your-prize-now.xyz</span>`,
      body: `<h1><span data-m="visitor">You are today's 1,000,000th visitor!</span></h1>
<p>Enter your name, address, and card number to receive your</p>
<p class="prize">₱50,000 prize</p>
<p class="timer"><span data-m="timer">Offer ends in <b>04:59</b></span></p>
<div class="fld">Full name</div>
<div class="fld">Home address</div>
<div class="fld" data-m="card">Card number</div>
<button class="lnk claim" data-goes="http://claim-your-prize-now.xyz/pay">Claim my prize now!</button>`
    },
    notes: [
      { at: "address", part: "The web address", good: false, text: "The domain is claim‑your‑prize‑now.xyz. It names no company, so you can't tell who is giving the prize." },
      { at: "visitor", part: "The visitor count", good: false, text: "Everyone who lands here sees the same number. You didn't join anything, so there is nothing to win." },
      { at: "timer", part: "The timer", good: false, text: "The countdown is there to make you type before you think." },
      { at: "card", part: "The details it asks for", good: false, text: "Nobody needs your card number to give you a prize. A card number is for taking money." }
    ],
    best: "card",
    explanation: "The prize is bait. The page wants your card number, and the timer is there to rush you.",
    tip: "Close the tab and don't type anything. If you already gave your card number, call your bank right away."
  },
  {
    id: "web-04", app: "web", isPhishing: false,
    title: "New login notice",
    context: "You signed in to TindaHub a few minutes ago on this Windows laptop, in Manila. TindaHub's website is tindahub.ph.",
    evidence: {
      tab: "Account security - TindaHub", site: "shop",
      address: `https://www.<span data-m="address">tindahub.ph</span>/account/security`,
      body: `<h1>Account security</h1>
<div class="alert"><p>We noticed a new login from <span data-m="details">a&nbsp;Windows laptop in Manila.</span></p>
<p><span data-m="noaction">If this was you, no action is needed.</span></p>
<p><button class="lnk" data-m="link" data-goes="https://www.tindahub.ph/account/password">If not, change your password</button></p></div>
<dl><dt>Password</dt><dd>Last changed in March</dd><dt>Mobile number</dt><dd>Ends in 82</dd><dt>Signed-in devices</dt><dd>1</dd></dl>`
    },
    notes: [
      { at: "address", part: "The web address", good: true, text: "The domain is tindahub.ph, the store's real website. A notice shown here comes from TindaHub." },
      { at: "details", part: "The login details", good: true, text: "The device and the city match the login you just did." },
      { at: "noaction", part: "What it asks you to do", good: true, text: "It informs you without rushing you. Doing nothing is a safe option." },
      { at: "link", part: "Where the link goes", good: true, text: "The link stays on tindahub.ph." }
    ],
    best: "address",
    explanation: "The notice is on TindaHub's real website, and it describes your own login.",
    tip: "If a notice shows a login you don't recognize, change your password on the real website or in the app."
  },
  {
    id: "web-05", app: "web", isPhishing: false,
    title: "School login at another address",
    context: "You typed portal.pacificstate.edu.ph yourself, and this login page opened. Your school's website is pacificstate.edu.ph.",
    evidence: {
      tab: "Sign in - Pacific State University", site: "school",
      address: `https://login.<span data-m="address">pacificstate.edu.ph</span>/student-portal`,
      body: `<h1>Sign in with your school ID</h1>
<div data-m="fields"><div class="fld">Student ID</div><div class="fld">Password</div></div>
<div class="submit" aria-hidden="true">Sign in</div>
<p><span data-m="return">You will be returned to the Student Portal.</span></p>`
    },
    notes: [
      { at: "address", part: "The web address", good: true, text: "The domain ends in pacificstate.edu.ph, your school's real website. The word login in front is just a section of it." },
      { at: "lock", part: "The padlock", good: null, text: "It means others can't read what you send. Fake sites can have one too, so it proves nothing by itself." },
      { at: "fields", part: "The details it asks for", good: true, text: "Only your ID and password, the usual two for a school login." },
      { at: "return", part: "The line about the portal", good: true, text: "You were on your way to the Student Portal, so this is what you'd expect." }
    ],
    best: "address",
    explanation: "The address changed, but it still ends in your school's domain. Many websites keep their login page in a separate section.",
    tip: "When an address changes, read the end of the domain. If it is still the one you know, you are on the same website."
  },
  {
    id: "web-02", app: "web", isPhishing: true, threat: "Fake login page",
    title: "Bank login page",
    context: "You searched for LakbayBank and clicked one of the results. The bank's website is lakbaybank.com.ph.",
    evidence: {
      tab: "Log in - LakbayBank Online", site: "bank",
      address: `https://lakbaybank.com.ph.<span data-m="address">secure-login.net</span>/signin`,
      body: `<h1>Log in to LakbayBank Online</h1>
<p class="alert" data-m="notice">Your session has expired. Log in again to avoid a hold on your account.</p>
<div class="fld">Username</div>
<div class="fld">Password</div>
<div class="fld" data-m="extra">OTP sent to your phone</div>
<div class="submit" aria-hidden="true">Log in</div>`
    },
    notes: [
      { at: "address", part: "The web address", good: false, text: "The part just before /signin tells you whose website it is: secure‑login.net. The bank's name in front is only decoration." },
      { at: "lock", part: "The padlock", good: null, text: "It means others can't read what you send. Fake sites can have one too, so it proves nothing by itself." },
      { at: "notice", part: "The message at the top", good: false, text: "You only just arrived, so there was nothing to expire. The warning is there to rush you." },
      { at: "extra", part: "The last box", good: false, text: "A bank sends the OTP after you enter your password. Asking for both at once lets a thief log in as you." }
    ],
    best: "address",
    explanation: "The page looks like the bank's, but the address belongs to secure-login.net. Anything typed here goes to the scammer.",
    tip: "Open your bank's app, or type its address yourself. Don't log in from a search result."
  },
  {
    id: "web-03", app: "web", isPhishing: true, threat: "Fake login page",
    title: "Student portal login page",
    context: "You searched for your school's student portal and clicked the top result, marked Sponsored. The school's website is pacificstate.edu.ph.",
    evidence: {
      tab: "Student Portal - Pacific State", site: "school",
      address: `https://portal-pacificstate.<span data-m="address">edu-ph.com</span>/login`,
      body: `<h1>Sign in to the Student Portal</h1>
<p class="alert" data-m="notice">Your session has expired. Sign in again to avoid losing your enrollment slot.</p>
<div class="fld">Student ID</div>
<div class="fld">Password</div>
<div class="fld" data-m="extra">Mobile number</div>
<div class="submit" aria-hidden="true">Sign in</div>`
    },
    notes: [
      { at: "address", part: "The web address", good: false, text: "The part just before /login tells you whose website it is: edu‑ph.com. Your school's is pacificstate.edu.ph, with dots." },
      { at: "lock", part: "The padlock", good: null, text: "It means others can't read what you send. Fake sites can have one too, so it proves nothing by itself." },
      { at: "notice", part: "The message at the top", good: false, text: "You only just arrived, so there was nothing to expire. The warning is there to rush you." },
      { at: "extra", part: "The last box", good: false, text: "A login needs your ID and password. A scammer wants your number too, to text or call you later." }
    ],
    best: "address",
    explanation: "The page looks like your school's, but the address belongs to edu-ph.com. Scammers can pay to put their page at the top of a search.",
    tip: "Type the school's address yourself or save it as a bookmark. Don't trust a result because it is at the top."
  }
);
