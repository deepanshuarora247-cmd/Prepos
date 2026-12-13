import React, { useState } from "react";
import {
  ArrowLeft, Network, Server, Database, Cpu, Shield, Zap, CheckCircle2, Sparkles, Plus, Trash2, HardDrive, Radio, ChevronDown, Loader2
} from "lucide-react";
import { apiRequest } from "./apiClient";
import "./SystemDesignView.css";

const SYSTEM_DESIGN_TOPICS = [
  {
    id: "url-shortener",
    title: "Design TinyURL / Bit.ly",
    difficulty: "Medium",
    category: "Distributed Web",
    dau: "100M DAU",
    qps: "10,000 QPS",
    description: "Design a high-throughput, low-latency URL shortening service that generates short aliases for long URLs with analytics tracking and custom expiration.",
    functionalReqs: [
      "Given a long URL, service generates a short 7-character URL alias.",
      "Redirect short URL to original long URL with P99 < 20ms.",
      "Custom aliases supported (optional).",
      "Analytics on click counts and geographic region."
    ],
    nonFunctionalReqs: [
      "High availability (99.99% uptime).",
      "Low latency redirection (<20ms).",
      "URLs should not be predictable or guessable.",
      "100:1 Read to Write ratio."
    ],
    defaultComponents: [
      { id: "lb", name: "Nginx Load Balancer", type: "lb", icon: Shield, status: "ok" },
      { id: "api", name: "App Servers (Stateless Node/Go)", type: "server", icon: Server, status: "ok" },
      { id: "cache", name: "Redis Cache (LRU Eviction)", type: "cache", icon: Zap, status: "ok text-amber-400" },
      { id: "db", name: "NoSQL DB (Cassandra / DynamoDB)", type: "db", icon: Database, status: "ok text-cyan-400" },
      { id: "keygen", name: "Base62 Key Gen Service (KGS)", type: "service", icon: Cpu, status: "ok text-purple-400" }
    ]
  },
  {
    id: "news-feed",
    title: "Design X / Twitter News Feed",
    difficulty: "Hard",
    category: "Social Media",
    dau: "300M DAU",
    qps: "50,000 QPS",
    description: "Design a scalable social media news feed system supporting posts, media uploads, timeline generation for high-fanout celebrities, and real-time updates.",
    functionalReqs: [
      "Publish posts (text, image, video).",
      "Generate home timeline of posts from accounts user follows.",
      "Support celebrity posts (Fanout on Read vs Fanout on Write)."
    ],
    nonFunctionalReqs: [
      "Timeline generation latency < 200ms.",
      "Eventual consistency for timeline feed.",
      "Handle high fanout (celebrities with 50M+ followers)."
    ],
    defaultComponents: [
      { id: "lb", name: "API Gateway", type: "lb", icon: Shield, status: "ok" },
      { id: "post-service", name: "Post Service", type: "server", icon: Server, status: "ok" },
      { id: "fanout", name: "Fanout Service (Kafka Workers)", type: "service", icon: Radio, status: "ok text-purple-400" },
      { id: "feed-cache", name: "Timeline Redis Cache", type: "cache", icon: Zap, status: "ok text-amber-400" },
      { id: "media-s3", name: "Object Storage (S3 + CDN)", type: "storage", icon: HardDrive, status: "ok text-emerald-400" }
    ]
  },
  {
    id: "rate-limiter",
    title: "Design Distributed Rate Limiter",
    difficulty: "Medium",
    category: "Infrastructure",
    dau: "500M Requests/Day",
    qps: "100,000 QPS",
    description: "Design an API Rate Limiter to prevent DOS attacks, control API usage costs, and enforce client quotas using Token Bucket or Sliding Window Counter.",
    functionalReqs: [
      "Limit requests per IP or User API Key.",
      "Return HTTP 429 Too Many Requests when quota exceeded.",
      "Informative rate limit headers (X-RateLimit-Remaining)."
    ],
    nonFunctionalReqs: [
      "Minimal latency overhead (< 2ms).",
      "Low memory footprint across distributed nodes.",
      "Graceful degradation during cache outages."
    ],
    defaultComponents: [
      { id: "gw", name: "API Gateway Filter", type: "lb", icon: Shield, status: "ok" },
      { id: "limiter", name: "Rate Limiter Middleware", type: "server", icon: Cpu, status: "ok" },
      { id: "redis-cluster", name: "Distributed Redis Cluster", type: "cache", icon: Zap, status: "ok text-amber-400" }
    ]
  }
];

const ADD_COMPONENT_OPTIONS = [
  { key: "cache", btnLabel: "Redis Cache", name: "Redis Replica Node", type: "cache", icon: Zap },
  { key: "db", btnLabel: "DB Replica", name: "Database Read Replica", type: "db", icon: Database },
  { key: "mq", btnLabel: "Kafka Queue", name: "Kafka Message Queue Broker", type: "service", icon: Radio }
];

