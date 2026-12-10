import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  XCircle,
  Award,
  Sparkles,
  Clock,
  HelpCircle,
  Play,
  RotateCcw,
  BookOpen,
  FileText,
  BarChart3,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Check,
  AlertCircle,
  Send
} from "lucide-react";
import { apiRequest } from "./apiClient";
import "./AptitudeView.css";

const APTITUDE_QUESTIONS = [
  {
    id: 1,
    category: "Quantitative Ability",
    question: "A train running at 72 km/hr crosses a platform 160m long in 18 seconds. What is the length of the train in meters?",
    options: ["200m", "240m", "180m", "320m"],
    correctIndex: 0,
    explanation: "Speed in m/s = 72 * (5/18) = 20 m/s. Total distance crossed in 18s = 20 * 18 = 360m. Train length = Total distance - Platform length = 360 - 160 = 200m."
  },
  {
    id: 2,
    category: "Quantitative Ability",
    question: "A and B can complete a project in 15 days and 10 days respectively. They started the work together but A left after 2 days. In how many days will B finish the remaining work?",
    options: ["6 days", "6 2/3 days", "7 days", "8 days"],
    correctIndex: 1,
    explanation: "A's 1-day work = 1/15, B's 1-day work = 1/10.\nCombined 1-day work = 1/15 + 1/10 = 5/30 = 1/6.\nWork done in 2 days = 2 * (1/6) = 1/3.\nRemaining work = 1 - 1/3 = 2/3.\nTime taken by B to finish = (2/3) / (1/10) = 20/3 = 6 2/3 days."
  },
  {
    id: 3,
    category: "Quantitative Ability",
    question: "A bag contains 4 white, 5 red, and 6 blue balls. Three balls are drawn at random. What is the probability that they are of different colors?",
    options: ["24/91", "20/91", "12/91", "4/7"],
    correctIndex: 0,
    explanation: "Total balls = 4 + 5 + 6 = 15.\nTotal ways to choose 3 balls = 15C3 = (15 * 14 * 13) / (3 * 2 * 1) = 455.\nWays to draw one of each color = 4 * 5 * 6 = 120.\nProbability = 120 / 455 = 24 / 91."
  },
  {
    id: 4,
    category: "Quantitative Ability",
    question: "A dealer sells an item at a profit of 20%. If he had bought it at 10% less and sold it for $18 less, he would have gained 25%. What is the cost price of the item?",
    options: ["$200", "$240", "$280", "$320"],
    correctIndex: 1,
    explanation: "Let original CP = 100x. Original SP = 120x.\nNew CP = 90x.\nNew SP at 25% profit = 90x * 1.25 = 112.5x.\nDifference in SP = 120x - 112.5x = 7.5x.\nGiven 7.5x = $18 => x = 2.4.\nOriginal CP = 100x = 100 * 2.4 = $240."
  },
  {
    id: 5,
    category: "Logical Reasoning",
    question: "Find the next term in the sequence: 3, 7, 15, 31, 63, ?",
    options: ["127", "125", "128", "129"],
    correctIndex: 0,
    explanation: "The pattern is (x * 2) + 1. Specifically:\n7 = (3 * 2) + 1\n15 = (7 * 2) + 1\n31 = (15 * 2) + 1\n63 = (31 * 2) + 1\nNext term = (63 * 2) + 1 = 127."
  },
  {
    id: 6,
    category: "Logical Reasoning",
    question: "Pointing to a photograph, Rohit said, 'She is the mother of my father's only granddaughter'. How is the woman in the photograph related to Rohit?",
    options: ["Sister", "Mother", "Wife", "Aunt"],
    correctIndex: 2,
    explanation: "Rohit's father's only granddaughter refers to Rohit's daughter (assuming Rohit is an only son). The mother of Rohit's daughter is Rohit's wife."
  },
  {
    id: 7,
    category: "Logical Reasoning",
    question: "Statements:\nI. All mangoes are golden.\nII. No golden things are sour.\n\nConclusions:\n1. No mangoes are sour.\n2. Some golden things are mangoes.",
    options: [
      "Only conclusion 1 follows",
      "Only conclusion 2 follows",
      "Both conclusions 1 and 2 follow",
      "Neither conclusion follows"
    ],
    correctIndex: 2,
    explanation: "All mangoes are subset of golden. No golden is sour, so no mango can be sour. Thus, conclusion 1 follows. Since all mangoes are golden, some golden items must be mangoes. Thus, conclusion 2 also follows."
  },
  {
    id: 8,
    category: "Logical Reasoning",
    question: "If in a certain code language, STABLE is coded as TUBCMF, how is TARGET written in that code?",
    options: ["UDUIHV", "UBSHFU", "UBUHFS", "UCSHGU"],
    correctIndex: 1,
    explanation: "The coding pattern is +1 for each letter:\nS(+1)->T, T(+1)->U, A(+1)->B, B(+1)->C, L(+1)->M, E(+1)->F.\nApplying this to TARGET:\nT(+1)->U, A(+1)->B, R(+1)->S, G(+1)->H, E(+1)->F, T(+1)->U.\nResult = UBSHFU."
  },
  {
    id: 9,
    category: "Data Interpretation",
    question: "If a company's revenue increased by 25% in Year 1 and decreased by 20% in Year 2, what is the net percentage change in revenue over 2 years?",
    options: ["0%", "+5%", "-5%", "+2%"],
    correctIndex: 0,
    explanation: "Let original revenue = 100.\nYear 1 revenue = 100 * 1.25 = 125.\nYear 2 revenue = 125 * 0.80 = 100.\nNet change = 0%."
  },
  {
    id: 10,
    category: "Quantitative Ability",
    question: "A sum of money at simple interest amounts to $815 in 3 years and to $854 in 4 years. What is the principal sum?",
    options: ["$650", "$690", "$698", "$700"],
    correctIndex: 2,
    explanation: "Simple Interest for 1 year = $854 - $815 = $39.\nSimple Interest for 3 years = 39 * 3 = $117.\nPrincipal = Amount in 3 years - 3-year SI = 815 - 117 = $698."
  },
  {
    id: 11,
    category: "Quantitative Ability",
    question: "Two pipes A and B can fill a tank in 20 minutes and 30 minutes respectively. If both pipes are opened together, how long will it take to fill the tank?",
    options: ["10 minutes", "12 minutes", "15 minutes", "25 minutes"],
    correctIndex: 1,
    explanation: "Part filled by A in 1 min = 1/20.\nPart filled by B in 1 min = 1/30.\nCombined rate = 1/20 + 1/30 = (3 + 2)/60 = 5/60 = 1/12.\nTotal time to fill = 12 minutes."
  },
  {
    id: 12,
    category: "Quantitative Ability",
    question: "The ratio of the present ages of P and Q is 3 : 4. After 6 years, the ratio of their ages becomes 4 : 5. What is P's present age?",
    options: ["15 years", "18 years", "21 years", "24 years"],
    correctIndex: 1,
    explanation: "Let present ages of P and Q be 3x and 4x.\n(3x + 6) / (4x + 6) = 4 / 5\n5(3x + 6) = 4(4x + 6) => 15x + 30 = 16x + 24 => x = 6.\nP's present age = 3x = 18 years."
  },
  {
    id: 13,
    category: "Quantitative Ability",
    question: "A boat travels 24 km upstream in 6 hours and 20 km downstream in 4 hours. What is the speed of the boat in still water?",
    options: ["4.5 km/hr", "5.0 km/hr", "3.5 km/hr", "4.0 km/hr"],
    correctIndex: 0,
    explanation: "Upstream speed = 24 / 6 = 4 km/hr.\nDownstream speed = 20 / 4 = 5 km/hr.\nSpeed in still water = (4 + 5) / 2 = 4.5 km/hr."
  },
  {
    id: 14,
    category: "Logical Reasoning",
    question: "A person walks 5 km North, then turns right and walks 3 km, then turns right again and walks 5 km. How far and in which direction is he from the starting point?",
    options: ["3 km West", "5 km East", "3 km East", "8 km North"],
    correctIndex: 2,
    explanation: "Walking 5 km North, turning right (East) for 3 km, and turning right (South) for 5 km cancels the North-South movement.\nThe final position is 3 km East of the starting point."
  },
  {
    id: 15,
    category: "Logical Reasoning",
    question: "In a row of 40 students, Riya is 13th from the left end. What is her position from the right end?",
    options: ["27th", "28th", "29th", "26th"],
    correctIndex: 1,
    explanation: "Position from right = Total students - Position from left + 1\n= 40 - 13 + 1 = 28th."
  },
  {
    id: 16,
    category: "Logical Reasoning",
    question: "Find the odd one out from the following number pairs: 16:4, 25:5, 36:6, 48:7.",
    options: ["16:4", "25:5", "36:6", "48:7"],
    correctIndex: 3,
    explanation: "Each pair follows the pattern n² : n (4²=16, 5²=25, 6²=36).\nFor 7, 7² = 49, not 48. Hence 48:7 is the odd one out."
  },
  {
    id: 17,
    category: "Logical Reasoning",
    question: "At what angle are the hands of a clock inclined at 3:30?",
    options: ["60°", "75°", "90°", "105°"],
    correctIndex: 1,
    explanation: "Hour hand angle at 3:30 = (3 * 30°) + (30 * 0.5°) = 90° + 15° = 105°.\nMinute hand angle at 30 min = 30 * 6° = 180°.\nAngle between hands = |180° - 105°| = 75°."
  },
  {
    id: 18,
    category: "Data Interpretation",
    question: "A SaaS platform recorded 200,000 active users in Q1, 250,000 in Q2, 300,000 in Q3, and 360,000 in Q4. What is the percentage growth in active users from Q1 to Q4?",
    options: ["60%", "75%", "80%", "85%"],
    correctIndex: 2,
    explanation: "Growth = 360,000 - 200,000 = 160,000.\nPercentage growth = (160,000 / 200,000) * 100 = 80%."
  },
  {
    id: 19,
    category: "Data Interpretation",
    question: "Monthly cloud infrastructure costs across 4 services are: Compute $4,200, Database $2,800, Storage $1,500, and Networking $1,500. What percentage of the total budget is spent on Compute?",
    options: ["38%", "40%", "42%", "45%"],
    correctIndex: 2,
    explanation: "Total cost = 4,200 + 2,800 + 1,500 + 1,500 = $10,000.\nCompute share = (4,200 / 10,000) * 100 = 42%."
  },
  {
    id: 20,
    category: "Data Interpretation",
    question: "An e-commerce API handles 12,000 requests per minute: 75% are GET, 20% are POST, and the rest are DELETE. How many DELETE requests occur per minute?",
    options: ["480", "600", "720", "1,200"],
    correctIndex: 1,
    explanation: "DELETE percentage = 100% - (75% + 20%) = 5%.\nDELETE requests/min = 5% of 12,000 = 0.05 * 12,000 = 600."
  },
  {
    id: 21,
    category: "Data Interpretation",
    question: "An engineering team closed 18, 22, 25, 19, and 26 tickets across 5 sprints. What is the average number of tickets closed per sprint?",
    options: ["20", "21", "22", "23"],
    correctIndex: 2,
    explanation: "Total tickets = 18 + 22 + 25 + 19 + 26 = 110.\nAverage per sprint = 110 / 5 = 22."
  },
  {
    id: 22,
    category: "Data Interpretation",
    question: "In a pie chart (360°) representing 1,800 job applicants, Frontend takes 108°, Backend takes 144°, and Data takes the remainder. How many candidates applied for Data roles?",
    options: ["450", "520", "540", "720"],
    correctIndex: 2,
    explanation: "Data sector angle = 360° - (108° + 144°) = 108°.\nData applicants = (108 / 360) * 1,800 = 0.3 * 1,800 = 540."
  },
  {
    id: 23,
    category: "Data Interpretation",
    question: "Latency readings (in ms) for 5 API endpoints are 40, 55, 60, 75, and 120. By how much does the mean latency exceed the median latency?",
    options: ["5 ms", "10 ms", "15 ms", "20 ms"],
    correctIndex: 1,
    explanation: "Mean = (40 + 55 + 60 + 75 + 120) / 5 = 350 / 5 = 70 ms.\nMedian (middle sorted value) = 60 ms.\nDifference = 70 - 60 = 10 ms."
  },
  {
    id: 24,
    category: "Data Interpretation",
    question: "A company's expenses in 2024 were $400k and profit was 25% of expenses. In 2025, expenses rose by 10% and revenue rose by 20%. What was the profit in 2025?",
    options: ["$140k", "$150k", "$160k", "$180k"],
    correctIndex: 2,
    explanation: "2024 profit = 25% of $400k = $100k, so 2024 revenue = $500k.\n2025 expenses = $400k * 1.10 = $440k.\n2025 revenue = $500k * 1.20 = $600k.\n2025 profit = $600k - $440k = $160k."
  }
];

