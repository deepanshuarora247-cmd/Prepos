import { Code2, Network, MessagesSquare, FileText } from "lucide-react";

export const getIsoDate = (offsetDays = 0) => new Date(Date.now() + offsetDays * 86400000).toISOString().split("T")[0];

export const LOGO_CIRCLES = [
  { cx: 11, cy: 12, stroke: "#38bdf8", className: "logo-circle-sky" },
  { cx: 29, cy: 22, stroke: "#eab308", className: "logo-circle-yellow" },
  { cx: 47, cy: 12, stroke: "#f43f5e", className: "logo-circle-rose" },
];

export const NAV_CATEGORIES = [
  ["dashboard", "Overview", [["Dashboard Command Center"], ["Readiness Score (76%)"], ["Daily Streak & Milestones"], ["Upcoming Study Agenda"]]],
  ["courses", "Courses", [["All Engineering Tracks"], ["DSA Deep Dive Masterclass"], ["System Design Patterns"], ["Behavioral Mastery Track"]]],
  ["tutorials", "Tutorials", [
    ["All Guides & Cheatsheets", { tutorialId: null }],
    ["5-Step Sliding Window Pattern", { tutorialId: "sliding-window-pattern" }],
    ["Dynamic Programming Recipes", { tutorialId: "dp-patterns-guide" }],
    ["Latency & Estimation Numbers", { tutorialId: "system-design-back-of-envelope" }],
    ["STAR Behavioral Masterclass", { tutorialId: "star-method-behavioral" }],
    ["Scaling TinyURL Service", { tutorialId: "url-shortener-design" }],
    ["Concurrency & Deadlocks", { tutorialId: "concurrency-cheatsheet" }],
  ]],
  ["dsa", "Practice", [
    ["All Practice Problems", { category: "All" }],
    ["Arrays & Two Pointers", { category: "DSA" }],
    ["Stack & Valid Parentheses", { category: "Stack" }],
    ["Binary Trees & Traversal", { category: "Tree" }],
    ["Heap & Priority Queues", { category: "Heap" }],
  ]],
  ["aptitude", "Aptitude", [["All Aptitude Modules"], ["Quantitative Ability Drills"], ["Logical Reasoning Tests"], ["Speed & Accuracy Quiz"]]],
  ["resume", "Resume Review", [["ATS Score Analyzer"], ["FAANG Senior Templates"], ["Action Verb Suggestions"], ["Keyword Matching Tool"]]],
  ["leaderboard", "Leaderboard", [["Global Peer Ranking"], ["Weekly XP Champions"], ["Grandmaster Badges"]]],
  ["roadmap", "Roadmap", [["All Engineering Tracks"], ["Frontend Engineer Path"], ["Backend Systems Path"], ["Fullstack Architecture"]]],
].map(([id, label, items]) => ({
  id,
  label,
  items: items.map(([itemLabel, extra]) => ({ label: itemLabel, action: id, ...(extra || {}) })),
}));

export const SEARCHABLE_ITEMS = [
  ["Frontend Engineering Roadmap", "Roadmap", "roadmap"],
  ["Backend Systems Architecture", "Roadmap", "roadmap"],
  ["Full Stack Engineering Roadmap", "Roadmap", "roadmap"],
  ["AI & Machine Learning Track", "Roadmap", "roadmap"],
  ["Algorithms & Practice (DSA)", "Practice", "dsa"],
  ["Arrays & Sliding Window Patterns", "Practice", "dsa"],
  ["Binary Trees & Traversal", "Practice", "dsa"],
  ["Dynamic Programming Recipes", "Tutorials", "tutorials", "dp-patterns-guide"],
  ["5-Step Sliding Window Pattern", "Tutorials", "tutorials", "sliding-window-pattern"],
  ["Latency & Estimation Numbers", "Tutorials", "tutorials", "system-design-back-of-envelope"],
  ["STAR Method Behavioral Guide", "Tutorials", "tutorials", "star-method-behavioral"],
  ["TinyURL Architecture Blueprint", "Tutorials", "tutorials", "url-shortener-design"],
  ["Concurrency & Deadlocks Guide", "Tutorials", "tutorials", "concurrency-cheatsheet"],
  ["System Design Patterns", "Courses", "courses"],
  ["Quantitative Aptitude Drills", "Aptitude", "aptitude"],
  ["ATS Resume Analyzer & Grader", "Career", "resume"],
  ["Global Peer Leaderboard", "Rankings", "leaderboard"],
].map(([name, category, view, tutorialId]) => ({ name, category, view, tutorialId }));

