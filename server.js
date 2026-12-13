import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "server-data.json");
const PORT = Number(process.env.PORT) || 5000;

const DEFAULT_DB = {
  aptitudeAttempts: [],
  roadmapMilestones: {},
  tutorials: { bookmarkedIds: [], likedIds: [], completedIds: [] },
  behavioralHistory: [],
  sysDesignHistory: []
};

function readDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
      return structuredClone(DEFAULT_DB);
    }
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    return { ...DEFAULT_DB, ...parsed, tutorials: { ...DEFAULT_DB.tutorials, ...(parsed.tutorials || {}) } };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

const writeDb = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

const toggleArrayItem = (arr, item) => (arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);

function evaluateBehavioralAnswer({ response = "" }) {
  const words = response.trim().split(/\s+/).filter(Boolean);
  const text = response.toLowerCase();
  const hasNumbers = /\d+%|\d+x|\d+\s*(ms|s|min|hours|days|users|k|m)\b/i.test(response);
  const hasSituation = /(when|during|at|project|team|role|context|outage|deadline)/i.test(text);
  const hasTask = /(task|goal|responsible|needed|objective|had to|asked to)/i.test(text);
  const hasAction = /(built|designed|implemented|debugged|led|proposed|wrote|refactored|migrated|tested)/i.test(text);
  const hasResult = /(result|reduced|increased|improved|delivered|resolved|saved|achieved|uptime|latency)/i.test(text);

  const score = Math.min(
    98,
    70 +
      (words.length >= 40 ? 8 : 0) +
      (words.length >= 80 ? 6 : 0) +
      (hasSituation ? 3 : 0) +
      (hasTask ? 3 : 0) +
      (hasAction ? 4 : 0) +
      (hasResult ? 3 : 0) +
      (hasNumbers ? 3 : 0)
  );

  return {
    score,
    starBreakdown: {
      situation: {
        status: hasSituation ? "Pass" : "Needs Detail",
        feedback: hasSituation
          ? "Clear context provided with team or project setting."
          : "Add brief context on team size, timeline, or system constraints."
      },
      task: {
        status: hasTask ? "Pass" : "Needs Detail",
        feedback: hasTask ? "Explicitly defined your responsibility and goal." : "Clarify what you personally owned in the scenario."
      },
      action: {
        status: hasAction ? "Strong" : "Fair",
        feedback: hasAction
          ? "Concrete technical execution steps highlighted."
          : "Describe specific technical trade-offs and actions you took."
      },
      result: {
        status: hasNumbers && hasResult ? "Excellent" : hasResult ? "Pass" : "Needs Metrics",
        feedback: hasNumbers
          ? "Great quantifiable impact metrics included."
          : "Include concrete numbers (e.g., latency %, downtime, delivery speed)."
      }
    },
    improvedSummary:
      "In my previous role, during a high-stakes migration, I proposed an asynchronous event-driven architecture using Kafka over synchronous REST. I conducted benchmark tests showing a 40% throughput increase, presented data to the tech lead, and achieved 100% test pass rate with zero production downtime."
  };
}

function evaluateSystemDesign({ components = [] }) {
  const has = (type) => components.some((c) => c.type === type);
  const [hasCache, hasDb, hasQueueOrService, hasLb] = ["cache", "db", "service", "lb"].map(has);

  const score = Math.min(
    96,
    45 +
      (components.length >= 3 ? 15 : 0) +
      (components.length > 5 ? 12 : 0) +
      (hasCache ? 8 : 0) +
      (hasDb ? 8 : 0) +
      (hasQueueOrService ? 6 : 0) +
      (hasLb ? 6 : 0)
  );

  const strengths = [
    hasLb && "Entry load balancer / API gateway distributes traffic evenly.",
    hasCache && "Redis cache layer minimizes database read congestion.",
    hasQueueOrService && "Async service / message queue decouples write bursts.",
    hasDb && "Dedicated data storage layer supports persistence and replication."
  ].filter(Boolean);
  if (!strengths.length) strengths.push("Initial core component layout established.");

  const improvements = [
    !hasCache && "Add a distributed Redis cache to cut P99 read latency.",
    !hasDb && "Add a primary database with read replicas for durability.",
    !hasQueueOrService && "Introduce a Kafka queue to absorb traffic spikes asynchronously.",
    "Add Multi-AZ clustering and rate limiting for production fault tolerance."
  ].filter(Boolean);

  return {
    score,
    tier:
      score >= 80
        ? "Production Resilient (High Availability)"
        : score >= 65
          ? "Solid Foundation (Minor SLA Gaps)"
          : "Minimal Viable (SLA Gaps)",
    strengths,
    improvements
  };
}