export default function AptitudeView({ onBackToDashboard }) {
  const [viewState, setViewState] = useState("dashboard"); 
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [quizMode, setQuizMode] = useState("practice"); 
  
  const [userAnswers, setUserAnswers] = useState({});
  const [submittedAnswers, setSubmittedAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [markedQuestions, setMarkedQuestions] = useState([]);
  const [visitedQuestions, setVisitedQuestions] = useState([]);
  const [isReviewPhase, setIsReviewPhase] = useState(false);
  const [reviewedMarkedIds, setReviewedMarkedIds] = useState([]);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  
  
  const [timeLeft, setTimeLeft] = useState(60);
  const [timeSpent, setTimeSpent] = useState(0);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadText, setScratchpadText] = useState("");
  const [overallAttempts, setOverallAttempts] = useState([]);

  
  useEffect(() => {
    const saved = localStorage.getItem("prepos_aptitude_attempts");
    if (saved) {
      try {
        setOverallAttempts(JSON.parse(saved));
      } catch (e) {}
    }

    apiRequest("/api/aptitude/attempts")
      .then((data) => {
        if (Array.isArray(data.attempts) && data.attempts.length > 0) {
          setOverallAttempts(data.attempts);
          localStorage.setItem("prepos_aptitude_attempts", JSON.stringify(data.attempts));
        }
      })
      .catch(() => {});
  }, []);

  
  const filteredQuestions = [];
  for (let i = 0; i < APTITUDE_QUESTIONS.length; i++) {
    const q = APTITUDE_QUESTIONS[i];
    if (selectedCategory === "All" || q.category === selectedCategory) {
      filteredQuestions.push(q);
    }
  }

  const activeQuestion = filteredQuestions[currentQuestionIndex] || null;

  
  useEffect(() => {
    let interval = null;
    if (viewState === "quiz" && !showSubmitConfirm) {
      interval = setInterval(function() {
        setTimeSpent((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (interval !== null) {
        clearInterval(interval);
      }
    };
  }, [viewState, showSubmitConfirm]);

  useEffect(() => {
    if (viewState !== "quiz" || quizMode !== "test" || showSubmitConfirm) return;
    setTimeLeft(60);
    const interval = setInterval(function() {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [viewState, currentQuestionIndex, quizMode, filteredQuestions.length, isReviewPhase, showSubmitConfirm]);

  useEffect(() => {
    if (viewState === "quiz" && quizMode === "test" && timeLeft === 0 && !showSubmitConfirm) {
      handleNextQuestion();
    }
  }, [timeLeft, viewState, quizMode, showSubmitConfirm]);

  const markVisited = function(questionId) {
    if (questionId === undefined) return;
    setVisitedQuestions((prev) => (prev.includes(questionId) ? prev : [...prev, questionId]));
  };

  const goToQuestion = function(index, options = {}) {
    if (index < 0 || index >= filteredQuestions.length) return;
    const target = filteredQuestions[index];
    setCurrentQuestionIndex(index);
    markVisited(target.id);
    setTimeLeft(60);
    if (!options.keepReviewPhase) {
      setIsReviewPhase(false);
    }
  };

  const handleStartQuiz = function() {
    setUserAnswers({});
    setSubmittedAnswers({});
    setCurrentQuestionIndex(0);
    setMarkedQuestions([]);
    setVisitedQuestions(filteredQuestions[0] ? [filteredQuestions[0].id] : []);
    setIsReviewPhase(false);
    setReviewedMarkedIds([]);
    setShowSubmitConfirm(false);
    setTimeLeft(60);
    setTimeSpent(0);
    setViewState("quiz");
  };

  const handleSelectOption = function(idx) {
    if (!activeQuestion) return;
    const nextAnswers = { ...userAnswers };
    nextAnswers[activeQuestion.id] = idx;
    setUserAnswers(nextAnswers);
  };

  const handleClearOption = function() {
    if (!activeQuestion) return;
    if (quizMode === "practice" && submittedAnswers[activeQuestion.id]) return;
    setUserAnswers((prev) => {
      const next = { ...prev };
      delete next[activeQuestion.id];
      return next;
    });
  };

  const handleSubmitPracticeAnswer = function() {
    if (!activeQuestion) return;
    const nextSubmitted = { ...submittedAnswers };
    nextSubmitted[activeQuestion.id] = true;
    setSubmittedAnswers(nextSubmitted);
  };

  const handleToggleMark = function() {
    if (!activeQuestion) return;
    const questionId = activeQuestion.id;
    setMarkedQuestions((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]
    );
  };

  const handleStartMarkedReview = function() {
    const firstMarkedIndex = filteredQuestions.findIndex((q) => markedQuestions.includes(q.id));
    if (firstMarkedIndex === -1) return;
    const firstId = filteredQuestions[firstMarkedIndex].id;
    setIsReviewPhase(true);
    setReviewedMarkedIds([firstId]);
    setShowSubmitConfirm(false);
    goToQuestion(firstMarkedIndex, { keepReviewPhase: true });
  };

  const handleNextQuestion = function() {
    if (!isReviewPhase) {
      if (currentQuestionIndex + 1 < filteredQuestions.length) {
        goToQuestion(currentQuestionIndex + 1);
      } else if (markedQuestions.length > 0) {
        handleStartMarkedReview();
      } else {
        setTimeLeft(60);
        setShowSubmitConfirm(true);
      }
      return;
    }

    const nextMarkedIndex = filteredQuestions.findIndex(
      (q) =>
        markedQuestions.includes(q.id) &&
        q.id !== activeQuestion?.id &&
        !reviewedMarkedIds.includes(q.id)
    );

    if (nextMarkedIndex !== -1) {
      const nextId = filteredQuestions[nextMarkedIndex].id;
      setReviewedMarkedIds((prev) => [...prev, nextId]);
      goToQuestion(nextMarkedIndex, { keepReviewPhase: true });
    } else {
      setTimeLeft(60);
      setShowSubmitConfirm(true);
    }
  };

  const handleFinishQuiz = function() {
    setShowSubmitConfirm(false);
    setIsReviewPhase(false);
    setViewState("results");
    
    
    let score = 0;
    for (let i = 0; i < filteredQuestions.length; i++) {
      const q = filteredQuestions[i];
      if (userAnswers[q.id] === q.correctIndex) {
        score = score + 1;
      }
    }

    const newAttempt = {
      category: selectedCategory,
      mode: quizMode,
      score: score,
      total: filteredQuestions.length,
      timeTaken: timeSpent,
      date: new Date().toLocaleDateString()
    };

    const updatedAttempts = [newAttempt, ...overallAttempts].slice(0, 10);
    setOverallAttempts(updatedAttempts);
    localStorage.setItem("prepos_aptitude_attempts", JSON.stringify(updatedAttempts));

    apiRequest("/api/aptitude/attempts", {
      method: "POST",
      body: JSON.stringify(newAttempt)
    })
      .then((data) => {
        if (Array.isArray(data.attempts)) {
          setOverallAttempts(data.attempts);
          localStorage.setItem("prepos_aptitude_attempts", JSON.stringify(data.attempts));
        }
      })
      .catch(() => {});
  };

  
  let totalCorrect = 0;
  for (let i = 0; i < filteredQuestions.length; i++) {
    const q = filteredQuestions[i];
    if (userAnswers[q.id] === q.correctIndex) {
      totalCorrect = totalCorrect + 1;
    }
  }

  let accuracy = 0;
  if (filteredQuestions.length > 0) {
    accuracy = Math.round((totalCorrect / filteredQuestions.length) * 100);
  }

  const formatTime = function(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    let mStr = m.toString();
    if (mStr.length < 2) {
      mStr = "0" + mStr;
    }
    let sStr = s.toString();
    if (sStr.length < 2) {
      sStr = "0" + sStr;
    }
    return mStr + ":" + sStr;
  };

  
  const getQuestionStatus = function(questionId) {
    const isVisited = visitedQuestions.includes(questionId);
    if (!isVisited) return "not-visited";
    const isAnswered = userAnswers[questionId] !== undefined;
    const isMarked = markedQuestions.includes(questionId);
    if (isAnswered && isMarked) return "answered-marked";
    if (!isAnswered && isMarked) return "marked";
    if (isAnswered) return "answered";
    return "not-answered";
  };

  const statusCounts = filteredQuestions.reduce(
    (acc, q) => {
      const status = getQuestionStatus(q.id);
      if (status === "answered") acc.answered += 1;
      else if (status === "not-answered") acc.notAnswered += 1;
      else if (status === "marked") acc.marked += 1;
      else if (status === "answered-marked") acc.answeredMarked += 1;
      else acc.notVisited += 1;
      return acc;
    },
    { answered: 0, notAnswered: 0, marked: 0, answeredMarked: 0, notVisited: 0 }
  );

  const markedQuestionIndices = filteredQuestions
    .map((q, idx) => ({ q, idx }))
    .filter(({ q }) => markedQuestions.includes(q.id));

  const isAtEndOfExam =
    (!isReviewPhase &&
      currentQuestionIndex + 1 >= filteredQuestions.length &&
      markedQuestions.length === 0) ||
    (isReviewPhase &&
      !filteredQuestions.some(
        (q) =>
          markedQuestions.includes(q.id) &&
          q.id !== activeQuestion?.id &&
          !reviewedMarkedIds.includes(q.id)
      ));

  let totalQuestionsCount = APTITUDE_QUESTIONS.length;
  let quantQuestionsCount = 0;
  let logicalQuestionsCount = 0;
  let dataQuestionsCount = 0;
  for (let i = 0; i < APTITUDE_QUESTIONS.length; i++) {
    const q = APTITUDE_QUESTIONS[i];
    if (q.category === "Quantitative Ability") {
      quantQuestionsCount = quantQuestionsCount + 1;
    }
    if (q.category === "Logical Reasoning") {
      logicalQuestionsCount = logicalQuestionsCount + 1;
    }
    if (q.category === "Data Interpretation") {
      dataQuestionsCount = dataQuestionsCount + 1;
    }
  }

  const categoriesList = [
    { id: "All", label: "All Topics Combined", desc: "Comprehensive mix of quant, logic, and metrics", count: totalQuestionsCount },
    { id: "Quantitative Ability", label: "Quantitative Ability", desc: "Speed, work time, ratios, profit calculations", count: quantQuestionsCount },
    { id: "Logical Reasoning", label: "Logical Reasoning", desc: "Sequences, relations, syllogisms, and patterns", count: logicalQuestionsCount },
    { id: "Data Interpretation", label: "Data Interpretation", desc: "Pie charts, business growth tables, graphs", count: dataQuestionsCount }
  ];

  return (
    <div className="aptitude-container">
      
      <header className="aptitude-header">
        <div className="aptitude-header-left">
          <button
            onClick={function() {
              if (viewState !== "dashboard") {
                setViewState("dashboard");
              } else {
                onBackToDashboard();
              }
            }}
            className="aptitude-back-btn"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {viewState === "dashboard" ? "Dashboard" : "Back to Setup"}
          </button>
          <span className="aptitude-header-divider">/</span>
          <div className="aptitude-header-title">
            <div className="q-solve-btn" style={{ padding: "0.25rem 0.5rem", borderRadius: "0.375rem", backgroundColor: "var(--emerald-bg)", color: "var(--emerald-accent)", borderColor: "var(--emerald-border)" }}>
              <Brain className="h-4 w-4" />
            </div>
            <span>Aptitude & Logical Suite</span>
          </div>
        </div>

        {viewState === "quiz" && (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {quizMode === "test" && (
              <div className="popover-header-badge" style={{ color: "var(--rose-accent)", backgroundColor: "var(--rose-bg)", borderColor: "var(--rose-border)", display: "flex", gap: "0.25rem" }}>
                <Clock className="h-3.5 w-3.5 animate-pulse" />
                <span>Timer: {timeLeft}s</span>
              </div>
            )}
            <span style={{ fontSize: "11px", fontFamily: "var(--font-mono)", color: "var(--text-secondary)" }}>
              Session Time: <strong style={{ color: "#fff" }}>{formatTime(timeSpent)}</strong>
            </span>
            <button
              onClick={function() { setScratchpadOpen(!scratchpadOpen); }}
              className="sandbox-back-btn"
              style={{ display: "inline-flex", gap: "0.25rem" }}
            >
              <Calculator className="h-3.5 w-3.5" /> Notepad
            </button>
          </div>
        )}
      </header>

      
      <main className="aptitude-main">
        <div className="aptitude-layout-split">
          
          <div className="aptitude-layout-left">
            
            {viewState === "dashboard" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div className="aptitude-banner">
                  <span className="courses-banner-tag" style={{ color: "var(--emerald-accent)", backgroundColor: "var(--emerald-bg)", borderColor: "var(--emerald-border)" }}>Aptitude Assessment Center</span>
                  <h2 className="courses-banner-title">Upgrade Your Logical Thinking</h2>
                  <p className="courses-banner-desc">
                    Prepare for technical coding interviews, HR aptitude rounds, and system scaling mathematics with our premium interactive mocks.
                  </p>
                </div>

                <div className="sysdesign-nodes-grid" style={{ gridTemplateColumns: "1fr" }}>
                  <div className="aptitude-card">
                    <h3 className="aptitude-card-header">Configure Assessment Plan</h3>

                    
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <label className="resume-field-lbl">Select Topic Category</label>
                      <div className="sysdesign-nodes-grid" style={{ gap: "0.75rem" }}>
                        {categoriesList.map(function(cat) {
                          return (
                            <button
                              key={cat.id}
                              onClick={function() { setSelectedCategory(cat.id); }}
                              className={`aptitude-select-btn ${selectedCategory === cat.id ? "active emerald" : ""}`}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                                <span style={{ fontSize: "13px", fontWeight: "bold", color: "#fff" }}>{cat.label}</span>
                                <span className="q-api-badge" style={{ backgroundColor: "rgba(255,255,255,0.03)" }}>{cat.count} Questions</span>
                              </div>
                              <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "0.25rem", margin: 0 }}>{cat.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <label className="resume-field-lbl">Select Practice Mode</label>
                      <div className="sysdesign-nodes-grid" style={{ gap: "0.75rem" }}>
                        <button
                          onClick={function() { setQuizMode("practice"); }}
                          className={`aptitude-select-btn ${quizMode === "practice" ? "active indigo" : ""}`}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                            <BookOpen className="h-4 w-4 text-indigo-400" />
                            <span style={{ fontSize: "13px", fontWeight: "bold", color: "#fff" }}>Practice Mode</span>
                          </div>
                          <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "0.25rem", margin: 0 }}>No timer. Instant step-by-step math solutions after answering.</p>
                        </button>

                        <button
                          onClick={function() { setQuizMode("test"); }}
                          className={`aptitude-select-btn ${quizMode === "test" ? "active emerald" : ""}`}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                            <Clock className="h-4 w-4 text-rose-400" />
                            <span style={{ fontSize: "13px", fontWeight: "bold", color: "#fff" }}>Timed Simulator</span>
                          </div>
                          <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "0.25rem", margin: 0 }}>60s per-question timer. Review final scores and details at the end.</p>
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={handleStartQuiz}
                      className="sysdesign-audit-btn"
                      style={{ marginTop: "1rem", backgroundColor: "var(--emerald-accent)", borderColor: "var(--emerald-border)", color: "#000" }}
                    >
                      <Play className="h-4 w-4" fill="currentColor" /> Begin Practice Session
                    </button>
                  </div>
                </div>
              </div>
            )}

            
            {viewState === "quiz" && activeQuestion && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="practice-streak-card aptitude-question-topbar">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <span className="q-api-badge" style={{ backgroundColor: "var(--emerald-bg)", color: "var(--emerald-accent)", borderColor: "var(--emerald-border)" }}>{activeQuestion.category}</span>
                    {markedQuestions.includes(activeQuestion.id) && (
                      <span
                        className="q-api-badge"
                        style={
                          userAnswers[activeQuestion.id] !== undefined
                            ? { backgroundColor: "var(--orange-bg)", color: "var(--orange-accent)", borderColor: "var(--orange-border)" }
                            : { backgroundColor: "var(--purple-bg)", color: "var(--purple-accent)", borderColor: "var(--purple-border)" }
                        }
                      >
                        {userAnswers[activeQuestion.id] !== undefined ? "Answered & Marked" : "Marked for Review"}
                      </span>
                    )}
                    {isReviewPhase && (
                      <span className="q-api-badge" style={{ backgroundColor: "var(--indigo-bg)", color: "var(--indigo-accent)", borderColor: "var(--indigo-border)" }}>
                        Final Review Queue
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    {currentQuestionIndex > 0 && !isReviewPhase && (
                      <button
                        type="button"
                        onClick={() => goToQuestion(currentQuestionIndex - 1)}
                        className="aptitude-prev-btn"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Prev
                      </button>
                    )}
                    <span className="ide-example-label">Question {currentQuestionIndex + 1} of {filteredQuestions.length}</span>
                  </div>
                </div>

                {isReviewPhase && (
                  <div className="aptitude-review-banner">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <Bookmark className="h-4 w-4" style={{ color: "var(--purple-accent)" }} />
                      <span>
                        Reviewing marked questions before submission ({markedQuestionIndices.length} marked remaining).
                      </span>
                    </div>
                    <div className="aptitude-review-chips">
                      {markedQuestionIndices.map(({ q, idx }) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => goToQuestion(idx, { keepReviewPhase: true })}
                          className={`aptitude-review-chip ${idx === currentQuestionIndex ? "active" : ""}`}
                        >
                          Q{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="practice-streak-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  <div>
                    <span className="ide-example-label" style={{ fontSize: "9px" }}>PROBLEM STATEMENT</span>
                    <h3 style={{ fontSize: "1.125rem", fontWeight: "bold", color: "#fff", marginTop: "0.25rem", lineHeight: "1.6" }}>{activeQuestion.question}</h3>
                  </div>

                  <div className="sysdesign-nodes-grid" style={{ gap: "0.75rem" }}>
                    {activeQuestion.options.map(function(opt, idx) {
                      const isSelected = userAnswers[activeQuestion.id] === idx;
                      const hasSubmitted = submittedAnswers[activeQuestion.id];
                      const isCorrect = idx === activeQuestion.correctIndex;

                      let btnBorderColor = "var(--panel-border)";
                      let btnBg = "rgba(255,255,255,0.02)";

                      if (isSelected) {
                        btnBorderColor = "var(--indigo-border)";
                        btnBg = "rgba(99,102,241,0.15)";
                      }

                      if (quizMode === "practice" && hasSubmitted) {
                        if (isCorrect) {
                          btnBorderColor = "var(--emerald-border)";
                          btnBg = "var(--emerald-bg)";
                        } else if (isSelected) {
                          btnBorderColor = "var(--rose-border)";
                          btnBg = "var(--rose-bg)";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={function() { handleSelectOption(idx); }}
                          disabled={quizMode === "practice" && hasSubmitted}
                          className="table-row-item"
                          style={{
                            padding: "1rem",
                            border: `1px solid ${btnBorderColor}`,
                            backgroundColor: btnBg,
                            borderRadius: "0.75rem",
                            cursor: "pointer",
                            gridTemplateColumns: "1fr"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
                            <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)", marginRight: "0.75rem" }}>{String.fromCharCode(65 + idx)}.</span>
                            <span style={{ fontSize: "12px", color: "#fff", flex: 1, textAlign: "left" }}>{opt}</span>
                            {quizMode === "practice" && hasSubmitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {quizMode === "practice" && submittedAnswers[activeQuestion.id] && (
                    <div className="behavioral-rewrite-panel" style={{ padding: "1rem" }}>
                      <span className="behavioral-rewrite-header" style={{ color: "var(--emerald-accent)" }}>
                        <Sparkles className="h-4 w-4" /> Explanation:
                      </span>
                      <p className="ide-desc-text" style={{ fontSize: "11px", marginTop: "0.25rem" }}>{activeQuestion.explanation}</p>
                    </div>
                  )}

                  <div className="aptitude-action-bar">
                    <div className="aptitude-primary-actions">
                      <button
                        type="button"
                        onClick={handleToggleMark}
                        className={`aptitude-mark-btn ${markedQuestions.includes(activeQuestion.id) ? "marked" : ""}`}
                      >
                        <Bookmark className="h-4 w-4" />
                        {markedQuestions.includes(activeQuestion.id) ? "Remove Review Mark" : "Mark for Review"}
                      </button>

                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="sysdesign-audit-btn aptitude-next-btn"
                      >
                        Next Question
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="aptitude-secondary-actions">
                      {userAnswers[activeQuestion.id] !== undefined && !(quizMode === "practice" && submittedAnswers[activeQuestion.id]) && (
                        <button
                          type="button"
                          onClick={handleClearOption}
                          className="aptitude-clear-btn"
                        >
                          Clear Answer
                        </button>
                      )}

                      {quizMode === "practice" && !submittedAnswers[activeQuestion.id] && (
                        <button
                          type="button"
                          onClick={handleSubmitPracticeAnswer}
                          disabled={userAnswers[activeQuestion.id] === undefined}
                          className="sysdesign-audit-btn"
                          style={{ backgroundColor: "var(--emerald-accent)", borderColor: "var(--emerald-border)", color: "#000" }}
                        >
                          Submit & Validate
                        </button>
                      )}

                      {isAtEndOfExam && (
                        <button
                          type="button"
                          onClick={() => setShowSubmitConfirm(true)}
                          className="aptitude-submit-test-btn"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Submit Test
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            
            {viewState === "results" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div className="practice-streak-card" style={{ padding: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span className="popover-header-badge" style={{ color: "var(--emerald-accent)", backgroundColor: "var(--emerald-bg)", borderColor: "var(--emerald-border)" }}>Assessment Completed</span>
                    <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#fff", marginTop: "0.5rem" }}>Assessment Report Card</h2>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <div className="streak-ring-container">
                      <span style={{ fontSize: "1.5rem", fontWeight: "bold", color: "var(--emerald-accent)" }}>{accuracy}%</span>
                    </div>
                    <div>
                      <span className="ide-example-label">ACCURACY</span>
                      <p style={{ color: "#fff", fontWeight: "bold", margin: 0 }}>{totalCorrect} / {filteredQuestions.length} Correct</p>
                    </div>
                  </div>
                </div>

                <div className="practice-streak-card" style={{ padding: "1rem" }}>
                  <h3 className="behavioral-rewrite-header" style={{ color: "var(--indigo-accent)", marginBottom: "0.75rem" }}>Question Diagnostics</h3>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {filteredQuestions.map(function(q, idx) {
                      const userSel = userAnswers[q.id];
                      const isCorrect = userSel === q.correctIndex;

                      return (
                        <div
                          key={q.id}
                          className="table-row-item"
                          style={{
                            padding: "1rem",
                            border: `1px solid ${isCorrect ? "var(--emerald-border)" : "var(--rose-border)"}`,
                            backgroundColor: isCorrect ? "var(--emerald-bg)" : "var(--rose-bg)",
                            borderRadius: "0.75rem",
                            gridTemplateColumns: "1fr",
                            gap: "0.5rem"
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                            <div>
                              <span className="ide-example-label">Question {idx + 1} · {q.category}</span>
                              <p style={{ fontSize: "12px", color: "#fff", fontWeight: "bold", margin: 0 }}>{q.question}</p>
                            </div>
                            <span className="q-api-badge" style={{ backgroundColor: isCorrect ? "var(--emerald-bg)" : "var(--rose-bg)" }}>
                              {isCorrect ? "Correct" : "Incorrect"}
                            </span>
                          </div>

                          <div className="behavioral-rewrite-panel" style={{ marginTop: "0.5rem" }}>
                            <span className="behavioral-rewrite-header" style={{ color: "var(--emerald-accent)" }}>Formula Explanation:</span>
                            <p className="ide-desc-text" style={{ fontSize: "11px", margin: 0 }}>{q.explanation}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
                  <button
                    onClick={function() { setViewState("dashboard"); }}
                    className="sandbox-back-btn"
                  >
                    Back to Setup
                  </button>
                  <button
                    onClick={handleStartQuiz}
                    className="sysdesign-audit-btn"
                  >
                    Retry Simulator
                  </button>
                </div>
              </div>
            )}
          </div>

          
          {viewState === "quiz" && (
            <aside className="aptitude-layout-right">
              <div className="aptitude-palette-card">
                <div className="aptitude-palette-header">
                  <span className="aptitude-palette-title">Question Navigator</span>
                  <span className="ide-example-label">{filteredQuestions.length} Questions</span>
                </div>

                <div className="aptitude-status-legend">
                  <div className="aptitude-legend-item">
                    <span className="aptitude-legend-dot answered" />
                    <span>Answered ({statusCounts.answered})</span>
                  </div>
                  <div className="aptitude-legend-item">
                    <span className="aptitude-legend-dot not-answered" />
                    <span>Not Answered ({statusCounts.notAnswered})</span>
                  </div>
                  <div className="aptitude-legend-item">
                    <span className="aptitude-legend-dot marked" />
                    <span>Marked ({statusCounts.marked})</span>
                  </div>
                  <div className="aptitude-legend-item">
                    <span className="aptitude-legend-dot answered-marked" />
                    <span>Ans &amp; Marked ({statusCounts.answeredMarked})</span>
                  </div>
                  <div className="aptitude-legend-item">
                    <span className="aptitude-legend-dot not-visited" />
                    <span>Not Visited ({statusCounts.notVisited})</span>
                  </div>
                </div>

                <div className="aptitude-palette-grid">
                  {filteredQuestions.map((q, idx) => {
                    const status = getQuestionStatus(q.id);
                    const isCurrent = idx === currentQuestionIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => goToQuestion(idx)}
                        className={`aptitude-palette-btn ${status} ${isCurrent ? "current" : ""}`}
                        title={`Question ${idx + 1}: ${status.replace("-", " ")}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                {markedQuestionIndices.length > 0 && (
                  <div className="aptitude-marked-queue">
                    <div className="aptitude-marked-queue-header">
                      <span>Marked for End Review ({markedQuestionIndices.length})</span>
                      <button
                        type="button"
                        onClick={handleStartMarkedReview}
                        className="aptitude-review-now-link"
                      >
                        Review Now
                      </button>
                    </div>
                    <div className="aptitude-review-chips">
                      {markedQuestionIndices.map(({ q, idx }) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => goToQuestion(idx, { keepReviewPhase: true })}
                          className={`aptitude-review-chip ${idx === currentQuestionIndex ? "active" : ""}`}
                        >
                          Q{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(true)}
                  className="aptitude-submit-test-btn full-width"
                >
                  <Send className="h-4 w-4" />
                  Submit Test
                </button>
              </div>

              {scratchpadOpen && (
                <div className="aptitude-notepad-card" style={{ marginTop: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--panel-border)", paddingBottom: "0.5rem" }}>
                    <span className="behavioral-rewrite-header" style={{ color: "var(--emerald-accent)" }}><Calculator className="h-4 w-4" /> Scratchpad</span>
                    <button
                      onClick={function() { setScratchpadOpen(false); }}
                      className="popover-header-badge"
                      style={{ border: "none", cursor: "pointer" }}
                    >
                      Close
                    </button>
                  </div>

                  <textarea
                    value={scratchpadText}
                    onChange={function(e) { setScratchpadText(e.target.value); }}
                    placeholder="Use this space for formulas..."
                    className="aptitude-notepad-textarea"
                  />

                  <button
                    onClick={function() { setScratchpadText(""); }}
                    className="ide-reset-btn"
                    style={{ border: "none", background: "none", fontSize: "10px", color: "var(--rose-accent)", alignSelf: "flex-end" }}
                  >
                    Clear Notes
                  </button>
                </div>
              )}
            </aside>
          )}
        </div>
      </main>

      {showSubmitConfirm && (
        <div className="aptitude-modal-overlay" onClick={() => setShowSubmitConfirm(false)}>
          <div className="aptitude-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="aptitude-modal-header">
              <div>
                <span className="popover-header-badge" style={{ color: "var(--emerald-accent)", backgroundColor: "var(--emerald-bg)", borderColor: "var(--emerald-border)" }}>
                  Final Examination Summary
                </span>
                <h3 className="aptitude-modal-title">Submit Aptitude Test?</h3>
              </div>
              <span className="ide-example-label">Time: {formatTime(timeSpent)}</span>
            </div>

            <div className="aptitude-modal-stats">
              <div className="aptitude-modal-stat answered">
                <span className="val">{statusCounts.answered}</span>
                <span className="lbl">Answered</span>
              </div>
              <div className="aptitude-modal-stat not-answered">
                <span className="val">{statusCounts.notAnswered}</span>
                <span className="lbl">Not Answered</span>
              </div>
              <div className="aptitude-modal-stat marked">
                <span className="val">{statusCounts.marked}</span>
                <span className="lbl">Marked</span>
              </div>
              <div className="aptitude-modal-stat answered-marked">
                <span className="val">{statusCounts.answeredMarked}</span>
                <span className="lbl">Ans &amp; Marked</span>
              </div>
              <div className="aptitude-modal-stat not-visited">
                <span className="val">{statusCounts.notVisited}</span>
                <span className="lbl">Not Visited</span>
              </div>
            </div>

            {(markedQuestionIndices.length > 0 || statusCounts.notAnswered > 0 || statusCounts.notVisited > 0) && (
              <div className="aptitude-modal-warning">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  {markedQuestionIndices.length > 0
                    ? `You still have ${markedQuestionIndices.length} question(s) marked for review. You can review them before submitting.`
                    : `You have ${statusCounts.notAnswered + statusCounts.notVisited} unanswered or unvisited question(s).`}
                </span>
              </div>
            )}

            <div className="aptitude-modal-actions">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="sandbox-back-btn"
              >
                Return to Test
              </button>

              {markedQuestionIndices.length > 0 && (
                <button
                  type="button"
                  onClick={handleStartMarkedReview}
                  className="aptitude-mark-btn marked"
                >
                  <Bookmark className="h-4 w-4" />
                  Review Marked ({markedQuestionIndices.length})
                </button>
              )}

              <button
                type="button"
                onClick={handleFinishQuiz}
                className="aptitude-submit-test-btn"
              >
                <Send className="h-4 w-4" />
                Confirm &amp; Submit Test
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
