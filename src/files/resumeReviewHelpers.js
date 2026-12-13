export const DRAFT_KEY = "prepos_resume_form_draft_v1";

export const ROLE_KEYWORDS = {
  "Full Stack Engineer": ["React", "TypeScript", "Node.js", "Next.js", "PostgreSQL", "Docker", "GraphQL", "AWS", "Redis", "REST APIs", "CI/CD", "Jest"],
  "Senior Backend Engineer": ["Go", "Python", "Java", "Microservices", "Kafka", "PostgreSQL", "Kubernetes", "Redis", "Distributed Systems", "gRPC", "Docker", "AWS"],
  "Frontend Architect": ["React", "TypeScript", "Next.js", "Web Performance", "State Management", "TailwindCSS", "Webpack", "Vite", "Accessibility (a11y)", "Design Systems"],
  "DevOps & Cloud Engineer": ["AWS", "Kubernetes", "Terraform", "Docker", "CI/CD", "Prometheus", "Grafana", "Linux", "Python", "Bash", "Ansible", "Helm"],
  "AI / Machine Learning Engineer": ["Python", "PyTorch", "TensorFlow", "Scikit-Learn", "LLMs", "RAG", "Transformers", "SQL", "Docker", "Hugging Face", "MLOps", "NumPy"],
  "Mobile Software Engineer": ["React Native", "Swift", "Kotlin", "Flutter", "iOS", "Android", "TypeScript", "Mobile Architecture", "REST APIs", "CI/CD for Mobile"]
};

export const EMPTY_TEMPLATES = {
  education: () => ({ id: `edu-${Date.now()}`, institution: "", degree: "", fieldOfStudy: "", startYear: "", endYear: "", gpa: "" }),
  experience: () => ({ id: `exp-${Date.now()}`, company: "", role: "", location: "", employmentType: "Full-Time", startDate: "", endDate: "", isCurrent: false, bullets: [""] }),
  projects: () => ({ id: `proj-${Date.now()}`, title: "", techStack: "", demoUrl: "", githubUrl: "", description: "" }),
  certifications: () => ({ id: `cert-${Date.now()}`, name: "", issuer: "", issueDate: "", credentialUrl: "" })
};

export const EMPTY_FORM_STATE = {
  personal: { fullName: "", email: "", phone: "", location: "", portfolio: "", github: "", linkedin: "", summary: "" },
  targetRole: { title: "Full Stack Engineer", company: "", level: "Senior (5-8 yrs)", jobDescription: "" },
  education: [{ ...EMPTY_TEMPLATES.education(), id: "edu-init-1" }],
  skills: { languages: "", frameworks: "", cloudDevOps: "", databases: "", customTags: [] },
  experience: [{ ...EMPTY_TEMPLATES.experience(), id: "exp-init-1" }],
  projects: [{ ...EMPTY_TEMPLATES.projects(), id: "proj-init-1" }],
  certifications: [{ ...EMPTY_TEMPLATES.certifications(), id: "cert-init-1" }],
  resumeFile: null
};

