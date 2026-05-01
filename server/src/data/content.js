/* ============================================
   ElectionGuide — Personalized Content Engine
   Content adapts based on user type
   ============================================ */

// ── Learning Steps ──
// Each user type gets different depth and tone
export const LEARN_STEPS = {
  "first-time": [
    {
      id: "ft-1",
      title: "What Is an Election?",
      summary: "An election is your chance to choose who represents you in government.",
      content: "Elections are the foundation of democracy. When you vote, you help decide who will make laws, manage public services, and represent your community. There are different types of elections: local (city council, mayor), state (governor, state legislature), and federal (President, Congress). Each one matters because decisions at every level affect your daily life - from road repairs to healthcare policies.",
      tip: "Think of voting like choosing a team captain - except this captain makes decisions that affect your whole neighborhood, city, or country!",
      animation: "vote-box",
    },
    {
      id: "ft-2",
      title: "Am I Eligible to Vote?",
      summary: "Check if you meet the basic requirements to cast your vote.",
      content: "To vote in U.S. elections, you must be: (1) A U.S. citizen, (2) At least 18 years old on or before Election Day, (3) A resident of the state where you plan to vote, and (4) Registered to vote. Some states have additional rules, such as requiring a valid photo ID. If you have a felony conviction, voting rights vary by state - many states restore your rights after you complete your sentence.",
      tip: "Not sure if you are registered? Visit vote.gov to check your registration status - it takes less than 2 minutes!",
      animation: "checklist",
    },
    {
      id: "ft-3",
      title: "How to Register",
      summary: "Step-by-step guide to getting registered as a voter.",
      content: "Registering to vote is easier than you think! You can register: (1) Online at vote.gov or your state election website, (2) By mail using the National Voter Registration Form, (3) In person at your local election office or DMV. You will need your full legal name, date of birth, address, and often your driver license number or last 4 digits of your SSN. Most states have a registration deadline 15-30 days before the election, so register early!",
      tip: "Many states offer same-day registration, meaning you can register and vote on the same day. Check if your state allows this!",
      animation: "register",
    },
    {
      id: "ft-4",
      title: "Voting Day: What to Expect",
      summary: "A walkthrough of what happens when you go to vote.",
      content: "On Election Day: (1) Find your polling place - check your voter registration card or search online at your state election website, (2) Bring required ID if your state requires it, (3) Check in with poll workers who will verify your registration, (4) Receive your ballot, (5) Mark your choices in a private voting booth, (6) Submit your ballot into the counting machine or ballot box, (7) Get your 'I Voted' sticker! The whole process usually takes 15-45 minutes. If you make a mistake on your ballot, ask for a new one.",
      tip: "Feeling nervous? That is completely normal for first-time voters! Poll workers are there to help you, and no one can see how you vote.",
      animation: "ballot",
    },
    {
      id: "ft-5",
      title: "After You Vote",
      summary: "Your vote is cast - here is what happens next and how to stay engaged.",
      content: "Congratulations on voting! Here is what happens after: (1) Votes are counted - results may take hours or days for close races, (2) Official results are certified by election authorities, (3) Elected officials take office on their inauguration date. But your civic duty does not end here! Stay engaged by: following what your elected officials do, attending town halls, contacting your representatives about issues you care about, and encouraging others to vote in the next election.",
      tip: "Set a reminder for the next election date so you never miss a chance to vote again!",
      animation: "celebrate",
    },
  ],
  student: [
    {
      id: "st-1",
      title: "Why Your Vote Matters",
      summary: "Young voter turnout shapes policies that affect your future.",
      content: "In recent elections, youth voter turnout (ages 18-29) has been around 50% - significantly lower than older demographics. This means policies about student loans, climate change, and job markets are often decided without adequate youth representation. When young people vote in higher numbers, candidates pay more attention to issues that matter to you. Your vote is your voice in shaping the future you will live in.",
      tip: "In the 2020 election, youth turnout hit a historic high of 55%, influencing outcomes in several key states.",
      animation: "vote-box",
    },
    {
      id: "st-2",
      title: "Quick Registration Guide",
      summary: "Register in 5 minutes - here is how.",
      content: "Register online at vote.gov. You need: your name, date of birth, address (use your campus address or home address - your choice), and a state ID or SSN. Most states let you register online in under 5 minutes. Key tip: if you are an out-of-state student, you can register either at your school address or your home address, but not both. Choose the location where you want to vote and where you feel your vote has the most impact.",
      tip: "Many campuses have voter registration drives at the start of each semester. Check with your student government!",
      animation: "register",
    },
    {
      id: "st-3",
      title: "Know Your Candidates",
      summary: "Research who is on your ballot before you vote.",
      content: "Being an informed voter takes just a little research: (1) Check your sample ballot online through your county election website, (2) Research candidates on nonpartisan sites like Ballotpedia or Vote Smart, (3) Look at candidate websites for their policy positions, (4) Attend campus debates or candidate forums. Focus on issues that matter most to you: education funding, climate policy, healthcare, jobs, or criminal justice reform.",
      tip: "Use the Ballotpedia sample ballot lookup tool to see exactly what will be on your ballot before Election Day.",
      animation: "checklist",
    },
    {
      id: "st-4",
      title: "Voting Options",
      summary: "Early voting, absentee, or Election Day - pick what works for your schedule.",
      content: "You have multiple ways to vote: (1) Early in-person voting - available in most states 1-2 weeks before Election Day, (2) Absentee/mail-in voting - request a ballot to be mailed to you (great for out-of-state students), (3) Election Day voting - vote at your assigned polling place. Check your state deadlines for absentee ballot requests. Many campuses also serve as polling locations, making it super convenient.",
      tip: "Early voting usually has shorter lines and more flexible hours. Check your state for early voting dates!",
      animation: "ballot",
    },
    {
      id: "st-5",
      title: "Spread the Word",
      summary: "Amplify your impact by helping peers get informed and registered.",
      content: "One of the most powerful things you can do is help others vote too. Start a voter registration drive in your dorm or student org. Share nonpartisan voting info on social media. Offer to go to the polls with friends who are nervous about voting for the first time. Every additional voter you help register multiplies your impact on democracy.",
      tip: "Organizations like TurboVote can send you and your friends election reminders via text!",
      animation: "celebrate",
    },
  ],
  senior: [
    {
      id: "sr-1",
      title: "Your Vote, Your Rights",
      summary: "You have the right to vote with accommodations if needed.",
      content: "As a voter, you have important rights: (1) Curbside voting is available at most polling places if you have difficulty entering the building, (2) You can bring someone to help you at the voting booth, (3) If you need more time, take it - there is no time limit for voting, (4) Large-print ballots and magnifying devices are available at many polling places. Contact your local election office ahead of time to arrange any accommodations you need.",
      tip: "Call your local election office before Election Day to ask about accessibility features at your polling place.",
      animation: "vote-box",
    },
    {
      id: "sr-2",
      title: "Checking Your Registration",
      summary: "Make sure your voter registration is current and accurate.",
      content: "Even if you have voted before, it is important to verify your registration before each election, especially if you have moved, changed your name, or have not voted recently. You can check your registration status at vote.gov or by calling your county election office. If your registration has lapsed or your information needs updating, you can re-register online, by mail, or in person. Do this at least 30 days before the election.",
      tip: "If you have recently moved to a new address, update your registration as soon as possible to avoid any issues on Election Day.",
      animation: "checklist",
    },
    {
      id: "sr-3",
      title: "Voting from Home",
      summary: "Learn about absentee and mail-in voting options.",
      content: "If getting to a polling place is difficult, you have options: (1) Absentee voting by mail - request a ballot from your county election office, (2) Many states offer permanent absentee voter status for seniors, meaning a ballot is automatically mailed to you for every election, (3) Some states allow a family member or caregiver to deliver your ballot, (4) In some areas, election workers can come to nursing homes and assisted living facilities. Check your state rules and deadlines.",
      tip: "Request your absentee ballot early! Mail delivery times can vary, and you want plenty of time to fill it out and return it.",
      animation: "register",
    },
    {
      id: "sr-4",
      title: "What Is on the Ballot",
      summary: "Understanding candidates and ballot measures in plain language.",
      content: "Your ballot may include: (1) Federal races - President, U.S. Senate, U.S. House of Representatives, (2) State races - Governor, state legislature, Attorney General, (3) Local races - Mayor, city council, school board, judges, (4) Ballot measures - yes/no votes on specific policy proposals like taxes, bonds, or law changes. You do not have to vote on every item. It is perfectly fine to leave some blank if you are unsure. Focus on the races and issues that matter most to you.",
      tip: "Your local newspaper or nonpartisan voter guide often explains ballot measures in simple, easy-to-understand language.",
      animation: "ballot",
    },
    {
      id: "sr-5",
      title: "Election Day Tips",
      summary: "Practical tips to make your voting experience smooth and easy.",
      content: "Plan ahead for a smooth experience: (1) Know your polling place location and hours, (2) Bring your ID if your state requires it, (3) Vote during off-peak hours (mid-morning or mid-afternoon tend to have shorter lines), (4) Bring a chair if standing in line is difficult - this is your right, (5) Wear comfortable shoes, (6) Bring water and any medication you might need, (7) If you need help, poll workers are trained to assist you. Remember: your experience and wisdom make your vote especially valuable to your community.",
      tip: "Consider voting early if your state offers it. Early voting locations typically have shorter lines and more staff available to help.",
      animation: "celebrate",
    },
  ],
};

