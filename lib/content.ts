// Site content. Edit here: every public page reads from this file.

export const site = {
  name: "Radiant Youth International",
  short: "Radiant Youth",
  tagline: "Raising teenagers who shine.",
  facebook: "https://www.facebook.com/p/Radiant-youth-international-61558856528402/",
  instagram: "", // add the Instagram URL when available
  email: "hello@radiantyouthintl.org", // TODO: confirm
  phone: "", // TODO: add WhatsApp / phone
  location: "Nigeria · online across Africa",
  founder: "Opeyemi Grace Adeoye",
};

export const nav = [
  { href: "/about", label: "About" },
  {
    href: "/programmes", label: "What we do",
    children: [
      { href: "/programmes#outreach", label: "School outreach", desc: "Sessions in three schools every year" },
      { href: "/programmes#mentorship", label: "Mentorship", desc: "One mentor to ten mentees, online" },
      { href: "/programmes#community", label: "Community outreach", desc: "A yearly community visit with food packs" },
      { href: "/programmes#skills", label: "Skills empowerment", desc: "Vocational skills now, digital skills next" },
      { href: "/programmes#sponsorship", label: "Sponsorship gateway", desc: "Help with school fees, linked to mentorship" },
      { href: "/programmes#prayer", label: "Prayer team", desc: "Praying for every teen and family" },
    ],
  },
  { href: "/discover-me", label: "Discover Me", flagship: true },
  { href: "/shine", label: "SHINE Conference" },
  { href: "/parents", label: "Parents" },
  { href: "/get-involved", label: "Get involved" },
  { href: "/contact", label: "Contact" },
];

export const mission =
  "We help teenagers discover who they are, grow in character and skill, and shine a light in their schools, homes and communities.";
export const vision =
  "To build a generation of confident and purposeful teenagers and young adults across the globe who know their worth, discover and maximise their God-given gifts, and use them to positively impact themselves, their communities, and the world.";

export const values = [
  { t: "Identity", d: "Every teen is created with worth. We help them see it." },
  { t: "Character", d: "Integrity, discipline and kindness shape the way they lead." },
  { t: "Excellence", d: "We do things well, so teens learn that their effort matters." },
  { t: "Safety", d: "Safeguarding, parent partnership and care in every room." },
  { t: "Service", d: "Light is meant to be shared. Teens learn to serve others." },
];

export const programmes = [
  {
    id: "outreach", title: "School outreach", kicker: "3 schools a year",
    body: "We hold interactive sessions in schools on identity, peer pressure, purpose, study habits and digital wellbeing. Each visit ends with an invitation into our mentorship and fellowship programmes.",
    points: ["Assemblies and class sessions", "Talks with teachers and guidance counsellors", "Follow-up mentorship sign-ups"],
    photo: "outreach",
  },
  {
    id: "mentorship", title: "Mentorship circles", kicker: "1 mentor : 10 mentees",
    body: "Each year we run three mentorship rounds of ten mentees, online. Mentors are screened, trained and supervised. Teens choose a growth track and meet their mentor regularly.",
    points: ["Track A: Personal growth", "Track B: Employability", "Track C: Leadership", "Track D: Community service"],
    photo: "mentorship",
  },
  {
    id: "community", title: "Community outreach", kicker: "Once a year",
    body: "Once a year our volunteers and teens visit a community with food packs, health and hygiene talks, and activities for children and young people. Teens lead part of the day.",
    points: ["Food packs for families", "Talks and games for young people", "Teens serving alongside volunteers"],
    photo: "community",
  },
  {
    id: "skills", title: "Skills empowerment", kicker: "Vocational to digital",
    body: "Our vocational skills workshops are running now. Digital skills tracks start next year. We want teens to leave with something they can build a future on.",
    points: ["Vocational workshops", "Digital skills (coming next year)", "Basic financial literacy"],
    photo: "skills",
  },
  {
    id: "sponsorship", title: "Sponsorship gateway", kicker: "Mentorship first",
    body: "Teens who finish a mentorship round can be considered for help with school fees and learning materials. Finishing mentorship first means support goes to teens who are committed to growing.",
    points: ["Mentorship completion required", "Needs assessment and parent interview", "Sponsors receive progress updates"],
    photo: "sponsorship",
  },
  {
    id: "prayer", title: "Prayer team", kicker: "Covering every teen",
    body: "Our prayer team prays regularly for our teens, their families, mentors and every programme. Parents and teens can send private prayer requests.",
    points: ["Weekly prayer covering", "Private prayer requests", "Prayer at every event"],
    photo: "prayer",
  },
  {
    id: "media", title: "Radiant Youth Connect", kicker: "Media & community",
    body: "Our media arm shares articles, reels and conversations about the teenage brain, identity, confidence, purpose and parenting teenagers.",
    points: ["Parenting articles and reels", "Teen voices and stories", "Online community for alumni"],
    photo: "media",
  },
];

export const leadershipRoles = [
  "Board of Trustees", "Executive Director", "Programme Coordinator", "Mentorship Coordinator",
  "Volunteer & Media Lead", "Administration", "Finance", "Prayer Lead",
];