export const SAMPLE_RESUME_DATA = {
  personal: {
    fullName: "Deepanshu Arora", email: "deepanshu.arora@example.com", phone: "+1 (555) 234-5678",
    location: "San Francisco, CA (Open to Remote)", portfolio: "https://deepanshu-portfolio.dev",
    github: "github.com/deepanshu-dev", linkedin: "linkedin.com/in/deepanshu-arora",
    summary: "Senior Full Stack Engineer with 5+ years of experience engineering high-throughput web applications, fault-tolerant microservices, and reactive user interfaces. Specialist in React, TypeScript, Node.js, and distributed system architectures processing 50K+ QPS."
  },
  targetRole: {
    title: "Full Stack Engineer", company: "Meta / Stripe", level: "Senior (5-8 yrs)",
    jobDescription: "Seeking a Senior Full Stack Engineer experienced in React, TypeScript, scalable Node.js microservices, GraphQL, Redis caching, and cloud deployments on AWS/Kubernetes."
  },
  education: [{ id: "edu-1", institution: "University of California, Berkeley", degree: "B.S. in Computer Science & Engineering", fieldOfStudy: "Computer Science", startYear: "2016", endYear: "2020", gpa: "3.85 / 4.0 (Dean's Honor List)" }],
  skills: {
    languages: "TypeScript, JavaScript (ES6+), Python, Go, SQL",
    frameworks: "React 18, Next.js, Node.js, Express, TailwindCSS, Redux Toolkit",
    cloudDevOps: "AWS (Lambda, S3, EC2, ECS), Docker, Kubernetes, GitHub Actions, Terraform",
    databases: "PostgreSQL, MongoDB, Redis, GraphQL, Apache Kafka",
    customTags: ["Microservices", "RESTful APIs", "System Design", "OAuth 2.0", "WebSockets"]
  },
  experience: [
    {
      id: "exp-1", company: "Stripe", role: "Senior Full Stack Engineer", location: "San Francisco, CA",
      employmentType: "Full-Time", startDate: "Jan 2022", endDate: "Present", isCurrent: true,
      bullets: [
        "Architected 12+ RESTful microservices processing 50,000+ QPS, decreasing P99 latency by 38% through Redis query caching.",
        "Optimized enterprise React dashboard load performance, shrinking bundle size by 42% utilizing route-based code-splitting and memoization.",
        "Mentored 6 junior engineers and led migration from monolithic codebase to containerized Kubernetes microservices with 99.99% uptime."
      ]
    },
    {
      id: "exp-2", company: "Uber", role: "Software Engineer II", location: "San Francisco, CA",
      employmentType: "Full-Time", startDate: "Jul 2020", endDate: "Dec 2021", isCurrent: false,
      bullets: [
        "Engineered real-time driver telemetry tracking service using WebSocket connections serving 2M+ active drivers simultaneously.",
        "Implemented Redis caching layer for geospatial queries, reducing database query load by 65% during peak dispatch hours.",
        "Collaborated with cross-functional UX team to redesign driver onboarding UI, accelerating completion rate by 14%."
      ]
    }
  ],
  projects: [
    { id: "proj-1", title: "CloudPulse Distributed Telemetry Dashboard", techStack: "React, TypeScript, Go, Apache Kafka, TimescaleDB, Docker", demoUrl: "https://cloudpulse.dev", githubUrl: "https://github.com/deepanshu-dev/cloudpulse", description: "Real-time streaming observability system visualizing 100k+ events/sec with sub-second latency, featuring custom metric alerting and dynamic visual charting." },
    { id: "proj-2", title: "HyperKV High-Performance Key-Value Store", techStack: "Go, Raft Consensus, gRPC, Protobuf, Docker", demoUrl: "", githubUrl: "https://github.com/deepanshu-dev/hyperkv", description: "Distributed fault-tolerant in-memory key-value database implementing Raft consensus for leader election and linearizable replication across clusters." }
  ],
  certifications: [
    { id: "cert-1", name: "AWS Certified Solutions Architect – Professional", issuer: "Amazon Web Services (AWS)", issueDate: "2023", credentialUrl: "https://aws.amazon.com/verification/AWS-PRO-987654" },
    { id: "cert-2", name: "Certified Kubernetes Administrator (CKA)", issuer: "Cloud Native Computing Foundation (CNCF)", issueDate: "2022", credentialUrl: "https://cncf.io/verify/CKA-123456" }
  ],
  resumeFile: { name: "Deepanshu_Arora_Senior_SWE_Resume.pdf", size: 215420, type: "application/pdf", uploadTime: "Recently uploaded", simulatedText: "Senior Full Stack Engineer with 5+ years building distributed applications..." }
};

export const LOADING_STEPS = [
  "Parsing candidate contact, education, and credentials...",
  "Matching technical skills against Tier-1 company standards...",
  "Auditing bullet points for XYZ formula and numeric quantification...",
  "Synthesizing ATS readiness score and recommendations..."
];

export const SKILL_CATEGORIES = [
  ["languages", "Programming Languages", "e.g. TypeScript, JavaScript, Python, Go, Java, SQL"],
  ["frameworks", "Frameworks & Libraries", "e.g. React, Next.js, Node.js, Express, TailwindCSS"],
  ["cloudDevOps", "Cloud & DevOps Tools", "e.g. AWS, Docker, Kubernetes, Terraform, CI/CD"],
  ["databases", "Databases & Architectures", "e.g. PostgreSQL, Redis, MongoDB, GraphQL, Kafka"]
];

export const SENIORITY_LEVELS = [
  ["Entry-Level (0-2 yrs)", "Entry-Level / New Grad (0-2 yrs)"],
  ["Mid-Level (2-5 yrs)", "Mid-Level (2-5 yrs)"],
  ["Senior (5-8 yrs)", "Senior (5-8 yrs)"],
  ["Staff / Principal (8+ yrs)", "Staff / Principal (8+ yrs)"]
];