// ── Timeline Stages ──
export const TIMELINE_STAGES = {
  "first-time": [
    {
      id: "tl-1",
      title: "Learn the Basics",
      date: "6+ months before",
      description: "Understand what elections are, why they matter, and what types of elections exist (local, state, federal).",
      status: "completed",
    },
    {
      id: "tl-2",
      title: "Check Eligibility",
      date: "5-6 months before",
      description: "Verify you meet all the requirements: age, citizenship, and residency. Check if you need any documents.",
      status: "completed",
    },
    {
      id: "tl-3",
      title: "Register to Vote",
      date: "3-4 months before",
      description: "Complete your voter registration online, by mail, or in person. Keep your confirmation for your records.",
      status: "current",
    },
    {
      id: "tl-4",
      title: "Research Candidates",
      date: "1-2 months before",
      description: "Look up who is running, what they stand for, and decide which candidates align with your values.",
      status: "upcoming",
    },
    {
      id: "tl-5",
      title: "Prepare to Vote",
      date: "1 week before",
      description: "Locate your polling place, check hours, gather required ID, and review your sample ballot.",
      status: "upcoming",
    },
    {
      id: "tl-6",
      title: "Cast Your Vote!",
      date: "Election Day",
      description: "Go to your polling place, cast your ballot with confidence, and get your sticker!",
      status: "upcoming",
    },
  ],
  student: [
    {
      id: "tl-1",
      title: "Get Informed",
      date: "Start of semester",
      description: "Learn about upcoming elections and key issues affecting students and young people.",
      status: "completed",
    },
    {
      id: "tl-2",
      title: "Register (5 min!)",
      date: "ASAP",
      description: "Register online at vote.gov. Decide whether to register at your campus or home address.",
      status: "current",
    },
    {
      id: "tl-3",
      title: "Research Your Ballot",
      date: "2-3 weeks before",
      description: "Look up your sample ballot and research candidates on nonpartisan sites.",
      status: "upcoming",
    },
    {
      id: "tl-4",
      title: "Make a Plan",
      date: "1 week before",
      description: "Decide: early vote, absentee, or Election Day? Set a reminder and invite friends.",
      status: "upcoming",
    },
    {
      id: "tl-5",
      title: "Vote & Share",
      date: "Election Day",
      description: "Cast your vote and encourage your peers to do the same!",
      status: "upcoming",
    },
  ],
  senior: [
    {
      id: "tl-1",
      title: "Verify Registration",
      date: "2-3 months before",
      description: "Confirm your voter registration is up to date, especially if you have moved recently.",
      status: "completed",
    },
    {
      id: "tl-2",
      title: "Explore Voting Options",
      date: "6-8 weeks before",
      description: "Decide if you will vote in person, by mail, or request curbside voting assistance.",
      status: "current",
    },
    {
      id: "tl-3",
      title: "Request Absentee Ballot",
      date: "4-6 weeks before",
      description: "If voting by mail, request your absentee ballot early to allow plenty of time.",
      status: "upcoming",
    },
    {
      id: "tl-4",
      title: "Review Your Ballot",
      date: "1-2 weeks before",
      description: "Read through ballot measures and candidate information in your voter guide.",
      status: "upcoming",
    },
    {
      id: "tl-5",
      title: "Vote with Confidence",
      date: "Election Day",
      description: "Cast your ballot using whichever method works best for you. Take your time!",
      status: "upcoming",
    },
  ],
};