/* ------------------------------ Discover Me ------------------------------ */

export const discoverMe = {
  name: "Discover Me",
  strap: "An identity mentorship fellowship for teenagers aged 12–19",
  promise: "Leave knowing your strengths, your values and your next step.",
  questions: ["Who am I?", "What do I value?", "Where am I going?"],
  tracks: [
    { id: "juniors", name: "Juniors", ages: "12–15", d: "Junior secondary. Practical, playful sessions on identity, friendships, confidence and life online." },
    { id: "seniors", name: "Seniors", ages: "16–19", d: "Senior secondary to early university. Deeper work on values, purpose, decisions and the future." },
  ],
  masterclass: {
    title: "Discover Me: Who am I, really?",
    length: "90-minute live masterclass · Edition 1",
    segments: [
      { t: "Welcome & warm-up", m: 10, d: "Introductions, house rules and a quick energiser." },
      { t: "The identity iceberg", m: 10, d: "What people see compared with what is underneath: values, beliefs, story and gifts." },
      { t: "My iceberg", m: 10, d: "Each teen maps their own iceberg in the workbook." },
      { t: "Strength spotting", m: 10, d: "Head, heart, hands and voice: finding your strengths." },
      { t: "Breakout rooms", m: 15, d: "Small groups with a trained facilitator share and encourage each other." },
      { t: "Values sort", m: 10, d: "Choosing the five values that matter most to you." },
      { t: "Story: comparison & social media", m: 10, d: "A true story about comparison, filters and the pressure to perform." },
      { t: "My 'I am' statement", m: 10, d: "Each teen writes a personal declaration to keep." },
      { t: "Close & commitment", m: 5, d: "One next step, a prayer and a send-off." },
    ],
  },
  modules: [
    { n: 1, t: "Who am I?", d: "The identity iceberg, your story so far and what makes you you." },
    { n: 2, t: "My strengths & gifts", d: "Spotting strengths in your head, heart, hands and voice, and using them." },
    { n: 3, t: "My values & beliefs", d: "What you stand for, and how values guide your choices under pressure." },
    { n: 4, t: "My story", d: "Owning your past and turning hard chapters into wisdom." },
    { n: 5, t: "Confidence & self-worth", d: "Quieting the inner critic and building healthy confidence." },
    { n: 6, t: "Identity online", d: "Comparison, filters, digital footprint and being the same person on and offline." },
    { n: 7, t: "Friends, family & influence", d: "Peer pressure, boundaries and honouring home while growing up." },
    { n: 8, t: "Purpose & future me", d: "Vision, goals and a personal plan for the next season." },
  ],
  rhythm: [
    { t: "Hook", d: "A question, story or clip that sparks curiosity." },
    { t: "Teach", d: "A short, clear lesson anchored on one big idea." },
    { t: "Do", d: "A workbook activity to apply it personally." },
    { t: "Breakout", d: "Small-group sharing with a trained facilitator." },
    { t: "Share", d: "Teens share their thoughts with the whole group." },
    { t: "Commit", d: "One practical step to take before the next session." },
  ],
  graduation: [
    "Attend at least 6 of the 8 modules",
    "Complete the Discover Me workbook",
    "Present at the graduation showcase",
    "Receive a certificate of completion",
  ],
  safeguarding: [
    "Parent or guardian consent is required for every teen under 18",
    "At least two vetted adults in every online room, including breakouts",
    "No private one-to-one messaging between adults and teens",
    "Personal data handled under the Nigeria Data Protection Act (NDPA) 2023",
    "Recordings only with consent, and only for internal training",
    "Data deleted 12 months after the programme ends",
  ],
  workbook: [
    { t: "Digital workbook (PDF)", p: "₦3,000 – ₦5,000" },
    { t: "Printed workbook", p: "₦8,000 – ₦12,000" },
  ],
  hopes: [
    "Know myself better", "Build confidence", "Find my strengths", "Make good friends",
    "Handle social media better", "Get clarity on my future", "Talk better with my parents", "Grow spiritually",
  ],
  faqs: [
    { q: "Is it online or in person?", a: "Online. Sessions run live on a video call so teens can join from anywhere. The masterclass and graduation showcase can include in-person events where possible." },
    { q: "How much does it cost?", a: "The fellowship sessions are free. The workbook is the only cost, and scholarships for the workbook are available for families who need them." },
    { q: "What does a teen need?", a: "A phone, tablet or laptop with internet, a quiet place for 90 minutes, and the workbook." },
    { q: "Can parents be involved?", a: "Yes. Parents give consent, get updates on each module, and are invited to the graduation showcase. We also run parent conversations through our Parents' corner." },
    { q: "What happens after graduation?", a: "Graduates can join a mentorship circle, volunteer at outreaches, serve on the SHINE teen team and be considered for the sponsorship gateway." },
  ],
};

/* ------------------------------ SHINE ------------------------------ */