export function validateForm(data) {
  const errs = {};
  const { personal, targetRole, education, skills, experience, projects, certifications } = data;
  const req = (key, val, msg) => { if (!val?.trim()) errs[key] = msg; };

  req("personal.fullName", personal.fullName, "Full name is required");
  if (!personal.email?.trim()) errs["personal.email"] = "Email address is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email.trim())) errs["personal.email"] = "Please enter a valid email address (e.g., name@example.com)";

  if (!personal.phone?.trim()) errs["personal.phone"] = "Phone number is required";
  else if (!/^[+\d\s\-()]{7,25}$/.test(personal.phone.trim())) errs["personal.phone"] = "Enter a valid phone number (at least 7 digits)";

  req("personal.location", personal.location, "Location is required (e.g. 'San Francisco, CA' or 'Remote')");
  if (!personal.summary?.trim()) errs["personal.summary"] = "Professional summary is required for ATS screening";
  else if (personal.summary.trim().length < 25) errs["personal.summary"] = "Summary should be at least 25 characters for meaningful review";

  if (personal.portfolio?.trim() && !/^https?:\/\/.+/i.test(personal.portfolio.trim())) {
    errs["personal.portfolio"] = "Portfolio link must start with http:// or https://";
  }
  req("targetRole.title", targetRole.title, "Target job title is required");

  if (!education?.length) errs.education = "At least one education entry is required";
  else education.forEach((edu, i) => {
    req(`education[${i}].institution`, edu.institution, "Institution / University is required");
    req(`education[${i}].degree`, edu.degree, "Degree is required (e.g. B.S., M.S., B.Tech)");
    req(`education[${i}].endYear`, edu.endYear, "Graduation year or expected date is required");
  });

  if (![skills.languages, skills.frameworks, skills.cloudDevOps, skills.databases].some((s) => s?.trim()) && !skills.customTags?.length) {
    errs.skills = "Please provide at least some technical skills or languages";
  }

  experience?.forEach((exp, i) => {
    if (exp.company?.trim() || exp.role?.trim() || exp.bullets?.some((b) => b?.trim())) {
      req(`experience[${i}].role`, exp.role, "Job role/title is required");
      req(`experience[${i}].company`, exp.company, "Company name is required");
      req(`experience[${i}].startDate`, exp.startDate, "Start date is required");
      if (!exp.bullets?.some((b) => b.trim())) errs[`experience[${i}].bullets`] = "Add at least one achievement or responsibility bullet point";
    }
  });

  projects?.forEach((proj, i) => {
    if (proj.title?.trim() || proj.techStack?.trim() || proj.description?.trim()) {
      req(`projects[${i}].title`, proj.title, "Project title is required");
      req(`projects[${i}].techStack`, proj.techStack, "Key tech stack / technologies used is required");
      req(`projects[${i}].description`, proj.description, "Project description is required");
    }
  });

  certifications?.forEach((cert, i) => {
    if (cert.name?.trim() || cert.issuer?.trim()) {
      req(`certifications[${i}].name`, cert.name, "Certification name is required");
      req(`certifications[${i}].issuer`, cert.issuer, "Issuing organization is required");
    }
  });

  return errs;
}

export function generateClientATSReview(data) {
  const roleKey = data.targetRole.title || "Full Stack Engineer";
  const keywords = ROLE_KEYWORDS[roleKey] || ROLE_KEYWORDS["Full Stack Engineer"];
  const allText = [
    data.personal.summary, data.skills.languages, data.skills.frameworks,
    data.skills.cloudDevOps, data.skills.databases, ...(data.skills.customTags || []),
    ...data.experience.map((e) => `${e.role} ${e.company} ${e.bullets.join(" ")}`),
    ...data.projects.map((p) => `${p.title} ${p.techStack} ${p.description}`),
    ...data.certifications.map((c) => `${c.name} ${c.issuer}`),
    data.resumeFile?.name || "", data.resumeFile?.simulatedText || ""
  ].join(" ").toLowerCase();

  const matched = keywords.filter((kw) => allText.includes(kw.toLowerCase()));
  const missing = keywords.filter((kw) => !allText.includes(kw.toLowerCase()));
  const allBullets = data.experience.flatMap((e) => e.bullets).filter((b) => b.trim());
  const metricRate = allBullets.length
    ? Math.round((allBullets.filter((b) => /\b(\d+%?|\$\d+|\d+k|\d+M|\d+x|\d+\+)\b/i.test(b)).length / allBullets.length) * 100)
    : 50;
  const keywordScore = Math.min(100, Math.round((matched.length / Math.max(1, keywords.length)) * 100));
  const sectionScore = 95;
  const formatScore = data.resumeFile ? 92 : 86;
  const overallScore = Math.round(keywordScore * 0.35 + metricRate * 0.35 + sectionScore * 0.15 + formatScore * 0.15);

  return {
    overallScore: Math.max(68, overallScore),
    keywordMatchRate: keywordScore,
    quantificationRate: metricRate,
    sectionCompleteness: sectionScore,
    formatCompliance: formatScore,
    matchedKeywords: matched,
    missingKeywords: missing,
    actionSuggestions: [
      { original: allBullets[0] || "Worked on building software microservices...", suggestion: `Architected and scaled distributed services for ${roleKey}, improving system latency by 35% across high-throughput production clusters.` },
      { original: allBullets[1] || "Responsible for database queries and user interfaces...", suggestion: "Implemented optimized indexing and caching layers, cutting database response times by 48% under concurrent traffic loads." }
    ],
    submittedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    candidateName: data.personal.fullName,
    targetRole: data.targetRole.title,
    targetCompany: data.targetRole.company || "Tier-1 Tech Company",
    totalExperienceEntries: data.experience.length,
    totalProjects: data.projects.length,
    totalCertifications: data.certifications.length,
    hasUploadedFile: Boolean(data.resumeFile)
  };
}