// Pick an icon color class based on the component's status string
function getNodeIconToneClass(status) {
  if (status.includes("text-amber-400")) return "tone-text-amber";
  if (status.includes("text-cyan-400")) return "tone-text-cyan";
  if (status.includes("text-purple-400")) return "tone-text-purple";
  if (status.includes("text-emerald-400")) return "tone-text-emerald";
  return "sysdesign-node-icon-default";
}

// Fall back to a local heuristic audit when the API request fails
function buildFallbackReview(components) {
  let score = 45;
  let tier = "Minimal Viable (SLA Gaps)";
  if (components.length > 5) {
    score = 88;
    tier = "Production Resilient (High Availability)";
  } else if (components.length >= 3) {
    score = 74;
  }

  const hasService = components.some((component) => component.type === "service");
  let routingNote = "Direct load routing via entry load balancer/gateway works.";
  if (hasService) routingNote = "Kafka decouples write fanout bursts asynchronously.";

  return {
    score,
    tier,
    strengths: [
      "Stateless application servers scale horizontally.",
      "Redis layer minimizes database query congestion.",
      routingNote
    ],
    improvements: [
      "Add Multi-AZ database clustering for write fault tolerance.",
      "Introduce a rate limiter middleware to mitigate crawler request spikes."
    ]
  };
}

