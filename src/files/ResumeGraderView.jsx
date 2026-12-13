import React, { useState } from "react";
import {
  ArrowLeft, FileText, Sparkles, Copy, Check,
  Plus, Trash2, Briefcase, Wrench, Printer, Loader2
} from "lucide-react";
import ResumeReviewForm from "./ResumeReviewForm.jsx";
import "./ResumeGraderView.css";

const PRESET_TEMPLATES = {
  fullstack: {
    title: "FAANG Senior Full Stack Engineer",
    role: "Full Stack Engineer",
    fullName: "Deepanshu Arora",
    email: "deepanshu.arora@example.com",
    phone: "+1 (555) 234-5678",
    location: "San Francisco, CA",
    github: "github.com/deepanshu-dev",
    linkedin: "linkedin.com/in/deepanshu-arora",
    summary: "Senior Full Stack Engineer with 5+ years of experience building high-throughput web applications, microservices, and reactive user interfaces. Specialist in React, TypeScript, Node.js, and distributed system architectures.",
    skills: {
      languages: "TypeScript, JavaScript (ES6+), Python, Go, SQL",
      frameworks: "React, Next.js, Node.js, Express, TailwindCSS, Redux Toolkit",
      cloud: "AWS (Lambda, S3, EC2, ECS), Docker, Kubernetes, CI/CD Pipelines",
      databases: "PostgreSQL, MongoDB, Redis, GraphQL, REST APIs"
    },
    experience: [
      {
        id: 1,
        company: "Stripe",
        role: "Senior Software Engineer",
        period: "2022 - Present",
        bullets: [
          "Architected 12+ RESTful microservices processing 50,000+ QPS, reducing P99 latency by 38%.",
          "Optimized React web dashboard load performance, shrinking bundle size by 42% utilizing code-splitting.",
          "Mentored 6 junior engineers and led migration from monolith to Dockerized Kubernetes microservices."
        ]
      },
      {
        id: 2,
        company: "Uber",
        role: "Software Engineer II",
        period: "2020 - 2022",
        bullets: [
          "Engineered real-time location tracking service using WebSocket connections serving 2M+ active drivers.",
          "Implemented Redis caching layer for geospatial queries, reducing database load by 65%.",
          "Collaborated with UX teams to redesign dispatch UI, increasing booking completion rate by 14%."
        ]
      }
    ],
    education: [{ institution: "University of California, Berkeley", degree: "B.S. in Computer Science & Engineering", year: "2016 - 2020" }]
  },
  backend: {
    title: "Backend & Systems Infrastructure Specialist",
    role: "Backend Software Engineer",
    fullName: "Priya V. Patel",
    email: "priya.patel@example.com",
    phone: "+1 (555) 987-6543",
    location: "Seattle, WA",
    github: "github.com/priyapatel",
    linkedin: "linkedin.com/in/priya-patel",
    summary: "Distributed Systems & Infrastructure Backend Engineer specializing in high-concurrency Go and C++ services, Kafka event streaming, and cloud database optimization.",
    skills: {
      languages: "Go, C++, Python, Rust, SQL",
      frameworks: "gRPC, Protocol Buffers, Gin, Django, Tokio",
      cloud: "AWS, Kubernetes, Terraform, Prometheus, Grafana",
      databases: "PostgreSQL, CockroachDB, Apache Kafka, Redis"
    },
    experience: [
      {
        id: 1,
        company: "AWS Infrastructure",
        role: "Senior Backend Systems Engineer",
        period: "2021 - Present",
        bullets: [
          "Designed distributed log replication engine using Raft consensus in Go, ensuring 99.999% availability.",
          "Streamlined Kafka pipeline consuming 1.2B daily telemetry records with zero message loss.",
          "Reduced cloud infrastructure spend by $240k/yr by optimizing EC2 node auto-scaling policies."
        ]
      },
      {
        id: 2,
        company: "HashiCorp",
        role: "Software Engineer II",
        period: "2019 - 2021",
        bullets: [
          "Co-developed configuration parsing optimization, speeding up server boot cycles by 25%.",
          "Maintained backend database migration utilities, ensuring zero loss for 5,000+ cluster nodes.",
          "Programmed integration testing adapters in Go, enhancing CI/CD code reliability metrics."
        ]
      }
    ],
    education: [{ institution: "University of Washington, Seattle", degree: "B.S. in Computer Science", year: "2015 - 2019" }]
  }
};

const TABS = [
  { id: "form", label: "Review Form" },
  { id: "builder", label: "Resume Builder" },
  { id: "grader", label: "ATS Grader" }
];