// ── Checklist Tasks ──
export const CHECKLIST_TASKS = {
  "first-time": [
    { id: "ck-1", label: "Confirm I am at least 18 years old", category: "eligibility" },
    { id: "ck-2", label: "Verify U.S. citizenship", category: "eligibility" },
    { id: "ck-3", label: "Find my state registration website", category: "registration" },
    { id: "ck-4", label: "Gather required documents (ID, SSN)", category: "registration" },
    { id: "ck-5", label: "Complete voter registration", category: "registration" },
    { id: "ck-6", label: "Receive registration confirmation", category: "registration" },
    { id: "ck-7", label: "Research candidates on my ballot", category: "preparation" },
    { id: "ck-8", label: "Find my polling place location", category: "preparation" },
    { id: "ck-9", label: "Check required voter ID for my state", category: "preparation" },
    { id: "ck-10", label: "Plan my transportation to the polls", category: "voting" },
    { id: "ck-11", label: "Vote on Election Day!", category: "voting" },
  ],
  student: [
    { id: "ck-1", label: "Decide: campus address or home address?", category: "registration" },
    { id: "ck-2", label: "Register to vote online", category: "registration" },
    { id: "ck-3", label: "Look up my sample ballot", category: "preparation" },
    { id: "ck-4", label: "Research candidates and issues", category: "preparation" },
    { id: "ck-5", label: "Choose voting method (early/absentee/in-person)", category: "preparation" },
    { id: "ck-6", label: "Request absentee ballot if needed", category: "preparation" },
    { id: "ck-7", label: "Set a voting reminder", category: "voting" },
    { id: "ck-8", label: "Invite friends to vote together", category: "voting" },
    { id: "ck-9", label: "Cast my vote!", category: "voting" },
  ],
  senior: [
    { id: "ck-1", label: "Verify my voter registration is current", category: "registration" },
    { id: "ck-2", label: "Update my address if I have moved", category: "registration" },
    { id: "ck-3", label: "Decide: in-person, curbside, or mail-in?", category: "preparation" },
    { id: "ck-4", label: "Request absentee ballot if voting by mail", category: "preparation" },
    { id: "ck-5", label: "Read my voter guide / ballot measures", category: "preparation" },
    { id: "ck-6", label: "Call election office about accommodations", category: "preparation" },
    { id: "ck-7", label: "Prepare my ID and voter card", category: "voting" },
    { id: "ck-8", label: "Arrange transportation or assistance", category: "voting" },
    { id: "ck-9", label: "Cast my vote!", category: "voting" },
  ],
};