export default function SystemDesignView({ onBackToDashboard }) {
  const [selectedTopicId, setSelectedTopicId] = useState(SYSTEM_DESIGN_TOPICS[0].id);
  const [addedComponents, setAddedComponents] = useState(SYSTEM_DESIGN_TOPICS[0].defaultComponents);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [reviewResult, setReviewResult] = useState(null);
  const [isTopicDropdownOpen, setIsTopicDropdownOpen] = useState(false);

  const activeTopic = SYSTEM_DESIGN_TOPICS.find((topic) => topic.id === selectedTopicId) || SYSTEM_DESIGN_TOPICS[0];

  const handleTopicChange = (topicId) => {
    const targetTopic = SYSTEM_DESIGN_TOPICS.find((topic) => topic.id === topicId);
    setSelectedTopicId(topicId);
    if (targetTopic) setAddedComponents(targetTopic.defaultComponents);
    else setAddedComponents([]);
    setReviewResult(null);
    setIsTopicDropdownOpen(false);
  };

  const handleAddComponent = (key) => {
    const template = ADD_COMPONENT_OPTIONS.find((option) => option.key === key) || ADD_COMPONENT_OPTIONS[2];
    const newNode = { id: `custom-${key}-${Date.now()}`, name: template.name, type: template.type, icon: template.icon, status: "ok" };
    setAddedComponents([...addedComponents, newNode]);
  };

  const handleRemoveComponent = (componentId) => {
    const remaining = addedComponents.filter((component) => component.id !== componentId);
    setAddedComponents(remaining);
  };

  const handleEvaluateDesign = async () => {
    setIsEvaluating(true);
    const componentSummary = addedComponents.map((component) => ({ id: component.id, name: component.name, type: component.type }));
    try {
      const review = await apiRequest("/api/mock/sysdesign/review", {
        method: "POST",
        body: JSON.stringify({
          topicId: activeTopic.id,
          topicTitle: activeTopic.title,
          components: componentSummary
        })
      });
      setReviewResult(review);
    } catch (error) {
      setReviewResult(buildFallbackReview(addedComponents));
    } finally {
      setIsEvaluating(false);
    }
  };

  const requirementSections = [
    { key: "functional", label: "Functional Requirements", Icon: CheckCircle2, items: activeTopic.functionalReqs },
    { key: "nonfunctional", label: "Non-Functional & SLA Requirements", Icon: Zap, items: activeTopic.nonFunctionalReqs }
  ];
  let reviewSections = [];
  if (reviewResult) {
    reviewSections = [
      { title: "Key Architectural Strengths:", toneClass: "tone-text-emerald", items: reviewResult.strengths, bordered: false },
      { title: "Recommended Enhancements:", toneClass: "tone-text-amber", items: reviewResult.improvements, bordered: true }
    ];
  }

  return (
    <div className="sysdesign-container">
      <header className="sysdesign-header">
        <div className="sysdesign-header-left">
          <button onClick={onBackToDashboard} className="sysdesign-back-btn"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>
          <span className="sysdesign-header-divider">/</span>
          <div className="sysdesign-header-title">
            <div className="q-solve-btn sysdesign-header-icon"><Network className="h-4 w-4" /></div> <span>System Design Studio</span>
          </div>
        </div>
      </header>

      <main className="sysdesign-layout">
        <div className="sysdesign-left-pane">
          <div className="sysdesign-left-pane-header">
            <div className="sysdesign-topic-selector-wrapper">
              <button onClick={() => setIsTopicDropdownOpen(!isTopicDropdownOpen)} className="sysdesign-topic-selector-btn">
                <span>{activeTopic.title}</span> <ChevronDown className="h-4 w-4 text-neutral-400" />
              </button>
              {isTopicDropdownOpen && (
                <>
                  <div className="notification-popover-backdrop" onClick={() => setIsTopicDropdownOpen(false)} />
                  <div className="sysdesign-topic-dropdown">
                    {SYSTEM_DESIGN_TOPICS.map((topic) => (
                      <button key={topic.id} onClick={() => handleTopicChange(topic.id)} className={`sysdesign-topic-option ${selectedTopicId === topic.id ? "selected" : ""}`}>
                        {topic.title} ({topic.difficulty})
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="sysdesign-left-pane-content">
            <div>
              <h2 className="sysdesign-topic-title">{activeTopic.title}</h2>
              <div className="sysdesign-topic-stats">
                <span className="sysdesign-stat-pill cyan">{activeTopic.dau}</span>
                <span className="sysdesign-stat-pill purple">{activeTopic.qps}</span>
              </div>
            </div>

            <hr className="sysdesign-section-divider" />
            <div className="ide-desc-text">{activeTopic.description}</div>

            {requirementSections.map((section) => {
              const SectionIcon = section.Icon;
              return (
                <div key={section.key} className="sysdesign-reqs-section">
                  <h3 className={`sysdesign-reqs-title ${section.key}`}><SectionIcon className="h-3.5 w-3.5" /> {section.label}</h3>
                  <ul className="sysdesign-reqs-list">
                    {section.items.map((requirement, index) => (
                      <li key={index} className="sysdesign-reqs-item">
                        <span className={`sysdesign-reqs-bullet ${section.key}`}>•</span><span>{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sysdesign-right-pane">
          <div className="sysdesign-canvas-header">
            <div className="sysdesign-add-nodes-group">
              <span className="sysdesign-add-nodes-label">Add Component:</span>
              {ADD_COMPONENT_OPTIONS.map((option) => (
                <button key={option.key} onClick={() => handleAddComponent(option.key)} className={`sysdesign-add-node-btn ${option.key}`}><Plus className="h-3 w-3" /> {option.btnLabel}</button>
              ))}
            </div>
            <button onClick={handleEvaluateDesign} disabled={isEvaluating} className="sysdesign-audit-btn"><Sparkles className="h-3.5 w-3.5" /> Audit Architecture</button>
          </div>

          <div className="sysdesign-canvas-body">
            <h3 className="sysdesign-canvas-title">Active Architecture Nodes ({addedComponents.length})</h3>
            <div className="sysdesign-nodes-grid">
              {addedComponents.map((component) => {
                const ComponentIcon = component.icon;
                const statusToneClass = getNodeIconToneClass(component.status);
                return (
                  <div key={component.id} className="sysdesign-node-card">
                    <div className="sysdesign-node-card-left">
                      <div className="sysdesign-node-icon-box"><ComponentIcon className={`h-5 w-5 ${statusToneClass}`} /></div>
                      <div>
                        <p className="sysdesign-node-card-name">{component.name}</p>
                        <span className="sysdesign-node-card-type">{component.type}</span>
                      </div>
                    </div>
                    <button onClick={() => handleRemoveComponent(component.id)} className="sysdesign-node-delete-btn"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                );
              })}
            </div>
            {isEvaluating && (
              <div className="popover-body sysdesign-evaluating-state">
                <Loader2 className="search-loader sysdesign-evaluating-loader" />
                Running AI System Audit against FAANG SLA benchmarks...
              </div>
            )}
            {!isEvaluating && reviewResult && (
              <div className="practice-streak-widget sysdesign-review-card">
                <div className="sysdesign-review-header">
                  <div>
                    <span className="popover-header-badge sysdesign-review-badge">AI Audit Result</span>
                    <h4 className="sysdesign-topic-title sysdesign-review-tier">{reviewResult.tier}</h4>
                  </div>
                  <div className="sysdesign-review-score-wrap">
                    <span className="sysdesign-review-score-value">{reviewResult.score}</span>
                    <span className="ide-example-label"> / 100</span>
                  </div>
                </div>

                {reviewSections.map((section) => (
                  <div key={section.title} className={`sysdesign-reqs-section sysdesign-review-section ${section.bordered ? "bordered" : ""}`}>
                    <p className={`sysdesign-review-section-title ${section.toneClass}`}>{section.title}</p>
                    <ul className="ide-constraints-list sysdesign-review-list">
                      {section.items.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
