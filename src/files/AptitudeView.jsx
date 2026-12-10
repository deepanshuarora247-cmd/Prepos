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
  },
  {
    id: 25,
    category: "Quantitative Ability",
    question: "What is the compound interest on $10,000 for 2 years at 10% per annum compounded annually?",
    options: ["$2,000", "$2,100", "$2,200", "$2,210"],
    correctIndex: 1,
    explanation: "Amount after 2 years = 10,000 * (1 + 0.10)² = 10,000 * 1.21 = $12,100.\nCompound Interest = $12,100 - $10,000 = $2,100."
  },
  {
    id: 26,
    category: "Quantitative Ability",
    question: "The average of 5 consecutive even numbers is 24. What is the largest of these numbers?",
    options: ["26", "28", "30", "32"],
    correctIndex: 1,
    explanation: "The average of 5 consecutive even numbers is the middle (3rd) number, which is 24.\nThe numbers are 20, 22, 24, 26, 28.\nThe largest number is 28."
  },
  {
    id: 27,
    category: "Quantitative Ability",
    question: "In how many different ways can the letters of the word 'LEADER' be arranged?",
    options: ["180", "360", "720", "120"],
    correctIndex: 1,
    explanation: "The word LEADER has 6 letters in total, with the letter E repeated 2 times.\nNumber of arrangements = 6! / 2! = 720 / 2 = 360."
  },
  {
    id: 28,
    category: "Quantitative Ability",
    question: "A 150 m long train passes a telegraph pole in 12 seconds. What is the speed of the train in km/hr?",
    options: ["40 km/hr", "45 km/hr", "50 km/hr", "54 km/hr"],
    correctIndex: 1,
    explanation: "Speed in m/s = 150 / 12 = 12.5 m/s.\nConvert to km/hr = 12.5 * (18 / 5) = 45 km/hr."
  },
  {
    id: 29,
    category: "Quantitative Ability",
    question: "A mixture of 40 liters contains milk and water in the ratio 3 : 1. How many liters of water must be added to make the ratio 2 : 1?",
    options: ["4 liters", "5 liters", "6 liters", "8 liters"],
    correctIndex: 1,
    explanation: "Initial milk = (3/4) * 40 = 30 L, and water = 10 L.\nLet x liters of water be added: 30 / (10 + x) = 2 / 1 => 30 = 20 + 2x => x = 5 liters."
  },
  {
    id: 30,
    category: "Quantitative Ability",
    question: "The LCM of two numbers is 180 and their HCF is 6. If one of the numbers is 30, what is the other number?",
    options: ["24", "30", "36", "42"],
    correctIndex: 2,
    explanation: "Product of two numbers = LCM * HCF.\nOther number = (180 * 6) / 30 = 1,080 / 30 = 36."
  },
  {
    id: 31,
    category: "Quantitative Ability",
    question: "A student scored 30% marks and failed by 15 marks. Another student scored 40% marks and got 35 marks more than the passing marks. What are the maximum marks?",
    options: ["400", "450", "500", "600"],
    correctIndex: 2,
    explanation: "Difference in percentage = 40% - 30% = 10%.\nDifference in marks = 35 - (-15) = 50 marks.\nSo 10% of max marks = 50 => Maximum marks = 500."
  },
  {
    id: 32,
    category: "Logical Reasoning",
    question: "Find the missing number in the series: 2, 6, 12, 20, 30, ?, 56.",
    options: ["40", "42", "44", "46"],
    correctIndex: 1,
    explanation: "The pattern follows n * (n + 1): 1*2=2, 2*3=6, 3*4=12, 4*5=20, 5*6=30, 6*7=42, 7*8=56.\nAlternatively, consecutive differences increase by 2 (+4, +6, +8, +10, +12). Missing term = 30 + 12 = 42."
  },
  {
    id: 33,
    category: "Logical Reasoning",
    question: "Look at the series: SCD, TEF, UGH, ?, WKL. What should replace the question mark?",
    options: ["CMN", "UJI", "VIJ", "IJT"],
    correctIndex: 2,
    explanation: "The 1st letter advances alphabetically: S, T, U, V, W.\nThe 2nd and 3rd letters follow consecutive pairs: CD, EF, GH, IJ, KL.\nCombining them gives VIJ."
  },
  {
    id: 34,
    category: "Logical Reasoning",
    question: "Pointing to a man, Priya said, 'His mother is the only daughter of my mother.' How is Priya related to the man?",
    options: ["Aunt", "Sister", "Mother", "Daughter"],
    correctIndex: 2,
    explanation: "The only daughter of Priya's mother is Priya herself.\nTherefore, Priya is the man's mother."
  },
  {
    id: 35,
    category: "Logical Reasoning",
    question: "Six friends A, B, C, D, E, and F sit in a row facing North. A is at the extreme left end. D sits to the immediate right of A. C sits between D and E, and B sits to the immediate right of E. Who sits at the extreme right end?",
    options: ["B", "D", "E", "F"],
    correctIndex: 3,
    explanation: "Placing them left to right: Position 1 = A, Position 2 = D (right of A). Since C is between D and E, Position 3 = C and Position 4 = E. B is right of E, so Position 5 = B. The only person left for Position 6 (extreme right) is F."
  },
  {
    id: 36,
    category: "Logical Reasoning",
    question: "Statements:\nI. Some servers are virtual.\nII. All virtual machines are scalable.\n\nConclusions:\n1. Some servers are scalable.\n2. All scalable systems are servers.",
    options: [
      "Only conclusion 1 follows",
      "Only conclusion 2 follows",
      "Both conclusions 1 and 2 follow",
      "Neither conclusion follows"
    ],
    correctIndex: 0,
    explanation: "Since some servers are virtual and all virtual machines are scalable, those servers must be scalable (Conclusion 1 follows). Conclusion 2 does not necessarily follow."
  },
  {
    id: 37,
    category: "Logical Reasoning",
    question: "If 'CLOUD' is coded as 'DMPVE', how is 'STACK' coded in the same language?",
    options: ["TUBDL", "TUBDK", "TVCEL", "SUBDL"],
    correctIndex: 0,
    explanation: "Each letter shifts forward by +1:\nS(+1)->T, T(+1)->U, A(+1)->B, C(+1)->D, K(+1)->L.\nResult = TUBDL."
  },
  {
    id: 38,
    category: "Logical Reasoning",
    question: "A clock shows 4:00 PM. Through how many degrees will the hour hand rotate by 9:30 PM on the same day?",
    options: ["150°", "160°", "165°", "180°"],
    correctIndex: 2,
    explanation: "Time elapsed from 4:00 PM to 9:30 PM = 5.5 hours.\nThe hour hand rotates 30° per hour.\nTotal rotation = 5.5 * 30° = 165°."
  },
  {
    id: 39,
    category: "Data Interpretation",
    question: "A product's monthly active users grew from 50,000 in January to 65,000 in February, and then dropped by 10% in March. How many active users were there in March?",
    options: ["55,500", "57,500", "58,500", "59,000"],
    correctIndex: 2,
    explanation: "February users = 65,000.\n10% drop = 65,000 * 0.10 = 6,500.\nMarch users = 65,000 - 6,500 = 58,500."
  },
  {
    id: 40,
    category: "Data Interpretation",
    question: "A database cluster processes 900,000 queries per day: 60% are read queries, 25% are write queries, and the rest are admin queries. What is the ratio of read queries to admin queries?",
    options: ["3 : 1", "4 : 1", "5 : 2", "12 : 5"],
    correctIndex: 1,
    explanation: "Admin queries share = 100% - (60% + 25%) = 15%.\nRatio of read to admin = 60% : 15% = 4 : 1."
  },
  {
    id: 41,
    category: "Data Interpretation",
    question: "Quarterly revenues (in $M) for a tech firm were: Q1 = 12, Q2 = 15, Q3 = 18, and Q4 = 27. What percentage of the total annual revenue was generated in Q4?",
    options: ["32.5%", "35.0%", "37.5%", "40.0%"],
    correctIndex: 2,
    explanation: "Total annual revenue = 12 + 15 + 18 + 27 = $72M.\nQ4 share = (27 / 72) * 100 = (3 / 8) * 100 = 37.5%."
  },
  {
    id: 42,
    category: "Data Interpretation",
    question: "Out of 2,000 candidates who took an online coding test, 55% passed Round 1, and 40% of those who passed Round 1 cleared Round 2. How many candidates cleared Round 2?",
    options: ["380", "420", "440", "480"],
    correctIndex: 2,
    explanation: "Round 1 qualifiers = 55% of 2,000 = 1,100.\nRound 2 qualifiers = 40% of 1,100 = 440 candidates."
  },
  {
    id: 43,
    category: "Data Interpretation",
    question: "Two microservices A and B handled 4,500 and 3,500 requests respectively on Monday. On Tuesday, A's traffic rose by 20% while B's traffic fell by 20%. What was the combined traffic on Tuesday?",
    options: ["8,000", "8,100", "8,200", "8,400"],
    correctIndex: 2,
    explanation: "Tuesday traffic for A = 4,500 * 1.20 = 5,400.\nTuesday traffic for B = 3,500 * 0.80 = 2,800.\nCombined traffic = 5,400 + 2,800 = 8,200."
  },
  {
    id: 44,
    category: "Data Interpretation",
    question: "In a 5-day sprint, daily bugs resolved were 14, 18, 12, 20, and 16. By what percentage is Thursday's count (20) higher than Wednesday's count (12)?",
    options: ["50%", "60%", "66.67%", "75%"],
    correctIndex: 2,
    explanation: "Increase = 20 - 12 = 8.\nPercentage higher = (8 / 12) * 100 = (2 / 3) * 100 = 66.67%."
  },
  {
    id: 45,
    category: "Data Interpretation",
    question: "A storage cluster uses 4 TB out of 16 TB in Region A, and 9 TB out of 24 TB in Region B. What is the overall storage utilization percentage across both regions?",
    options: ["30.0%", "31.5%", "32.5%", "35.0%"],
    correctIndex: 2,
    explanation: "Total used = 4 + 9 = 13 TB.\nTotal capacity = 16 + 24 = 40 TB.\nOverall utilization = (13 / 40) * 100 = 32.5%."
  },
  {
    id: 46,
    category: "Quantitative Ability",
    question: "A shopkeeper marks his goods 40% above the cost price and gives a discount of 20%. What is his net profit percentage?",
    options: ["10%", "12%", "15%", "20%"],
    correctIndex: 1,
    explanation: "Let Cost Price = 100.\nMarked Price = 140.\nSelling Price after 20% discount = 140 * 0.80 = 112.\nNet profit = 112 - 100 = 12%."
  },
  {
    id: 47,
    category: "Quantitative Ability",
    question: "If 15 workers can build a wall in 12 days, how many days will 20 workers take to build the same wall working at the same rate?",
    options: ["8 days", "9 days", "10 days", "16 days"],
    correctIndex: 1,
    explanation: "Total work = 15 * 12 = 180 worker-days.\nDays for 20 workers = 180 / 20 = 9 days."
  },
  {
    id: 48,
    category: "Quantitative Ability",
    question: "What is the probability of getting a sum of 9 when two fair six-sided dice are thrown simultaneously?",
    options: ["1/6", "1/9", "1/12", "5/36"],
    correctIndex: 1,
    explanation: "Total outcomes = 6 * 6 = 36.\nFavorable outcomes for sum 9: (3,6), (4,5), (5,4), (6,3) = 4.\nProbability = 4 / 36 = 1/9."
  },
  {
    id: 49,
    category: "Quantitative Ability",
    question: "A car covers a distance of 240 km at 60 km/hr and returns the same distance at 40 km/hr. What is the average speed for the entire journey?",
    options: ["45 km/hr", "48 km/hr", "50 km/hr", "52 km/hr"],
    correctIndex: 1,
    explanation: "For equal distances at speeds a and b, Average Speed = 2ab / (a + b).\n= (2 * 60 * 40) / (60 + 40) = 4,800 / 100 = 48 km/hr."
  },
  {
    id: 50,
    category: "Quantitative Ability",
    question: "What is 15% of 20% of 1,500?",
    options: ["30", "45", "60", "75"],
    correctIndex: 1,
    explanation: "20% of 1,500 = 300.\n15% of 300 = 0.15 * 300 = 45."
  },
  {
    id: 51,
    category: "Quantitative Ability",
    question: "The perimeter of a rectangle is 64 cm and its length is 20 cm. What is its area?",
    options: ["200 cm²", "240 cm²", "256 cm²", "320 cm²"],
    correctIndex: 1,
    explanation: "Perimeter = 2(Length + Width) = 64 => Length + Width = 32.\nWidth = 32 - 20 = 12 cm.\nArea = 20 * 12 = 240 cm²."
  },
  {
    id: 52,
    category: "Quantitative Ability",
    question: "If log₁₀(x) = 3, what is the value of x?",
    options: ["30", "100", "1,000", "10,000"],
    correctIndex: 2,
    explanation: "By definition of base-10 logarithm, log₁₀(x) = 3 means x = 10³ = 1,000."
  },
  {
    id: 53,
    category: "Quantitative Ability",
    question: "A sum of money triples itself in 16 years at simple interest. What is the annual rate of interest?",
    options: ["10%", "12%", "12.5%", "15%"],
    correctIndex: 2,
    explanation: "If Principal P triples to 3P, Simple Interest = 2P.\n2P = (P * R * 16) / 100 => R = 200 / 16 = 12.5%."
  },
  {
    id: 54,
    category: "Quantitative Ability",
    question: "How many 3-digit numbers are divisible by 5?",
    options: ["179", "180", "185", "200"],
    correctIndex: 1,
    explanation: "First 3-digit multiple of 5 = 100; last = 995.\nCount = ((995 - 100) / 5) + 1 = 179 + 1 = 180."
  },
  {
    id: 55,
    category: "Quantitative Ability",
    question: "If x + y = 14 and x - y = 4, what is the value of x² - y²?",
    options: ["48", "52", "56", "64"],
    correctIndex: 2,
    explanation: "Using the identity x² - y² = (x + y)(x - y):\nx² - y² = 14 * 4 = 56."
  },
  {
    id: 56,
    category: "Quantitative Ability",
    question: "A committee of 3 people is to be formed from 4 men and 3 women. In how many ways can it be formed if it must include 2 men and 1 woman?",
    options: ["12", "18", "24", "35"],
    correctIndex: 1,
    explanation: "Ways to select 2 men from 4 = 4C2 = 6.\nWays to select 1 woman from 3 = 3C1 = 3.\nTotal ways = 6 * 3 = 18."
  },
  {
    id: 57,
    category: "Quantitative Ability",
    question: "Pipe A can fill a tank in 12 hours, while a leak at the bottom can empty the full tank in 24 hours. If both are open, how long will it take to fill the tank?",
    options: ["18 hours", "20 hours", "24 hours", "36 hours"],
    correctIndex: 2,
    explanation: "Net part filled per hour = 1/12 - 1/24 = (2 - 1)/24 = 1/24.\nTotal time to fill = 24 hours."
  },
  {
    id: 58,
    category: "Quantitative Ability",
    question: "Find the remainder when 7¹⁰⁰ is divided by 6.",
    options: ["0", "1", "3", "5"],
    correctIndex: 1,
    explanation: "Since 7 ≡ 1 (mod 6), 7¹⁰⁰ ≡ 1¹⁰⁰ ≡ 1 (mod 6).\nThe remainder is 1."
  },
  {
    id: 59,
    category: "Quantitative Ability",
    question: "The price of sugar increases by 25%. By what percentage should a household reduce consumption so that total expenditure remains unchanged?",
    options: ["15%", "20%", "22.5%", "25%"],
    correctIndex: 1,
    explanation: "Required reduction = (25 / (100 + 25)) * 100 = (25 / 125) * 100 = 20%."
  },
  {
    id: 60,
    category: "Quantitative Ability",
    question: "A circle has a radius of 7 cm. What is its circumference? (Take π = 22/7)",
    options: ["22 cm", "44 cm", "88 cm", "154 cm"],
    correctIndex: 1,
    explanation: "Circumference = 2 * π * r = 2 * (22/7) * 7 = 44 cm."
  },
  {
    id: 61,
    category: "Logical Reasoning",
    question: "Find the missing term in the series: 1, 4, 9, 16, 25, ?, 49.",
    options: ["30", "35", "36", "40"],
    correctIndex: 2,
    explanation: "The series consists of consecutive squares: 1², 2², 3², 4², 5², 6² = 36, 7²."
  },
  {
    id: 62,
    category: "Logical Reasoning",
    question: "If 'PAPER' is coded as 'OZODQ', how is 'PENCIL' coded in that language?",
    options: ["ODMBHK", "QFOJDM", "ODMBHL", "OCMBHK"],
    correctIndex: 0,
    explanation: "Each letter shifts backward by 1 (-1):\nP(-1)->O, E(-1)->D, N(-1)->M, C(-1)->B, I(-1)->H, L(-1)->K.\nResult = ODMBHK."
  },
  {
    id: 63,
    category: "Logical Reasoning",
    question: "Statements:\nI. All routers are switches.\nII. Some switches are hubs.\n\nConclusions:\n1. Some hubs are switches.\n2. All routers are hubs.",
    options: [
      "Only conclusion 1 follows",
      "Only conclusion 2 follows",
      "Both conclusions follow",
      "Neither follows"
    ],
    correctIndex: 0,
    explanation: "'Some switches are hubs' directly implies 'Some hubs are switches' (Conclusion 1 follows). There is no direct link forcing all routers to be hubs (Conclusion 2 does not follow)."
  },
  {
    id: 64,
    category: "Logical Reasoning",
    question: "Find the odd one out: Python, Java, PostgreSQL, C++.",
    options: ["Python", "Java", "PostgreSQL", "C++"],
    correctIndex: 2,
    explanation: "Python, Java, and C++ are programming languages, whereas PostgreSQL is a relational database management system."
  },
  {
    id: 65,
    category: "Logical Reasoning",
    question: "If A is the brother of B, B is the sister of C, and C is the father of D (who is a boy), how is D related to A?",
    options: ["Son", "Nephew", "Cousin", "Brother"],
    correctIndex: 1,
    explanation: "A, B, and C are siblings, so A is the brother of D's father C.\nSince D is a boy, D is A's nephew."
  },
  {
    id: 66,
    category: "Logical Reasoning",
    question: "Which number replaces the question mark: 5, 11, 23, 47, 95, ?",
    options: ["189", "190", "191", "193"],
    correctIndex: 2,
    explanation: "Each term follows (previous * 2) + 1:\n95 * 2 + 1 = 191."
  },
  {
    id: 67,
    category: "Logical Reasoning",
    question: "A man faces East. He turns 90° clockwise, then 180° anticlockwise, and finally 90° clockwise. Which direction is he facing now?",
    options: ["North", "East", "South", "West"],
    correctIndex: 1,
    explanation: "Net rotation = +90° - 180° + 90° = 0°.\nHe ends up facing his original direction, East."
  },
  {
    id: 68,
    category: "Logical Reasoning",
    question: "In a certain code, '134' means 'good and tasty', '478' means 'see good pictures', and '729' means 'pictures are faint'. Which digit stands for 'see'?",
    options: ["4", "7", "8", "9"],
    correctIndex: 2,
    explanation: "From '134' and '478', '4' = 'good'.\nFrom '478' and '729', '7' = 'pictures'.\nThus in '478', the remaining digit '8' = 'see'."
  },
  {
    id: 69,
    category: "Logical Reasoning",
    question: "If January 1, 2024 was a Monday, what day of the week was January 1, 2025?",
    options: ["Tuesday", "Wednesday", "Thursday", "Friday"],
    correctIndex: 1,
    explanation: "2024 is a leap year with 366 days (52 weeks + 2 odd days).\nMonday + 2 days = Wednesday."
  },
  {
    id: 70,
    category: "Logical Reasoning",
    question: "Book : Author :: Symphony : ?",
    options: ["Conductor", "Composer", "Pianist", "Director"],
    correctIndex: 1,
    explanation: "A book is created by an author, just as a symphony is created by a composer."
  },
  {
    id: 71,
    category: "Logical Reasoning",
    question: "Five boxes P, Q, R, S, and T are stacked vertically. P is above Q, Q is above S, R is below S, and T is at the very bottom. Which box is at the top?",
    options: ["P", "Q", "R", "S"],
    correctIndex: 0,
    explanation: "From top to bottom, the order is P, Q, S, R, T.\nBox P is at the top."
  },
  {
    id: 72,
    category: "Logical Reasoning",
    question: "Find the missing pair in the series: AZ, BY, CX, DW, ?",
    options: ["EU", "EV", "FV", "EW"],
    correctIndex: 1,
    explanation: "The first letter advances (A, B, C, D, E) and the second letter goes backward (Z, Y, X, W, V).\nThe next pair is EV."
  },
  {
    id: 73,
    category: "Logical Reasoning",
    question: "If '+' means '×', '−' means '÷', '×' means '−', and '÷' means '+', what is the value of: 8 + 4 ÷ 6 × 2 − 1?",
    options: ["34", "36", "38", "40"],
    correctIndex: 1,
    explanation: "Substituting symbols gives: 8 × 4 + 6 − 2 ÷ 1.\nUsing BODMAS: 32 + 6 - 2 = 36."
  },
  {
    id: 74,
    category: "Logical Reasoning",
    question: "In a class of 50 students, 30 play cricket, 25 play football, and 10 play both. How many students play neither game?",
    options: ["5", "10", "15", "20"],
    correctIndex: 0,
    explanation: "Students playing at least one game = 30 + 25 - 10 = 45.\nStudents playing neither = 50 - 45 = 5."
  },
  {
    id: 75,
    category: "Logical Reasoning",
    question: "Select the matching analogy: Virus : Vaccine :: Software Bug : ?",
    options: ["Compiler", "Patch", "Firewall", "Cache"],
    correctIndex: 1,
    explanation: "A vaccine fixes/prevents a virus, just as a patch fixes a software bug."
  },
  {
    id: 76,
    category: "Data Interpretation",
    question: "An app recorded 80,000 downloads in Week 1 and 100,000 downloads in Week 2. By what percentage did downloads increase?",
    options: ["20%", "22.5%", "25%", "30%"],
    correctIndex: 2,
    explanation: "Increase = 100,000 - 80,000 = 20,000.\nPercentage increase = (20,000 / 80,000) * 100 = 25%."
  },
  {
    id: 77,
    category: "Data Interpretation",
    question: "Out of 500 API responses, 460 returned HTTP 200, 25 returned HTTP 404, and the rest returned HTTP 500. What percentage returned HTTP 500?",
    options: ["2%", "3%", "4%", "5%"],
    correctIndex: 1,
    explanation: "HTTP 500 responses = 500 - 460 - 25 = 15.\nPercentage = (15 / 500) * 100 = 3%."
  },
  {
    id: 78,
    category: "Data Interpretation",
    question: "A data center consumes 1,200 kWh/day for servers and 400 kWh/day for cooling. What fraction of total power is used for cooling?",
    options: ["1/3", "1/4", "1/5", "2/5"],
    correctIndex: 1,
    explanation: "Total power = 1,200 + 400 = 1,600 kWh/day.\nCooling fraction = 400 / 1,600 = 1/4."
  },
  {
    id: 79,
    category: "Data Interpretation",
    question: "Quarterly sales for a company are $120k, $150k, $180k, and $150k. What is the average quarterly sales?",
    options: ["$140k", "$145k", "$150k", "$160k"],
    correctIndex: 2,
    explanation: "Total sales = 120k + 150k + 180k + 150k = $600k.\nAverage = 600k / 4 = $150k."
  },
  {
    id: 80,
    category: "Data Interpretation",
    question: "A marketing campaign cost $25,000 and generated 500 paid signups. If each signup yields $120 in lifetime revenue, what is the net profit?",
    options: ["$25,000", "$30,000", "$35,000", "$40,000"],
    correctIndex: 2,
    explanation: "Total revenue = 500 * $120 = $60,000.\nNet profit = $60,000 - $25,000 = $35,000."
  },
  {
    id: 81,
    category: "Data Interpretation",
    question: "In a survey of 400 developers, 65% use TypeScript, 45% use Python, and 20% use both. How many developers use neither?",
    options: ["20", "30", "40", "50"],
    correctIndex: 2,
    explanation: "Developers using at least one = 65% + 45% - 20% = 90%.\nUsing neither = 10% of 400 = 40 developers."
  },
  {
    id: 82,
    category: "Data Interpretation",
    question: "A site gets 60,000 desktop visits (30% bounce rate) and 90,000 mobile visits (40% bounce rate). What is the total number of bounced visits?",
    options: ["48,000", "52,000", "54,000", "58,000"],
    correctIndex: 2,
    explanation: "Desktop bounces = 30% of 60,000 = 18,000.\nMobile bounces = 40% of 90,000 = 36,000.\nTotal bounces = 18,000 + 36,000 = 54,000."
  },
  {
    id: 83,
    category: "Data Interpretation",
    question: "A CDN caches 85% of 200,000 image requests. Each cache miss pulls 500 KB from origin. How much data (in GB, where 1 GB = 1,000,000 KB) is served by origin?",
    options: ["10 GB", "12 GB", "15 GB", "20 GB"],
    correctIndex: 2,
    explanation: "Cache misses = 15% of 200,000 = 30,000.\nOrigin data = 30,000 * 500 KB = 15,000,000 KB = 15 GB."
  },
  {
    id: 84,
    category: "Data Interpretation",
    question: "Monthly churn dropped from 5% to 3.5% on a customer base of 10,000 users. How many fewer customers churned per month?",
    options: ["100", "150", "200", "350"],
    correctIndex: 1,
    explanation: "Churn reduction = 5% - 3.5% = 1.5%.\nFewer churned users = 1.5% of 10,000 = 150."
  },
  {
    id: 85,
    category: "Data Interpretation",
    question: "In a hiring pipeline, 1,200 applied, 25% reached phone screen, 40% of phone screens reached onsite, and 25% of onsites received offers. How many offers were extended?",
    options: ["24", "30", "36", "40"],
    correctIndex: 1,
    explanation: "Phone screens = 0.25 * 1,200 = 300.\nOnsites = 0.40 * 300 = 120.\nOffers = 0.25 * 120 = 30."
  },
  {
    id: 86,
    category: "Data Interpretation",
    question: "Test suite runtime dropped from 16 minutes to 10 minutes after parallelization. What is the percentage reduction in runtime?",
    options: ["30%", "35%", "37.5%", "40%"],
    correctIndex: 2,
    explanation: "Time saved = 16 - 10 = 6 minutes.\nPercentage reduction = (6 / 16) * 100 = 37.5%."
  },
  {
    id: 87,
    category: "Data Interpretation",
    question: "A SaaS product has 5,000 Basic ($8/mo), 4,000 Pro ($15/mo), and 1,000 Team ($30/mo) subscribers. What is the total monthly recurring revenue (MRR)?",
    options: ["$110,000", "$120,000", "$130,000", "$140,000"],
    correctIndex: 2,
    explanation: "Basic = 5,000 * $8 = $40,000.\nPro = 4,000 * $15 = $60,000.\nTeam = 1,000 * $30 = $30,000.\nTotal MRR = $130,000."
  },
  {
    id: 88,
    category: "Data Interpretation",
    question: "Five teams scored 72, 84, 90, 66, and 88 points in a hackathon. What is the range (max minus min) of the scores?",
    options: ["18", "22", "24", "26"],
    correctIndex: 2,
    explanation: "Highest score = 90; lowest score = 66.\nRange = 90 - 66 = 24."
  },
  {
    id: 89,
    category: "Data Interpretation",
    question: "An ad campaign had 250,000 impressions, a 2% click-through rate (CTR), and a 10% conversion rate from clicks. How many conversions occurred?",
    options: ["250", "400", "500", "1,000"],
    correctIndex: 2,
    explanation: "Clicks = 2% of 250,000 = 5,000.\nConversions = 10% of 5,000 = 500."
  },
  {
    id: 90,
    category: "Data Interpretation",
    question: "Reported annual bugs were 320 in 2022, 240 in 2023, and 180 in 2024. If the same annual percentage reduction continues in 2025, how many bugs are projected for 2025?",
    options: ["120", "130", "135", "145"],
    correctIndex: 2,
    explanation: "Each year reduces bugs by 25% (240/320 = 0.75 and 180/240 = 0.75).\n2025 projection = 180 * 0.75 = 135 bugs."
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