// ── Chat Responses (Keyword Engine) ──
export const CHAT_RESPONSES = [
  {
    keywords: ["register", "registration", "sign up", "how to register"],
    title: "How to Register to Vote",
    answer: "You can register to vote in three ways:\n\n1. **Online** at vote.gov - fastest option, takes under 5 minutes\n2. **By mail** using the National Voter Registration Form\n3. **In person** at your local election office, DMV, or some government agencies\n\nYou will need your full legal name, date of birth, address, and either a driver license number or the last 4 digits of your Social Security number.",
    followUp: "Would you like to know about registration deadlines in your state?",
    nextAction: "checklist",
  },
  {
    keywords: ["deadline", "when", "last day", "registration deadline", "cutoff"],
    title: "Registration Deadlines",
    answer: "Registration deadlines vary by state:\n\n- **Most states:** 15-30 days before Election Day\n- **Same-day registration states:** You can register and vote on Election Day (21 states + DC offer this)\n- **Online registration deadlines** are sometimes earlier than mail-in deadlines\n\nCheck your specific state deadline at vote.gov or contact your county election office.",
    followUp: "Have you registered already, or would you like help with that?",
    nextAction: "checklist",
  },
  {
    keywords: ["id", "identification", "photo id", "voter id", "what id", "documents"],
    title: "Voter ID Requirements",
    answer: "Voter ID requirements vary by state:\n\n- **Strict photo ID states:** Must show government-issued photo ID (driver license, passport, military ID)\n- **Non-strict states:** May accept utility bills, bank statements, or other non-photo ID\n- **No ID required:** Some states only require you to sign or state your name\n\nIf you do not have an accepted ID, most states offer free voter ID cards through your county election office.",
    followUp: "Do you know which type of ID your state requires?",
    nextAction: "learn",
  },
  {
    keywords: ["where", "polling", "polling place", "vote where", "location"],
    title: "Finding Your Polling Place",
    answer: "To find your polling place:\n\n1. Check your voter registration card - it usually lists your polling location\n2. Visit your state or county election website\n3. Use the polling place locator at vote.gov\n4. Call your county election office\n\nYour polling place is based on your registered address. If you have recently moved, make sure to update your registration.",
    followUp: "Would you like tips on what to expect at your polling place?",
    nextAction: "timeline",
  },
  {
    keywords: ["absentee", "mail", "mail-in", "vote by mail", "postal"],
    title: "Absentee & Mail-In Voting",
    answer: "Mail-in voting lets you vote from home:\n\n1. **Request a ballot** from your county election office (online, by phone, or by mail)\n2. **Fill it out carefully** following all instructions\n3. **Return it** by mail or at a ballot drop-off location before the deadline\n\nSome states mail ballots automatically to all registered voters. Others require you to provide a reason for absentee voting. Check your state rules.",
    followUp: "Would you like to know the absentee ballot deadlines?",
    nextAction: "checklist",
  },
  {
    keywords: ["early", "early voting", "before election day", "vote early"],
    title: "Early Voting",
    answer: "Early voting lets you cast your ballot before Election Day:\n\n- **Available in most states** (46 states + DC)\n- **Typically starts** 1-2 weeks before Election Day\n- **Advantages:** Shorter lines, more flexible hours, same ballot as Election Day\n- **Where:** Usually at select locations like county offices, libraries, or community centers\n\nCheck your state for specific early voting dates and locations.",
    followUp: "Would you like to set a reminder for early voting dates?",
    nextAction: "timeline",
  },
  {
    keywords: ["ballot", "what is on", "candidates", "measures", "propositions", "issues"],
    title: "Understanding Your Ballot",
    answer: "Your ballot typically includes:\n\n1. **Federal races** - President (every 4 years), U.S. Senate, U.S. House\n2. **State races** - Governor, state legislature, Attorney General\n3. **Local races** - Mayor, city council, school board, judges\n4. **Ballot measures** - Direct votes on policy issues (taxes, bonds, law changes)\n\nYou can preview your exact ballot at Ballotpedia.org by entering your address. You do not have to vote on every item.",
    followUp: "Would you like tips on researching candidates?",
    nextAction: "learn",
  },
  {
    keywords: ["help", "accessibility", "disability", "wheelchair", "assist", "accommodation"],
    title: "Voting Accessibility",
    answer: "Every voter has the right to accessible voting:\n\n- **Curbside voting:** Poll workers bring the ballot to your car\n- **Assistance in the booth:** Bring anyone you choose (except your employer or union rep)\n- **Accessible machines:** Audio ballots, large print, sip-and-puff devices available\n- **Extra time:** No time limit on voting - take as long as you need\n- **Language assistance:** Many locations offer ballots and help in multiple languages\n\nContact your election office ahead of time to arrange accommodations.",
    followUp: "Is there a specific accommodation you need help with?",
    nextAction: "checklist",
  },
  {
    keywords: ["result", "count", "who won", "when results", "outcome"],
    title: "Election Results",
    answer: "After polls close:\n\n1. **Unofficial results** start coming in on election night\n2. **Mail-in ballots** may take days to count\n3. **Official certification** happens days or weeks later, depending on the state\n4. **Close races** may trigger automatic recounts\n\nResults are not final until officially certified by election authorities. Avoid jumping to conclusions on election night, especially in close races.",
    followUp: "Would you like to learn about what happens after results are certified?",
    nextAction: "learn",
  },
  {
    keywords: ["rights", "voter rights", "intimidation", "problem", "issue", "complaint"],
    title: "Your Voter Rights",
    answer: "Know your rights as a voter:\n\n- **Right to vote** if you are registered and eligible\n- **Right to a provisional ballot** if there are issues with your registration\n- **Right to assistance** in the voting booth\n- **Right to report problems** - call the Election Protection Hotline: 866-OUR-VOTE\n- **Protection from intimidation** - it is illegal for anyone to threaten or pressure you\n- **Right to time off work** - many states require employers to give you time to vote\n\nIf you encounter any problems, ask to speak with an election supervisor.",
    followUp: "Is there a specific issue you are experiencing?",
    nextAction: null,
  },
];

// ── Default fallback response ──
export const FALLBACK_RESPONSE = {
  title: "I Can Help!",
  answer: "I am here to help you with the election process. Here are some topics I can assist with:\n\n- **Registration** - How to register, deadlines, requirements\n- **Voter ID** - What identification you need\n- **Polling places** - Where and when to vote\n- **Absentee/mail-in voting** - How to vote from home\n- **Your ballot** - Understanding candidates and measures\n- **Your rights** - What protections you have as a voter\n- **Accessibility** - Accommodations for voters who need assistance\n\nTry asking me a specific question about any of these topics!",
  followUp: "What would you like to know about?",
  nextAction: "learn",
};