export const shine = {
  name: "SHINE Conference",
  strap: "Our yearly conference for teenagers",
  about:
    "SHINE is our yearly conference for teenagers, with a retreat. Teens come from schools and communities for a day of worship, teaching, talks by teens, workshops and friendship. It is where the year's programmes come together, and where many teens hear about Discover Me and mentorship for the first time.",
  latest: { year: 2026, month: "September", theme: "Shining Light", note: "SHINE 2026, themed \u201cShining Light\u201d, brought teens from schools together to speak, perform, learn and celebrate." },
  next: { year: 2027, note: "Date and venue will be announced soon. Register your interest and we will contact you first." },
  pillars: [
    { t: "Inspire", d: "Keynotes and true stories that help teens see their worth and their light." },
    { t: "Equip", d: "Practical workshops on identity, study, digital life, relationships and purpose." },
    { t: "Platform", d: "Teens take the stage to speak, perform and lead. This is their conference." },
    { t: "Connect", d: "New friends, mentors and a community that keeps going after the day ends." },
  ],
  programme: [
    { time: "8:30", t: "Arrival & registration", d: "Check-in, name tags, welcome packs." },
    { time: "9:30", t: "Opening worship & welcome", d: "We start the day with praise and a welcome from the convener." },
    { time: "10:00", t: "Keynote", d: "The main message, based on this year's theme." },
    { time: "10:45", t: "Teen talks", d: "Selected teens share short talks and stories from the stage." },
    { time: "11:30", t: "Breakout workshops", d: "Identity & confidence · Life online · Study & purpose · Skills corner." },
    { time: "12:45", t: "Lunch & networking", d: "Food, games and friendships." },
    { time: "13:45", t: "Panel: Real talk", d: "Young professionals answer teens' honest questions." },
    { time: "14:30", t: "Parents' session", d: "A parallel conversation for parents and guardians." },
    { time: "15:15", t: "Awards & commissioning", d: "We celebrate teens and send them out to shine." },
    { time: "16:00", t: "Close", d: "Group photos and safe dismissal to parents." },
  ],
};

/* ------------------------------ Parents ------------------------------ */

export const articles = [
  {
    slug: "rebellious-or-learning-to-think",
    title: "Is your teenager really rebellious, or are they learning to think?",
    date: "2026-10-05",
    summary:
      "Pushback, questions and 'why?' can feel like defiance. Often it is a brain learning to reason for itself. How to tell the difference, and how to stay connected while they find their voice.",
    body: [
      "Many parents describe their teenager as rebellious the moment the questions start. Why can't I go? Why do I have to? Why does it matter? It can feel like a challenge to authority.",
      "The teenage years are when the brain becomes able to reason in the abstract, weigh arguments and form personal convictions. Questioning is often the first sign that a young person is thinking for themselves. It is not always a rejection of your values.",
      "The difference between rebellion and reasoning usually shows in the tone of the relationship. A teen who questions but still talks to you is learning. A teen who has stopped talking to you is the one to worry about.",
      "Try asking 'What do you think?' before you explain. Give reasons for your rules instead of 'because I said so'. Decide which issues really need a firm line and which can be negotiated.",
      "When teenagers feel heard, they usually listen better too. Our goal is not silent obedience. We want young people who hold good values because they understand them.",
    ],
    source: "Facebook",
  },
  {
    slug: "how-did-you-feel",
    title: "\"When you weren't allowed… how did you feel?\"",
    date: "2026-09-30",
    summary:
      "A teenager asked a simple question about the rules we grew up with. Her question shows how rules feel from the other side, and why the conversation around a rule matters as much as the rule.",
    body: [
      "A teenager recently asked me how I felt growing up when I wasn't allowed to wear certain outfits, jewellery or make-up. Did I feel left out?",
      "Her question made me stop. As parents, we put a lot of effort into deciding what the rules should be. We spend much less time thinking about how those rules feel to the teenager living with them.",
      "Feeling left out is real. So is wanting to belong. A rule given without explanation, or without space for the teen's feelings, can feel like rejection even when it comes from love.",
      "We don't have to give up our convictions. We can explain them, listen to how our teens feel about them, and stay open to talking it through. Teens can accept a 'no' much more easily when they know they were heard.",
    ],
    source: "Facebook",
  },
];

/* ------------------------------ Get involved ------------------------------ */

export const volunteerRoles = [
  "Mentor (online, 1:10)", "Breakout facilitator", "Outreach volunteer", "Media & content",
  "Prayer team", "Event logistics (SHINE)", "Skills trainer", "Administration",
];

export const onboarding = [
  { t: "Apply", d: "Tell us about yourself and the role you'd like." },
  { t: "Interview", d: "A short conversation with our team." },
  { t: "One-month trial", d: "Serve alongside an experienced volunteer." },
  { t: "Training", d: "Safeguarding, facilitation and our way of working." },
];

export const impactFacts = [
  { n: "12–19", l: "the ages we serve" },
  { n: "1 : 10", l: "mentor-to-mentee ratio" },
  { n: "8", l: "Discover Me modules" },
  { n: "3", l: "schools reached every year" },
];