export const MODULES = [
  { id: "dsa", title: "DSA Sandbox & Practice", subtitle: "Arrays, Graphs & DP drills", icon: Code2, completion: 68, accent: "indigo", stat: "142 problems solved" },
  { id: "sysdesign", title: "System Design Studio", subtitle: "Scalability & architecture", icon: Network, completion: 42, accent: "purple", stat: "9 designs reviewed" },
  { id: "behavioral", title: "Behavioral Mock AI", subtitle: "STAR-method live practice", icon: MessagesSquare, completion: 85, accent: "emerald", stat: "22 sessions logged" },
  { id: "resume", title: "Resume Grader & ATS", subtitle: "ATS scoring & rewrite tips", icon: FileText, completion: 30, accent: "amber", stat: "Last scan: 2 days ago" },
];

export const INITIAL_AGENDA = [
  { id: "agenda-1", time: "10:30 AM", day: "Today", title: "Mock Technical — Backend", withWho: "Priya S.", type: "Technical", avatarColor: "bg-indigo-500", done: false, date: getIsoDate(0) },
  { id: "agenda-2", time: "2:00 PM", day: "Today", title: "Resume Review Sync", withWho: "Alex M.", type: "Career", avatarColor: "bg-amber-500", done: false, date: getIsoDate(0) },
  { id: "agenda-3", time: "4:15 PM", day: "Tomorrow", title: "System Design Practice", withWho: "Karan R.", type: "System Design", avatarColor: "bg-purple-500", done: false, date: getIsoDate(1) },
];

export const INITIAL_CALENDAR_EVENTS = INITIAL_AGENDA.reduce((acc, item, i) => {
  const { id, day, done, date, ...rest } = item;
  acc[date] = [...(acc[date] || []), { id: `cal-init-${i + 1}`, ...rest }];
  return acc;
}, {});

export const DEFAULT_PROFILE = {
  name: "Deepanshu Arora",
  headline: "Senior Full-Stack Engineer",
  targetCompany: "Meta",
  targetLevel: "L5 - Senior Software Engineer",
  bio: "Preparing for Tier-1 engineering interview loops. Focusing on distributed systems scalability, graph traversal patterns, and behavioral STAR stories.",
  github: "github.com/deepanshu-dev",
  linkedin: "linkedin.com/in/deepanshu-arora",
  avatarGradient: "linear-gradient(135deg, #fb923c, #ec4899)",
  skills: ["React 18", "TypeScript", "Node.js", "System Design", "Dynamic Programming", "Python"],
  streakDays: 14,
  solvedCount: 142,
  rank: 42,
  readinessScore: 84
};

export const DAILY_PRACTICE_DATA = {
  currentStreak: 12,
  streakMilestone: 30,
  today: {
    questionsCount: 6,
    goalQuestions: 5,
    timeSpentMinutes: 105,
    timeGoalMinutes: 90,
    categories: [
      { name: "Algorithms (Sliding Window & DP)", count: 3, time: "55m" },
      { name: "System Design (Rate Limiter)", count: 1, time: "25m" },
      { name: "Databases (SQL N-th Salary)", count: 1, time: "15m" },
      { name: "Behavioral (STAR Method)", count: 1, time: "10m" }
    ]
  },
  weekly: {
    totalQuestions: 38,
    totalTimeMinutes: 680,
    avgTimePerQuestion: "17.8 min",
    days: [
      { day: "Mon", date: "Aug 12", questions: 5, time: "1h 20m", minutes: 80, completed: true },
      { day: "Tue", date: "Aug 13", questions: 6, time: "1h 45m", minutes: 105, completed: true, isToday: true },
      { day: "Wed", date: "Aug 14", questions: 4, time: "1h 10m", minutes: 70, completed: true },
      { day: "Thu", date: "Aug 15", questions: 7, time: "2h 05m", minutes: 125, completed: true },
      { day: "Fri", date: "Aug 16", questions: 5, time: "1h 30m", minutes: 90, completed: true },
      { day: "Sat", date: "Aug 17", questions: 6, time: "1h 50m", minutes: 110, completed: true },
      { day: "Sun", date: "Aug 18", questions: 5, time: "1h 40m", minutes: 100, completed: true }
    ],
    difficultyBreakdown: {
      easy: { count: 14, label: "Easy", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
      medium: { count: 19, label: "Medium", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
      hard: { count: 5, label: "Hard", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" }
    }
  }
};