const HEADER_FIELDS = [
  { key: "fullName", label: "Full Name", inputClass: "resume-input-name" },
  { key: "role", label: "Target Role Title", inputClass: "resume-input-role" }
];

const CONTACT_FIELDS = [
  { key: "email", label: "Email", toneClass: "" },
  { key: "phone", label: "Phone", toneClass: "" },
  { key: "github", label: "GitHub", toneClass: "tone-text-cyan" },
  { key: "linkedin", label: "LinkedIn", toneClass: "tone-text-indigo" }
];

const SKILL_FIELDS = [
  { key: "languages", label: "Languages" },
  { key: "frameworks", label: "Frameworks & Libraries" },
  { key: "cloud", label: "Cloud & DevOps" },
  { key: "databases", label: "Databases & Architecture" }
];

const GRADER_ROLES = ["Full Stack Engineer", "Backend Software Engineer", "Frontend Lead Engineer", "System Architect"];

const SELECT_CLASS = "bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 cursor-pointer";

export default function ResumeGraderView({ onBackToDashboard }) {
  const [activeTab, setActiveTab] = useState("form");
  const [templateKey, setTemplateKey] = useState("fullstack");
  const [resumeData, setResumeData] = useState(PRESET_TEMPLATES.fullstack);
  const [copied, setCopied] = useState(false);
  const [targetRole, setTargetRole] = useState("Full Stack Engineer");
  const [resumeText, setResumeText] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  const handleTemplateChange = (key) => {
    setTemplateKey(key);
    setResumeData(PRESET_TEMPLATES[key]);
  };

  const updateField = (field, value) => setResumeData({ ...resumeData, [field]: value });
  const updateSkill = (section, value) => setResumeData({ ...resumeData, skills: { ...resumeData.skills, [section]: value } });

  // Update a top-level field (role, company, or period) on one experience entry
  const updateExperienceField = (experienceId, field, value) => {
    const updated = resumeData.experience.map((item) => (item.id === experienceId ? { ...item, [field]: value } : item));
    setResumeData({ ...resumeData, experience: updated });
  };

  const setExperienceBullets = (experienceId, nextBullets) => {
    const updated = resumeData.experience.map((item) => (item.id === experienceId ? { ...item, bullets: nextBullets } : item));
    setResumeData({ ...resumeData, experience: updated });
  };

  const updateBullet = (experienceId, bulletIndex, value) => {
    const entry = resumeData.experience.find((item) => item.id === experienceId);
    setExperienceBullets(experienceId, entry.bullets.map((bullet, index) => (index === bulletIndex ? value : bullet)));
  };

  const removeBullet = (experienceId, bulletIndex) => {
    const entry = resumeData.experience.find((item) => item.id === experienceId);
    setExperienceBullets(experienceId, entry.bullets.filter((_bullet, index) => index !== bulletIndex));
  };

  const addBullet = (experienceId) => {
    const entry = resumeData.experience.find((item) => item.id === experienceId);
    setExperienceBullets(experienceId, [...entry.bullets, "New high-impact action achievement bullet point"]);
  };

  // Copy a plain-text version of the resume to the clipboard
  const handleCopyFormattedText = () => {
    const { fullName, role, email, phone, location, summary, skills, experience } = resumeData;
    const skillsText = `Skills:\n- Languages: ${skills.languages}\n- Frameworks: ${skills.frameworks}\n- Cloud: ${skills.cloud}\n- Databases: ${skills.databases}`;
    const experienceText = experience
      .map((item) => `${item.role} at ${item.company} (${item.period}):\n${item.bullets.map((bullet) => `  * ${bullet}`).join("\n")}`)
      .join("\n\n");
    navigator.clipboard.writeText(`${fullName}\n${role}\n${email} | ${phone}\n${location}\n\nSummary:\n${summary}\n\n${skillsText}\n\nExperience:\n${experienceText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulate an ATS keyword and impact scan
  const handleScanResume = (textToScan = null) => {
    const rawText = textToScan || resumeText;
    if (!rawText || rawText.trim().length < 20) return;
    setIsScanning(true);
    setTimeout(() => {
      const hasInfraKeywords = rawText.includes("Cassandra") || rawText.includes("Kubernetes");
      let overallScore = 78;
      if (hasInfraKeywords) overallScore = 92;
      setIsScanning(false);
      setScanResult({
        overallScore,
        matchedKeywords: ["React", "TypeScript", "Node.js", "Redis", "Distributed System", "QPS", "Microservices", "Docker"],
        missingKeywords: ["GraphQL", "Kubernetes", "OAuth2", "gRPC", "Prometheus"],
        actionVerbSuggestions: [
          { original: "Worked on building RESTful microservices...", suggestion: "Architected 12+ RESTful microservices processing 50,000+ QPS..." },
          { original: "Helped team configure server databases...", suggestion: "Implemented Redis caching layer, reducing database load by 65%..." }
        ]
      });
    }, 850);
  };

  const handleScanCurrentTemplate = () => {
    const { summary, skills, experience, role } = resumeData;
    const bulletText = experience.map((item) => item.bullets.join(" ")).join(" ");
    const fullText = [summary, skills.languages, skills.frameworks, skills.cloud, skills.databases, bulletText].join(" ");
    setResumeText(fullText);
    setTargetRole(role);
    setActiveTab("grader");
    setTimeout(() => handleScanResume(fullText), 50);
  };

  const keywordSections = scanResult ? [
    { title: "Matched Key Skills", keywords: scanResult.matchedKeywords, tone: "emerald", prefix: "" },
    { title: "Missing Keywords", keywords: scanResult.missingKeywords, tone: "rose", prefix: "+ " }
  ] : [];

  return (
    <div className="resume-container">
      <header className="resume-header no-print">
        <div className="resume-header-left">
          <button onClick={onBackToDashboard} className="resume-back-btn"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>
          <span className="resume-header-divider">/</span>
          <div className="resume-header-title">
            <div className="q-solve-btn resume-header-icon"><FileText className="h-4 w-4" /></div>
            <span>Resume Grader & ATS</span>
          </div>
        </div>
        <div className="ide-tab-group">
          {TABS.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`ide-tab-btn ${activeTab === tab.id ? "active" : ""}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="resume-main">
        {activeTab === "form" && <ResumeReviewForm onNavigateBack={onBackToDashboard} />}

        {activeTab === "builder" && (
          <div className="resume-sheet resume-sheet-plain">
            <div className="resume-banner-row no-print">
              <div className="resume-banner-title-box">
                <span className="behavioral-banner-tag tone-amber">Interactive Resume Builder</span>
                <h2>FAANG Tech Resume Template</h2>
                <p className="behavioral-banner-desc">Edit fields inline, optimize bullet points, and print as PDF or export formatting.</p>
              </div>
              <div className="resume-banner-actions">
                <select value={templateKey} onChange={(event) => handleTemplateChange(event.target.value)} className={SELECT_CLASS}>
                  <option value="fullstack">Full Stack Engineer Template</option>
                  <option value="backend">Backend & Infrastructure Template</option>
                </select>
                <button onClick={handleCopyFormattedText} className="sandbox-back-btn" disabled>
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied!" : "Copy Text"}
                </button>
                <button onClick={() => window.print()} className="q-solve-btn resume-print-btn" disabled><Printer className="h-3.5 w-3.5" /> Print / Export PDF</button>
                <button onClick={handleScanCurrentTemplate} className="sysdesign-audit-btn resume-amber-btn"><Sparkles className="h-3.5 w-3.5" /> Grade Resume</button>
              </div>
            </div>

            <div className="resume-sheet print-area">
              <div className="resume-sheet-header">
                <div className="resume-sheet-grid-2">
                  {HEADER_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label className="resume-field-lbl no-print">{field.label}</label>
                      <input type="text" value={resumeData[field.key]} onChange={(event) => updateField(field.key, event.target.value)} className={`resume-input-text ${field.inputClass}`} />
                    </div>
                  ))}
                </div>
                <div className="resume-sheet-grid-4">
                  {CONTACT_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label className="resume-field-lbl resume-field-lbl-sm no-print">{field.label}</label>
                      <input type="text" value={resumeData[field.key]} onChange={(event) => updateField(field.key, event.target.value)} className={`resume-input-text resume-input-contact ${field.toneClass}`} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="sysdesign-reqs-section">
                <span className="resume-field-lbl resume-section-label"><FileText className="h-3.5 w-3.5 no-print" /> Professional Summary</span>
                <textarea value={resumeData.summary} onChange={(event) => updateField("summary", event.target.value)} className="behavioral-textarea-field resume-summary-textarea" />
              </div>

              <div className="sysdesign-reqs-section">
                <span className="resume-field-lbl resume-section-label"><Wrench className="h-3.5 w-3.5 no-print" /> Technical Skills</span>
                <div className="resume-sheet-grid-2">
                  {SKILL_FIELDS.map((field) => (
                    <div key={field.key} className="practice-streak-card resume-skill-card">
                      <span className="resume-field-lbl resume-field-lbl-sm">{field.label}</span>
                      <input type="text" value={resumeData.skills[field.key]} onChange={(event) => updateSkill(field.key, event.target.value)} className="resume-input-text resume-input-skill" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="sysdesign-reqs-section">
                <span className="resume-field-lbl resume-section-label"><Briefcase className="h-3.5 w-3.5 no-print" /> Work Experience & High-Impact Bullets</span>
                {resumeData.experience.map((experience) => (
                  <div key={experience.id} className="resume-experience-item">
                    <div className="resume-exp-header">
                      <div className="resume-exp-meta-fields">
                        <input
                          type="text"
                          value={experience.role}
                          onChange={(event) => updateExperienceField(experience.id, "role", event.target.value)}
                          className="resume-input-text resume-input-exp-role"
                        />
                        <span className="ide-example-label">at</span>
                        <input
                          type="text"
                          value={experience.company}
                          onChange={(event) => updateExperienceField(experience.id, "company", event.target.value)}
                          className="resume-input-text resume-input-exp-company"
                        />
                      </div>
                      <input
                        type="text"
                        value={experience.period}
                        onChange={(event) => updateExperienceField(experience.id, "period", event.target.value)}
                        className="resume-input-text resume-input-exp-period"
                      />
                    </div>
                    <div className="resume-exp-bullets-list">
                      {experience.bullets.map((bullet, bulletIndex) => (
                        <div key={bulletIndex} className="resume-exp-bullet-item">
                          <span className="resume-field-lbl resume-bullet-dot">•</span>
                          <textarea
                            value={bullet}
                            onChange={(event) => updateBullet(experience.id, bulletIndex, event.target.value)}
                            className="behavioral-textarea-field resume-bullet-textarea"
                          />
                          <button onClick={() => removeBullet(experience.id, bulletIndex)} className="resume-bullet-btn no-print"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      ))}
                      <button onClick={() => addBullet(experience.id)} className="ide-reset-btn resume-add-bullet-btn no-print"><Plus className="h-3.5 w-3.5" /> Add bullet point</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "grader" && (
          <div className="resume-sheet resume-sheet-plain">
            <div className="sysdesign-nodes-grid resume-grader-form-grid">
              <div className="sysdesign-reqs-section">
                <label className="resume-field-lbl">Target Role Title</label>
                <select value={targetRole} onChange={(event) => setTargetRole(event.target.value)} className={SELECT_CLASS}>
                  {GRADER_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>
              <div className="sysdesign-reqs-section">
                <label className="resume-field-lbl">Resume Content / Work Experience Bullet Points</label>
                <textarea
                  value={resumeText}
                  onChange={(event) => setResumeText(event.target.value)}
                  placeholder="Paste your resume content or click 'Grade Resume' from the Template Builder..."
                  className="behavioral-textarea-field resume-grader-textarea"
                />
              </div>
            </div>

            <div className="resume-grader-actions">
              <button onClick={() => handleScanResume()} disabled={isScanning || resumeText.trim().length < 20} className="sysdesign-audit-btn resume-amber-btn">
                <Sparkles className="h-4 w-4" /> Scan Resume with ATS Engine
              </button>
            </div>

            {isScanning && (
              <div className="popover-body resume-scanning-state">
                <Loader2 className="search-loader resume-scanning-loader" />
                Parsing keywords, quantifying action verbs, and evaluating ATS match score...
              </div>
            )}

            {!isScanning && scanResult && (
              <div className="resume-grader-scorecard">
                <div className="resume-grader-scorecard-header">
                  <div>
                    <span className="popover-header-badge resume-score-badge">Overall ATS Score</span>
                    <h4 className="sysdesign-topic-title resume-score-subtitle">Strong Candidate Profile</h4>
                  </div>
                  <div className="resume-grader-score-box">
                    <span className="resume-grader-score-large">{scanResult.overallScore}</span>
                    <span className="ide-example-label"> / 100</span>
                  </div>
                </div>
                <div className="sysdesign-nodes-grid">
                  {keywordSections.map((section) => (
                    <div key={section.title} className="practice-streak-card resume-kw-card">
                      <span className={`resume-kw-title tone-text-${section.tone}`}>{section.title} ({section.keywords.length})</span>
                      <div className="q-companies-row">
                        {section.keywords.map((keyword) => (
                          <span key={keyword} className={`q-api-badge tone-${section.tone}`}>{section.prefix}{keyword}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="sysdesign-reqs-section">
                  <h4 className="resume-optimizer-heading">AI Bullet Point Impact Optimizer</h4>
                  {scanResult.actionVerbSuggestions.map((item, index) => (
                    <div key={index} className="behavioral-rewrite-panel">
                      <div className="ide-example-label resume-rewrite-before">Before: "{item.original}"</div>
                      <div className="resume-rewrite-after">After: "{item.suggestion}"</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