const TUTORIAL_FIELDS = { bookmark: "bookmarkedIds", like: "likedIds", complete: "completedIds" };

export async function handleRequest(req, res) {
  if (req.method === "OPTIONS") return sendJson(res, 204, {});

  const { pathname } = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  try {
    if (pathname === "/api/aptitude/attempts" && req.method === "GET") {
      return sendJson(res, 200, { attempts: readDb().aptitudeAttempts });
    }

    if (pathname === "/api/aptitude/attempts" && req.method === "POST") {
      const body = await readJsonBody(req);
      const db = readDb();
      const attempt = {
        id: Date.now(),
        category: body.category || "All",
        mode: body.mode || "practice",
        score: Number(body.score) || 0,
        total: Number(body.total) || 0,
        timeTaken: Number(body.timeTaken) || 0,
        date: body.date || new Date().toLocaleDateString()
      };
      db.aptitudeAttempts = [attempt, ...db.aptitudeAttempts].slice(0, 10);
      writeDb(db);
      return sendJson(res, 201, { attempt, attempts: db.aptitudeAttempts });
    }

    if (pathname === "/api/roadmap/milestones" && req.method === "GET") {
      return sendJson(res, 200, { completedMilestones: readDb().roadmapMilestones });
    }

    const milestoneMatch = pathname.match(/^\/api\/roadmap\/milestones\/([^/]+)$/);
    if (milestoneMatch && req.method === "PUT") {
      const id = decodeURIComponent(milestoneMatch[1]);
      const body = await readJsonBody(req);
      const db = readDb();
      db.roadmapMilestones[id] = typeof body.completed === "boolean" ? body.completed : !db.roadmapMilestones[id];
      writeDb(db);
      return sendJson(res, 200, { completedMilestones: db.roadmapMilestones });
    }

    if (pathname === "/api/tutorials/state" && req.method === "GET") {
      return sendJson(res, 200, readDb().tutorials);
    }

    const tutorialMatch = pathname.match(/^\/api\/tutorials\/([^/]+)\/(bookmark|like|complete)$/);
    if (tutorialMatch && req.method === "POST") {
      const db = readDb();
      const field = TUTORIAL_FIELDS[tutorialMatch[2]];
      db.tutorials[field] = toggleArrayItem(db.tutorials[field], decodeURIComponent(tutorialMatch[1]));
      writeDb(db);
      return sendJson(res, 200, db.tutorials);
    }

    if (pathname === "/api/mock/behavioral/history" && req.method === "GET") {
      return sendJson(res, 200, { history: readDb().behavioralHistory });
    }

    if (pathname === "/api/mock/behavioral/evaluate" && req.method === "POST") {
      const body = await readJsonBody(req);
      if (!body.response || String(body.response).trim().length < 20) {
        return sendJson(res, 400, { error: "Response must be at least 20 characters." });
      }
      const evaluation = evaluateBehavioralAnswer(body);
      const db = readDb();
      db.behavioralHistory = [
        { id: Date.now(), scenarioId: body.scenarioId || "custom", score: evaluation.score, createdAt: new Date().toISOString() },
        ...db.behavioralHistory
      ].slice(0, 20);
      writeDb(db);
      return sendJson(res, 200, evaluation);
    }

    if (pathname === "/api/mock/sysdesign/history" && req.method === "GET") {
      return sendJson(res, 200, { history: readDb().sysDesignHistory });
    }

    if (pathname === "/api/mock/sysdesign/review" && req.method === "POST") {
      const body = await readJsonBody(req);
      const review = evaluateSystemDesign(body);
      const db = readDb();
      db.sysDesignHistory = [
        {
          id: Date.now(),
          topicId: body.topicId || "custom",
          topicTitle: body.topicTitle || "System Design",
          componentCount: Array.isArray(body.components) ? body.components.length : 0,
          score: review.score,
          tier: review.tier,
          createdAt: new Date().toISOString()
        },
        ...db.sysDesignHistory
      ].slice(0, 20);
      writeDb(db);
      return sendJson(res, 200, review);
    }

    return sendJson(res, 404, { error: "API route not found" });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || "Internal server error" });
  }
}

export const server = http.createServer(handleRequest);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(PORT, () => console.log(`PrepOS REST API server listening on http://localhost:${PORT}`));
}
