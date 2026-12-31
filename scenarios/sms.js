/* Text message scenarios. See the header of story.js for what each field means.
   evidence: sender, time, text, and optionally "before": real texts from earlier today in the same chat. */
{
  const code = "Your KabayanPay login code is 482913.", share = "Do not share this code with anyone, including KabayanPay staff.", valid = "Valid for 5 minutes.";

  SCENARIOS.push(
    {
      id: "sms-04", app: "sms", isPhishing: false,
      title: "Login code you requested",
      context: "At 7:02 AM you opened the KabayanPay app and tapped Log in. The app is now waiting for a 6-digit code.",
      evidence: {
        sender: "KabayanPay", time: "7:02 AM",
        text: `<span data-m="code">${code}</span><br><span data-m="share">${share}</span><br><span data-m="valid">${valid}</span>`
      },
      notes: [
        { at: "from", part: "The sender's name", good: null, text: "The name on a text can be faked. It proves nothing by itself." },
        { at: "code", part: "The login code", good: true, text: "You asked for this code. It arrived the same minute you tapped Log in." },
        { at: "share", part: "The advice about sharing", good: true, text: "It tells you to keep the code to yourself. A scammer would want you to send it." },
        { at: "valid", part: "The time limit", good: true, text: "It only says how long the code works. It doesn't threaten you." }
      ],
      best: "code",
      explanation: "You started this login yourself. The text has no link and doesn't ask you to reply.",
      loss: "You ignored the code, couldn't log in, and paid a bill late.",
      tip: "Type a code only into the app or website you opened yourself. If a code arrives and you didn't ask for it, don't share it with anyone."
    },
    {
      id: "sms-03", app: "sms", isPhishing: true, threat: "One-time code theft",
      title: "Text asking for your code",
      context: "At 7:02 AM you logged in to KabayanPay with a code it texted you. You have not sent any money today.",
      evidence: {
        sender: "KabayanPay", time: "7:05 AM",
        before: [{ time: "7:02 AM", text: `${code}<br>${share}<br>${valid}` }],
        text: `KabayanPay: <span data-m="scare">Someone is trying to send ₱8,500</span> from your wallet.<br>If this wasn't you, <span data-m="reply">reply with the 6-digit code</span> we just sent you <span data-m="cancel">to cancel the transaction.</span>`
      },
      notes: [
        { at: "from", part: "The chat it arrived in", good: null, text: "Phones group texts by the sender's name, and that name can be faked. A fake text can land right under a real one." },
        { at: "scare", part: "The ₱8,500 transfer", good: false, text: "A large amount is there to make you panic and act fast." },
        { at: "reply", part: "What it asks you to do", good: false, text: "Whoever has your code can get into your wallet. The 7:02 AM text says not to share it, even with staff." },
        { at: "cancel", part: "The reason it gives", good: false, text: "Codes are for logging in or approving something. You never need to send one to cancel." }
      ],
      best: "reply",
      explanation: "It sits under a real KabayanPay text, but it asks for the one thing you should never send: your code.",
      loss: "The scammer used your code to get in and send money out.",
      tip: "Never send a code to anyone, even if they say they are the company. If you're worried about your money, open the app yourself and check."
    },
    {
      id: "sms-01", app: "sms", isPhishing: true, threat: "Account scare",
      title: "Locked bank account text",
      context: "You have a LakbayBank account. The bank's website is lakbaybank.com.ph, and its texts come from the name “LakbayBank”.",
      evidence: {
        sender: "0900 123 4567", time: "7:11 AM",
        text: `<span data-m="name">LAKBAY BANK:</span> Your <span data-m="locked">acct is LOCKED.</span><br>Verify now to unlock<br><button class="lnk" data-goes="http://spot.ly-link.co/lb-unlock"><span data-m="link">http://spot.ly-link.co/lb-unlock</span></button>`
      },
      notes: [
        { at: "from", part: "The sender", good: false, text: "This is an ordinary mobile number. Your bank's texts come from the name LakbayBank." },
        { at: "name", part: "The name in the text", good: null, text: "Anyone can type a bank's name into a text. It proves nothing by itself." },
        { at: "locked", part: "The account warning", good: false, text: "The scare is there so you tap before you think." },
        { at: "link", part: "Where the link goes", good: false, text: "This is a short link. It hides the website it opens, and it isn't lakbaybank.com.ph." }
      ],
      best: "link",
      explanation: "It scares you with a locked account, then sends you to a link that isn't the bank's website.",
      loss: "The fake bank page took your login, and money left your account.",
      tip: "Don't tap the link. Open the bank's app yourself, or call the number on the back of your card."
    },
    {
      id: "sms-06", app: "sms", isPhishing: false,
      title: "Dentist appointment reminder",
      context: "Last week you booked a checkup at Ngiti Dental for Wednesday at 2:00 PM. The clinic's phone number is on your appointment card.",
      evidence: {
        sender: "NgitiDental", time: "7:18 AM",
        text: `Hi {name}! <span data-m="visit">Your checkup is tomorrow, Wednesday, 2:00 PM.</span><br><span data-m="reply">Reply YES to confirm,</span> or <span data-m="move">call the clinic if you need a new time.</span>`
      },
      notes: [
        { at: "from", part: "The sender's name", good: null, text: "The name on a text can be faked. It proves nothing by itself." },
        { at: "visit", part: "The appointment", good: true, text: "You booked this checkup, and the day and time are right." },
        { at: "reply", part: "What it asks you to do", good: true, text: "It only wants a YES. It doesn't ask for a code, a payment or personal details." },
        { at: "move", part: "How to change the time", good: true, text: "It tells you to call. You can use the number on your card instead of one from the text." }
      ],
      best: "visit",
      explanation: "You made this booking yourself, and the details match. Replying YES gives nothing private away.",
      loss: "You missed your checkup, and the clinic charged a fee.",
      tip: "If a reminder doesn't match what you booked, call the place using a number you already have."
    },
    {
      id: "sms-07", app: "sms", isPhishing: false,
      title: "Order shipped text",
      context: "Yesterday you ordered and paid for a wireless mouse on TindaHub. The order number is TH-482913. TindaHub's website is tindahub.ph.",
      evidence: {
        sender: "TindaHub", time: "7:24 AM",
        text: `<span data-m="order">Order TH-482913 has shipped.</span><br><span data-m="paid">It is fully paid.</span> Track it here:<br><button class="lnk" data-goes="https://tindahub.ph/track/482913"><span data-m="link">https://tindahub.ph/track/482913</span></button>`
      },
      notes: [
        { at: "from", part: "The sender's name", good: null, text: "The name on a text can be faked. It proves nothing by itself." },
        { at: "order", part: "The order number", good: true, text: "It is the number of the order you placed yesterday." },
        { at: "paid", part: "What it says about payment", good: true, text: "You already paid, and it doesn't ask for more. Parcel scams add a small fee." },
        { at: "link", part: "Where the link goes", good: true, text: "The domain is tindahub.ph, the store's real website." }
      ],
      best: "link",
      explanation: "The order is yours, and the link goes to the store's real website. A link in a text isn't always a scam.",
      loss: "You missed the delivery and paid to have it sent again.",
      tip: "Read the domain before you tap. You can also open the store's app and find the order there."
    },
    {
      id: "sms-02", app: "sms", isPhishing: true, threat: "Small-fee scam",
      title: "Parcel on hold",
      context: "You are not expecting a parcel. Biyahe Express is a delivery company. Its website is biyahe-express.com.ph.",
      evidence: {
        sender: "BIYAHEXP", time: "3:26 PM",
        text: `Biyahe Express: <span data-m="parcel">Your parcel is on hold</span> due to an <span data-m="fee">unpaid ₱25 customs fee. Pay within 24h</span> to avoid return: <button class="lnk" data-goes="https://biyahe-express-ph.top/pay"><span data-m="link">https://biyahe-express-ph.top/pay</span></button>`
      },
      notes: [
        { at: "from", part: "The sender's name", good: null, text: "The name on a text can be faked. It proves nothing by itself." },
        { at: "parcel", part: "The parcel", good: false, text: "You are not expecting a parcel. Scammers send this to thousands of people and hope some are." },
        { at: "fee", part: "The fee and the time limit", good: false, text: "The fee is small so you pay without checking, and the time limit rushes you. The scammer wants your card details." },
        { at: "link", part: "Where the link goes", good: false, text: "The link goes to biyahe-express-ph.top. The real website is biyahe-express.com.ph." }
      ],
      best: "link",
      explanation: "The link copies the delivery company's name but goes to a different website. Paying ₱25 there would hand over your card details.",
      loss: "The ₱25 fee was bait. They charged your card for much more.",
      tip: "Don't pay through a link in a text. Go to the delivery company's website yourself and type in your tracking number."
    },
    {
      id: "sms-05", app: "sms", isPhishing: false,
      title: "Promo expiry reminder",
      context: "Six days ago you bought Data 99, a 7-day promo from Sulyap Mobile. You check your promos in the Sulyap app or by dialing *123#.",
      evidence: {
        sender: "SULYAP", time: "10:05 AM",
        text: `Your <span data-m="promo">Data 99</span> promo <span data-m="expiry">expires tomorrow.</span><br><span data-m="renew">Renew in the Sulyap app or dial *123#</span> to see offers.`
      },
      notes: [
        { at: "from", part: "The sender's name", good: null, text: "The name on a text can be faked. It proves nothing by itself." },
        { at: "promo", part: "The promo it names", good: true, text: "This is the promo you bought." },
        { at: "expiry", part: "The expiry date", good: true, text: "You bought a 7-day promo six days ago, so tomorrow is right." },
        { at: "renew", part: "How it says to renew", good: true, text: "There is no link to tap. It sends you to the app and number you already use." }
      ],
      best: "renew",
      explanation: "The promo and the date match what you bought. It asks for no personal details and has no link.",
      loss: "Your promo ran out, so you paid the regular rate for data.",
      tip: "Renew in the app or with the number you already use. If a reminder comes with a link, you don't need to tap it."
    }
  );
}
