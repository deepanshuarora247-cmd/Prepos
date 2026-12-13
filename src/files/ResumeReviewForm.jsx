import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft, FileText, Upload, CheckCircle2, AlertCircle, AlertTriangle,
  Sparkles, Award, RotateCcw, Target, Edit3, Check, Plus, Trash2,
  Briefcase, GraduationCap, Wrench, Loader2, X, Info, Layers,
  ArrowRight, ShieldCheck, User, FolderGit2
} from "lucide-react";
import {
  DRAFT_KEY, ROLE_KEYWORDS, EMPTY_TEMPLATES, EMPTY_FORM_STATE, SAMPLE_RESUME_DATA,
  LOADING_STEPS, SKILL_CATEGORIES, SENIORITY_LEVELS, validateForm, generateClientATSReview
} from "./resumeReviewHelpers";
import "./ResumeReviewForm.css";

function SectionHeader({ icon: Icon, title, subtitle, step, accent }) {
  const toneClass = `tone-${accent}`;
  return (
    <div className="rr-section-header">
      <div className="rr-section-title-wrap">
        <div className={`rr-section-icon-box ${toneClass}`}><Icon className="h-4 w-4" /></div>
        <div><h3 className="rr-section-title">{title}</h3><p className="rr-section-subtitle">{subtitle}</p></div>
      </div>
      {step && <span className={`rr-section-badge ${toneClass}`}>{step}</span>}
    </div>
  );
}

function Field({ label, required, optional, error, children }) {
  return (
    <div className="rr-field-group">
      <label className="rr-label">
        <span>{label} {required && <span className="rr-required">*</span>}</span>
        {optional && <span className="rr-optional">{optional}</span>}
      </label>
      {children}
      {error && <span className="rr-error-text"><AlertCircle className="h-3 w-3" /> {error}</span>}
    </div>
  );
}

function TextInputField({ label, type = "text", placeholder, value, onChange, onBlur, required, optional, error }) {
  const inputClassName = error ? "rr-input is-invalid" : "rr-input";
  return (
    <Field label={label} required={required} optional={optional} error={error}>
      <input type={type} placeholder={placeholder} value={value} onChange={onChange} onBlur={onBlur} className={inputClassName} />
    </Field>
  );
}

function ItemCard({ icon: Icon, iconClassName, title, canRemove, removeLabel = "Remove", onRemove, children }) {
  return (
    <div className="rr-item-card">
      <div className="rr-item-card-header">
        <span className="rr-item-card-index"><Icon className={`h-3.5 w-3.5 ${iconClassName}`} /> {title}</span>
        {canRemove && <button type="button" onClick={onRemove} className="rr-item-remove-btn"><Trash2 className="h-3.5 w-3.5" /> {removeLabel}</button>}
      </div>
      {children}
    </div>
  );
}

function getLoadingStepStatus(stepIndex, submitStep) {
  const stepNumber = stepIndex + 1;
  if (stepIndex < 3 && submitStep > stepNumber) return "done";
  const isActive = stepIndex === 3 ? submitStep >= 4 : submitStep === stepNumber;
  if (isActive) return "active";
  return "";
}

function LoadingOverlay({ targetRole, submitStep }) {
  return (
    <div className="rr-loading-overlay">
      <div className="rr-loading-spinner-wrap"><div className="rr-spinner-ring" /><Loader2 className="h-8 w-8 text-amber-400 animate-spin" /></div>
      <div>
        <h3 className="rr-loading-title">Analyzing Your Technical Profile</h3>
        <p className="rr-loading-subtitle">Benchmarking against {targetRole || "Full Stack Engineer"} screening algorithms...</p>
      </div>
      <div className="rr-loading-steps-list">
        {LOADING_STEPS.map((label, index) => {
          const status = getLoadingStepStatus(index, submitStep);
          let stepIcon = <div className="h-4 w-4 rounded-full border border-slate-700" />;
          if (status === "done") stepIcon = <CheckCircle2 className="h-4 w-4" />;
          else if (status === "active") stepIcon = <Loader2 className="h-4 w-4 animate-spin" />;
          return <div key={label} className={`rr-loading-step-item ${status}`}>{stepIcon}{label}</div>;
        })}
      </div>
    </div>
  );
}

function loadSavedDraft() {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || EMPTY_FORM_STATE; }
  catch { return EMPTY_FORM_STATE; }
}

function ReviewResults({ result, resumeFileName, onNavigateBack, onBackToForm, onReset }) {
  let scoreSummaryText = "Good foundational resume with high potential! Adding more quantified impact metrics and recommended keywords will further boost ATS screening pass rates.";
  if (result.overallScore >= 85) scoreSummaryText = "Outstanding candidate profile! Your technical credentials, action verbs, and skills align strongly with FAANG and Tier-1 engineering criteria.";

  let fileAuditMessage = "No PDF/DOCX file was uploaded. Uploading a document allows validating font encoding and page margins.";
  if (result.hasUploadedFile) fileAuditMessage = `ATS parseable file attached (${resumeFileName}).`;

  return (
    <div className="rr-results-container">
      <div className="rr-banner">
        <div className="rr-banner-info">
          <span className="rr-banner-badge tone-emerald"><CheckCircle2 className="h-3.5 w-3.5" /> Resume Review & ATS Audit Completed</span>
          <h2 className="rr-banner-title">ATS Readiness Report: {result.candidateName}</h2>
          <p className="rr-banner-desc">Benchmark analysis against <strong>{result.targetRole}</strong> role standards at {result.targetCompany}.</p>
        </div>
        <div className="rr-banner-actions">
          {onNavigateBack && <button type="button" onClick={onNavigateBack} className="rr-btn-secondary" title="Return to Dashboard"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>}
          <button type="button" onClick={onBackToForm} className="rr-btn-secondary"><Edit3 className="h-3.5 w-3.5" /> Edit Form Fields</button>
        </div>
      </div>

      <div className="rr-results-hero">
        <div className="rr-results-hero-grid">
          <div>
            <span className="rr-label tone-text-amber">Overall ATS Match Score</span>
            <div className="rr-score-row"><span className="rr-score-badge-large">{result.overallScore}</span><span className="rr-score-max">/ 100</span></div>
            <p className="rr-score-summary">{scoreSummaryText}</p>
          </div>
          <div className="rr-results-submetrics">
            <div className="rr-metric-tile"><span className="rr-metric-tile-lbl">Keyword Match</span><span className="rr-metric-tile-val tone-text-emerald">{result.keywordMatchRate}%</span></div>
            <div className="rr-metric-tile"><span className="rr-metric-tile-lbl">Quantified Impact</span><span className="rr-metric-tile-val tone-text-amber">{result.quantificationRate}%</span></div>
            <div className="rr-metric-tile"><span className="rr-metric-tile-lbl">Section Depth</span><span className="rr-metric-tile-val tone-text-cyan">{result.sectionCompleteness}%</span></div>
            <div className="rr-metric-tile"><span className="rr-metric-tile-lbl">Format Compliance</span><span className="rr-metric-tile-val tone-text-indigo">{result.formatCompliance}%</span></div>
          </div>
        </div>
      </div>

      <div className="rr-results-breakdown-grid">
        <div className="rr-audit-card">
          <div className="rr-audit-card-title"><Sparkles className="h-4 w-4 tone-text-cyan" /> Target Role Skills & Keywords ({result.targetRole})</div>
          <div className="rr-keywords-groups">
            <div>
              <span className="rr-label rr-keywords-group-lbl tone-text-emerald">Matched High-Impact Keywords ({result.matchedKeywords.length})</span>
              <div className="rr-keywords-list">
                {result.matchedKeywords.map((keyword) => <span key={keyword} className="rr-skill-tag tone-emerald">✓ {keyword}</span>)}
              </div>
            </div>
            {result.missingKeywords.length > 0 && (
              <div>
                <span className="rr-label rr-keywords-group-lbl tone-text-rose">Recommended Keywords to Consider ({result.missingKeywords.length})</span>
                <div className="rr-keywords-list">
                  {result.missingKeywords.map((keyword) => <span key={keyword} className="rr-skill-tag tone-rose">+ {keyword}</span>)}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rr-audit-card">
          <div className="rr-audit-card-title"><ShieldCheck className="h-4 w-4 tone-text-emerald" /> Section-by-Section ATS Audit</div>
          <div className="rr-audit-list">
            <div className="rr-audit-item positive"><CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" /><div><strong>Work Experience & Projects:</strong> {result.totalExperienceEntries} experience roles and {result.totalProjects} project entries recorded with clear technical stack breakdown.</div></div>
            <div className="rr-audit-item positive"><CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" /><div><strong>Education & Credentials:</strong> Verified academic history and {result.totalCertifications} industry certifications attached.</div></div>
            <div className={`rr-audit-item ${result.hasUploadedFile ? "positive" : "warning"}`}>
              {result.hasUploadedFile ? <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" /> : <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />}
              <div><strong>Document Upload:</strong> {fileAuditMessage}</div>
            </div>
            {result.quantificationRate < 70 && (
              <div className="rr-audit-item warning"><AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" /><div><strong>Impact Quantification:</strong> {100 - result.quantificationRate}% of bullet points lack numeric metrics. Aim for Google's XYZ formula: "Accomplished [X] as measured by [Y] by doing [Z]".</div></div>
            )}
          </div>
        </div>
      </div>

      <div className="rr-section">
        <SectionHeader icon={Sparkles} title="AI Bullet Point Impact Optimization" subtitle="Comparative before-and-after rewrite suggestions for higher ATS parsing impact" accent="amber" />
        <div className="rr-items-stack">
          {result.actionSuggestions.map((item, index) => (
            <div key={index} className="rr-bullet-opt-card">
              <div className="rr-bullet-opt-original">Original Bullet: "{item.original}"</div>
              <div className="rr-bullet-opt-suggested">Optimized ATS Version: "{item.suggestion}"</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rr-results-actions">
        <button type="button" onClick={onBackToForm} className="rr-btn-secondary"><ArrowRight className="h-3.5 w-3.5 rotate-180" /> Back to Form Editor</button>
        <button type="button" onClick={onReset} className="rr-btn-secondary rr-btn-danger"><RotateCcw className="h-3.5 w-3.5" /> Reset & New Review</button>
      </div>
    </div>
  );
}

export default function ResumeReviewForm({ onNavigateBack }) {
  const [formData, setFormData] = useState(loadSavedDraft());
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [newTagInput, setNewTagInput] = useState("");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [fileError, setFileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0);
  const [reviewResult, setReviewResult] = useState(null);
  const [draftSavedToast, setDraftSavedToast] = useState(false);

  const fileInputRef = useRef(null);
  const firstErrorRef = useRef(null);

  // Auto-save form draft to localStorage and re-validate whenever fields change
  useEffect(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(formData)); } catch {} }, [formData]);
  useEffect(() => { setErrors(validateForm(formData)); }, [formData]);

  const getFieldError = (fieldKey) => (touched[fieldKey] ? errors[fieldKey] : undefined);
  const markFieldTouched = (fieldKey) => setTouched({ ...touched, [fieldKey]: true });
  const getInputClassName = (fieldKey, baseClass = "rr-input") => `${baseClass} ${getFieldError(fieldKey) ? "is-invalid" : ""}`;

  const updateSection = (section, field, value) => setFormData({ ...formData, [section]: { ...formData[section], [field]: value } });
  const addListItem = (section) => setFormData({ ...formData, [section]: [...formData[section], EMPTY_TEMPLATES[section]()] });
  const updateListItem = (section, itemIndex, field, value) => {
    const updatedList = formData[section].map((item, index) => (index === itemIndex ? { ...item, [field]: value } : item));
    setFormData({ ...formData, [section]: updatedList });
  };
  const removeListItem = (section, itemIndex, keepOne = false) => {
    let updatedList = formData[section].filter((_, index) => index !== itemIndex);
    if (keepOne && formData[section].length <= 1) updatedList = [EMPTY_TEMPLATES[section]()];
    setFormData({ ...formData, [section]: updatedList });
  };
  const updateBullets = (experienceIndex, nextBullets) => {
    const updatedExperience = formData.experience.map((item, index) => (index === experienceIndex ? { ...item, bullets: nextBullets } : item));
    setFormData({ ...formData, experience: updatedExperience });
  };

  const addSkillTag = (rawText) => {
    const tag = rawText.trim();
    if (!tag || formData.skills.customTags.includes(tag)) return false;
    updateSection("skills", "customTags", [...formData.skills.customTags, tag]);
    return true;
  };

  const handleAddCustomTag = () => {
    if (addSkillTag(newTagInput)) setNewTagInput("");
  };

  const handleProcessFile = (file) => {
    setFileError("");
    if (!file) return;
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (![".pdf", ".docx", ".doc", ".txt"].includes(extension)) { setFileError("Invalid format. Please upload a PDF, DOCX, DOC, or TXT file."); return; }
    if (file.size > 5 * 1024 * 1024) { setFileError("File size exceeds 5MB limit. Please upload an optimized file."); return; }

    const reader = new FileReader();
    reader.onload = (event) => setFormData({
      ...formData,
      resumeFile: {
        name: file.name, size: file.size, type: file.type || "application/octet-stream",
        uploadTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        simulatedText: typeof event.target.result === "string" ? event.target.result.slice(0, 1500) : "Extracted document stream"
      }
    });
    if (extension === ".txt") reader.readAsText(file);
    else reader.readAsDataURL(file);
  };

  const handleLoadSampleData = () => {
    setFormData(SAMPLE_RESUME_DATA);
    setTouched({});
    setFileError("");
    setDraftSavedToast(true);
    setTimeout(() => setDraftSavedToast(false), 2000);
  };

  const handleResetForm = () => {
    if (!window.confirm("Are you sure you want to reset all fields? Any unsaved progress will be cleared.")) return;
    setFormData(EMPTY_FORM_STATE);
    setTouched({});
    setErrors({});
    setFileError("");
    setReviewResult(null);
    localStorage.removeItem(DRAFT_KEY);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const allTouched = { "personal.fullName": true, "personal.email": true, "personal.phone": true, "personal.location": true, "personal.summary": true, "targetRole.title": true };
    const markSectionTouched = (items, sectionKey, fieldNames) => {
      for (let i = 0; i < items.length; i += 1) for (const fieldName of fieldNames) allTouched[`${sectionKey}[${i}].${fieldName}`] = true;
    };
    markSectionTouched(formData.education, "education", ["institution", "degree", "endYear"]);
    markSectionTouched(formData.experience, "experience", ["company", "role", "startDate", "bullets"]);
    markSectionTouched(formData.projects, "projects", ["title", "techStack", "description"]);
    markSectionTouched(formData.certifications, "certifications", ["name", "issuer"]);
    setTouched(allTouched);

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      document.querySelector(".is-invalid, .rr-error-text")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);
    setSubmitStep(1);
    [600, 1300, 2000].forEach((delayMs, index) => setTimeout(() => setSubmitStep(index + 2), delayMs));

    setTimeout(async () => {
      let finalAnalysis = null;
      try {
        const response = await fetch("/api/resume/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
        if (response.ok) finalAnalysis = await response.json();
      } catch {}

      // Fall back to local ATS scoring if the backend endpoint is unavailable
      finalAnalysis = finalAnalysis || generateClientATSReview(formData);
      try {
        localStorage.setItem("prepos_latest_resume_submission_v1", JSON.stringify(formData));
        localStorage.setItem("prepos_latest_resume_review_v1", JSON.stringify(finalAnalysis));
      } catch {}

      setIsSubmitting(false);
      setReviewResult(finalAnalysis);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 2600);
  };

  if (reviewResult) {
    return (
      <ReviewResults
        result={reviewResult}
        resumeFileName={formData.resumeFile?.name}
        onNavigateBack={onNavigateBack}
        onBackToForm={() => { setReviewResult(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onReset={() => { setReviewResult(null); handleResetForm(); }}
      />
    );
  }
  if (isSubmitting) return <LoadingOverlay targetRole={formData.targetRole.title} submitStep={submitStep} />;

  const { personal, targetRole, education, skills, experience, projects, certifications, resumeFile } = formData;
  const progressSteps = [
    { label: "Personal", done: Boolean(personal.fullName && personal.email && personal.phone && personal.location && personal.summary) },
    { label: "Target Role", done: Boolean(targetRole.title) },
    { label: "Education", done: education.some((item) => item.institution && item.degree) },
    { label: "Skills", done: Boolean(skills.languages || skills.frameworks || skills.customTags.length) },
    { label: "Experience", done: experience.some((item) => item.company && item.role && item.bullets.some((bullet) => bullet.trim())) },
    { label: "Projects", done: projects.some((item) => item.title && item.description) },
    { label: "Certs & File", done: certifications.some((item) => item.name) || Boolean(resumeFile) }
  ];
  const progressPercent = Math.round((progressSteps.filter((step) => step.done).length / progressSteps.length) * 100);
  const currentSuggestedSkills = (ROLE_KEYWORDS[targetRole.title] || ROLE_KEYWORDS["Full Stack Engineer"]).slice(0, 8);
  const errorCount = Object.keys(errors).length;

  const personalContactFields = [
    { label: "Full Name", field: "fullName", type: "text", placeholder: "e.g. Deepanshu Arora" },
    { label: "Email Address", field: "email", type: "email", placeholder: "e.g. deepanshu@example.com" },
    { label: "Phone Number", field: "phone", type: "tel", placeholder: "e.g. +1 (555) 234-5678" },
    { label: "Location / City, Country", field: "location", type: "text", placeholder: "e.g. San Francisco, CA or Remote" }
  ];

  return (
    <form className="rr-container" onSubmit={handleSubmit} noValidate>
      <div className="rr-banner">
        <div className="rr-banner-info">
          <span className="rr-banner-badge"><Sparkles className="h-3.5 w-3.5" /> Complete Resume Review Form</span>
          <h2 className="rr-banner-title">Technical Interview Resume Review</h2>
          <p className="rr-banner-desc">Provide your candidate profile, target role, education, work experience, projects, and resume file for a full ATS audit.</p>
        </div>
        <div className="rr-banner-actions">
          {onNavigateBack && <button type="button" onClick={onNavigateBack} className="rr-btn-secondary" title="Return to Dashboard"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>}
          <button type="button" onClick={handleLoadSampleData} className="rr-btn-secondary rr-btn-sample" title="Populate with FAANG Senior Engineer sample data"><Sparkles className="h-3.5 w-3.5" /> Fill Sample Data</button>
          <button type="button" onClick={handleResetForm} className="rr-btn-secondary rr-btn-danger" title="Clear all fields"><RotateCcw className="h-3.5 w-3.5" /> Reset Form</button>
        </div>
      </div>

      <div className="rr-progress-card">
        <div className="rr-progress-header">
          <div className="rr-progress-title"><Layers className="h-3.5 w-3.5 text-amber-400" /><span>Form Completion Status</span></div>
          <span className="rr-progress-stat">{progressPercent}% Completed</span>
        </div>
        <div className="rr-progress-track"><div className="rr-progress-fill" style={{ width: `${progressPercent}%` }} /></div>
        <div className="rr-progress-steps">
          {progressSteps.map((step) => <span key={step.label} className={`rr-step-pill ${step.done ? "completed" : ""}`}>{step.done ? "✓" : "○"} {step.label}</span>)}
        </div>
      </div>

      {errorCount > 0 && Object.keys(touched).length > 0 && (
        <div className="rr-error-banner" ref={firstErrorRef}>
          <AlertCircle className="rr-error-banner-icon h-5 w-5" />
          <div className="rr-error-banner-content">
            <h4>Please correct {errorCount} required field{errorCount > 1 ? "s" : ""}</h4>
            <p>Some required sections contain missing or invalid information. Please review the highlighted fields below.</p>
          </div>
        </div>
      )}

      {/* SECTION 1: Personal Details */}
      <div className="rr-section">
        <SectionHeader icon={User} title="Personal & Contact Details" subtitle="Your contact links, location, and professional overview" step="Step 1 of 7" accent="amber" />
        <div className="rr-grid-2">
          {personalContactFields.map((item) => (
            <Field key={item.field} label={item.label} required error={getFieldError(`personal.${item.field}`)}>
              <div className="rr-input-wrapper">
                <input type={item.type} placeholder={item.placeholder} value={personal[item.field]} onChange={(event) => updateSection("personal", item.field, event.target.value)} onBlur={() => markFieldTouched(`personal.${item.field}`)} className={getInputClassName(`personal.${item.field}`)} />
              </div>
            </Field>
          ))}
        </div>
        <div className="rr-grid-3">
          <TextInputField label="Portfolio / Website" optional="Optional" type="url" placeholder="https://yourportfolio.dev" value={personal.portfolio} error={getFieldError("personal.portfolio")} onChange={(event) => updateSection("personal", "portfolio", event.target.value)} onBlur={() => markFieldTouched("personal.portfolio")} />
          <TextInputField label="GitHub Profile" optional="Optional" placeholder="github.com/username" value={personal.github} onChange={(event) => updateSection("personal", "github", event.target.value)} />
          <TextInputField label="LinkedIn Profile" optional="Optional" placeholder="linkedin.com/in/username" value={personal.linkedin} onChange={(event) => updateSection("personal", "linkedin", event.target.value)} />
        </div>
        <Field label="Professional Summary & Bio" required optional="Minimum 25 characters" error={getFieldError("personal.summary")}>
          <textarea rows={3} placeholder="Highlight your engineering expertise, key tech stacks, and high-impact career accomplishments..." value={personal.summary} onChange={(event) => updateSection("personal", "summary", event.target.value)} onBlur={() => markFieldTouched("personal.summary")} className={getInputClassName("personal.summary", "rr-textarea")} />
        </Field>
      </div>

      {/* SECTION 2: Target Job Role */}
      <div className="rr-section">
        <SectionHeader icon={Target} title="Target Job Role & Benchmarking" subtitle="Tailor the ATS keyword scoring against your target engineering position" step="Step 2 of 7" accent="indigo" />
        <div className="rr-grid-3">
          <Field label="Target Role Title" required error={getFieldError("targetRole.title")}>
            <select value={targetRole.title} onChange={(event) => updateSection("targetRole", "title", event.target.value)} onBlur={() => markFieldTouched("targetRole.title")} className={getInputClassName("targetRole.title", "rr-select")}>
              {Object.keys(ROLE_KEYWORDS).map((role) => <option key={role} value={role}>{role}</option>)}
            </select>
          </Field>
          <TextInputField label="Target Company / Industry" optional="Optional" placeholder="e.g. Meta, Stripe, Amazon, Fintech" value={targetRole.company} onChange={(event) => updateSection("targetRole", "company", event.target.value)} />
          <Field label="Seniority Level">
            <select value={targetRole.level} onChange={(event) => updateSection("targetRole", "level", event.target.value)} className="rr-select">
              {SENIORITY_LEVELS.map(([levelValue, levelLabel]) => <option key={levelValue} value={levelValue}>{levelLabel}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Target Job Description / Key Requirements" optional="Paste job posting to cross-reference ATS keywords">
          <textarea rows={2} placeholder="Paste the job description from LinkedIn, Indeed, or company careers page to test keyword compatibility..." value={targetRole.jobDescription} onChange={(event) => updateSection("targetRole", "jobDescription", event.target.value)} className="rr-textarea" />
        </Field>
      </div>

      {/* SECTION 3: Education */}
      <div className="rr-section">
        <SectionHeader icon={GraduationCap} title="Education & Academic History" subtitle="Add university degrees, colleges, or bootcamps" step="Step 3 of 7" accent="purple" />
        {errors.education && <span className="rr-error-text"><AlertCircle className="h-3 w-3" /> {errors.education}</span>}
        <div className="rr-items-stack">
          {education.map((educationItem, index) => (
            <ItemCard key={educationItem.id || index} icon={GraduationCap} iconClassName="text-purple-400" title={`Education Entry #${index + 1}`} canRemove={education.length > 1} onRemove={() => removeListItem("education", index, true)}>
              <div className="rr-grid-2">
                <TextInputField label="Institution / University" required placeholder="e.g. UC Berkeley, MIT, Stanford" value={educationItem.institution} error={getFieldError(`education[${index}].institution`)} onChange={(event) => updateListItem("education", index, "institution", event.target.value)} onBlur={() => markFieldTouched(`education[${index}].institution`)} />
                <TextInputField label="Degree" required placeholder="e.g. B.S. in Computer Science" value={educationItem.degree} error={getFieldError(`education[${index}].degree`)} onChange={(event) => updateListItem("education", index, "degree", event.target.value)} onBlur={() => markFieldTouched(`education[${index}].degree`)} />
              </div>
              <div className="rr-grid-3">
                <TextInputField label="Major / Field of Study" optional="Optional" placeholder="e.g. Software Engineering" value={educationItem.fieldOfStudy} onChange={(event) => updateListItem("education", index, "fieldOfStudy", event.target.value)} />
                <TextInputField label="Graduation Year / Dates" required placeholder="e.g. 2016 - 2020 or 2024" value={educationItem.endYear} error={getFieldError(`education[${index}].endYear`)} onChange={(event) => updateListItem("education", index, "endYear", event.target.value)} onBlur={() => markFieldTouched(`education[${index}].endYear`)} />
                <TextInputField label="GPA / Honors" optional="Optional" placeholder="e.g. 3.8 / 4.0, Magna Cum Laude" value={educationItem.gpa} onChange={(event) => updateListItem("education", index, "gpa", event.target.value)} />
              </div>
            </ItemCard>
          ))}
          <button type="button" onClick={() => addListItem("education")} className="rr-add-item-btn"><Plus className="h-4 w-4" /> Add Another Education Entry</button>
        </div>
      </div>

      {/* SECTION 4: Technical Skills */}
      <div className="rr-section">
        <SectionHeader icon={Wrench} title="Technical Skills & Competencies" subtitle="Categorized skills and interactive tags for ATS parsing" step="Step 4 of 7" accent="cyan" />
        {errors.skills && <span className="rr-error-text"><AlertCircle className="h-3 w-3" /> {errors.skills}</span>}
        <div className="rr-grid-2">
          {SKILL_CATEGORIES.map(([fieldKey, label, placeholder]) => (
            <TextInputField key={fieldKey} label={label} placeholder={placeholder} value={skills[fieldKey]} onChange={(event) => updateSection("skills", fieldKey, event.target.value)} />
          ))}
        </div>
        <div className="rr-skills-cloud-wrap">
          <label className="rr-label"><span>Dynamic Custom Skill Tags</span><span className="rr-optional">Type and press Enter or click Add</span></label>
          <div className="rr-tag-input-row">
            <input type="text" placeholder="Type a skill (e.g. WebSockets, OAuth2, Microservices)..." value={newTagInput} onChange={(event) => setNewTagInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); handleAddCustomTag(); } }} className="rr-input rr-input-flex" />
            <button type="button" onClick={handleAddCustomTag} className="rr-btn-secondary rr-btn-add-tag"><Plus className="h-3.5 w-3.5" /> Add Tag</button>
          </div>
          {skills.customTags?.length > 0 && (
            <div className="rr-tags-container">
              {skills.customTags.map((tag) => (
                <span key={tag} className="rr-skill-tag">
                  {tag}
                  <button type="button" onClick={() => updateSection("skills", "customTags", skills.customTags.filter((item) => item !== tag))} className="rr-skill-tag-remove" title={`Remove ${tag}`}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
          )}
          <div className="rr-suggested-skills-box">
            <span className="rr-suggested-label">Suggested for {targetRole.title}:</span>
            {currentSuggestedSkills.map((skill) => (
              <button key={skill} type="button" onClick={() => addSkillTag(skill)} className="rr-suggested-tag-btn" title={`Click to add ${skill}`}>+ {skill}</button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 5: Work Experience */}
      <div className="rr-section">
        <SectionHeader icon={Briefcase} title="Work Experience & Accomplishments" subtitle="Add career roles and high-impact achievement bullet points" step="Step 5 of 7" accent="amber" />
        <div className="rr-items-stack-lg">
          {experience.map((experienceItem, index) => (
            <ItemCard key={experienceItem.id || index} icon={Briefcase} iconClassName="text-amber-400" title={`Experience Position #${index + 1}`} canRemove={experience.length > 1} removeLabel="Remove Role" onRemove={() => removeListItem("experience", index)}>
              <div className="rr-grid-2">
                <TextInputField label="Job Title / Role" required placeholder="e.g. Senior Software Engineer" value={experienceItem.role} error={getFieldError(`experience[${index}].role`)} onChange={(event) => updateListItem("experience", index, "role", event.target.value)} onBlur={() => markFieldTouched(`experience[${index}].role`)} />
                <TextInputField label="Company Name" required placeholder="e.g. Stripe, Uber, Google" value={experienceItem.company} error={getFieldError(`experience[${index}].company`)} onChange={(event) => updateListItem("experience", index, "company", event.target.value)} onBlur={() => markFieldTouched(`experience[${index}].company`)} />
              </div>
              <div className="rr-grid-3">
                <TextInputField label="Location" optional="Optional" placeholder="e.g. San Francisco, CA or Remote" value={experienceItem.location} onChange={(event) => updateListItem("experience", index, "location", event.target.value)} />
                <TextInputField label="Start Date" required placeholder="e.g. Jan 2022" value={experienceItem.startDate} error={getFieldError(`experience[${index}].startDate`)} onChange={(event) => updateListItem("experience", index, "startDate", event.target.value)} onBlur={() => markFieldTouched(`experience[${index}].startDate`)} />
                <Field label="End Date" optional={<label className="rr-current-checkbox-label"><input type="checkbox" checked={experienceItem.isCurrent} onChange={(event) => updateListItem("experience", index, "isCurrent", event.target.checked)} className="rr-current-checkbox" />Present</label>}>
                  <input type="text" placeholder="e.g. Present or Dec 2023" value={experienceItem.isCurrent ? "Present" : experienceItem.endDate} disabled={experienceItem.isCurrent} onChange={(event) => updateListItem("experience", index, "endDate", event.target.value)} className="rr-input" />
                </Field>
              </div>
              <Field label="Key Achievements & Responsibilities" required optional="Use metrics & action verbs (e.g. 'reduced latency by 35%')" error={getFieldError(`experience[${index}].bullets`)}>
                <div className="rr-bullets-list">
                  {experienceItem.bullets.map((bullet, bulletIndex) => (
                    <div key={bulletIndex} className="rr-bullet-row">
                      <span className="rr-bullet-dot">•</span>
                      <textarea rows={2} placeholder="e.g. Architected microservices in Go & Node.js processing 50K+ QPS, improving P99 latency by 38%..." value={bullet} onChange={(event) => updateBullets(index, experienceItem.bullets.map((item, itemIdx) => (itemIdx === bulletIndex ? event.target.value : item)))} className="rr-textarea rr-bullet-textarea" />
                      {experienceItem.bullets.length > 1 && (
                        <button type="button" onClick={() => updateBullets(index, experienceItem.bullets.filter((_, itemIdx) => itemIdx !== bulletIndex))} className="rr-bullet-remove-btn" title="Delete bullet point"><Trash2 className="h-3.5 w-3.5" /></button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={() => updateBullets(index, [...experienceItem.bullets, ""])} className="rr-btn-secondary rr-add-bullet-btn"><Plus className="h-3.5 w-3.5" /> Add Bullet Point</button>
                </div>
              </Field>
            </ItemCard>
          ))}
          <button type="button" onClick={() => addListItem("experience")} className="rr-add-item-btn"><Plus className="h-4 w-4" /> Add Another Experience Position</button>
        </div>
      </div>

      {/* SECTION 6: Projects */}
      <div className="rr-section">
        <SectionHeader icon={FolderGit2} title="Technical Projects & Portfolio" subtitle="Showcase open-source, production systems, and capstone applications" step="Step 6 of 7" accent="emerald" />
        <div className="rr-items-stack-lg">
          {projects.map((project, index) => (
            <ItemCard key={project.id || index} icon={FolderGit2} iconClassName="text-emerald-400" title={`Project Entry #${index + 1}`} canRemove={projects.length > 1} removeLabel="Remove Project" onRemove={() => removeListItem("projects", index)}>
              <div className="rr-grid-2">
                <TextInputField label="Project Title" required placeholder="e.g. CloudPulse Distributed Observability" value={project.title} error={getFieldError(`projects[${index}].title`)} onChange={(event) => updateListItem("projects", index, "title", event.target.value)} onBlur={() => markFieldTouched(`projects[${index}].title`)} />
                <TextInputField label="Tech Stack Used" required placeholder="e.g. React, TypeScript, Go, Kafka, Docker" value={project.techStack} error={getFieldError(`projects[${index}].techStack`)} onChange={(event) => updateListItem("projects", index, "techStack", event.target.value)} onBlur={() => markFieldTouched(`projects[${index}].techStack`)} />
              </div>
              <div className="rr-grid-2">
                <TextInputField label="GitHub Repository URL" optional="Optional" type="url" placeholder="https://github.com/username/project" value={project.githubUrl} onChange={(event) => updateListItem("projects", index, "githubUrl", event.target.value)} />
                <TextInputField label="Live Demo URL" optional="Optional" type="url" placeholder="https://projectdemo.com" value={project.demoUrl} onChange={(event) => updateListItem("projects", index, "demoUrl", event.target.value)} />
              </div>
              <Field label="Project Description & Highlights" required error={getFieldError(`projects[${index}].description`)}>
                <textarea rows={2} placeholder="Explain what problem this solved, architecture decisions, and performance metrics..." value={project.description} onChange={(event) => updateListItem("projects", index, "description", event.target.value)} onBlur={() => markFieldTouched(`projects[${index}].description`)} className={getInputClassName(`projects[${index}].description`, "rr-textarea")} />
              </Field>
            </ItemCard>
          ))}
          <button type="button" onClick={() => addListItem("projects")} className="rr-add-item-btn"><Plus className="h-4 w-4" /> Add Another Project</button>
        </div>
      </div>

      {/* SECTION 7: Certifications & Resume File Upload */}
      <div className="rr-section">
        <SectionHeader icon={Award} title="Certifications & Resume File Upload" subtitle="Add verified certifications and attach your resume document" step="Step 7 of 7" accent="orange" />
        <div className="rr-items-stack">
          <label className="rr-label"><span>Certifications & Cloud Badges</span><span className="rr-optional">e.g. AWS, CKA, Google Cloud, Meta</span></label>
          {certifications.map((certification, index) => (
            <ItemCard key={certification.id || index} icon={Award} iconClassName="text-amber-400" title={`Certification #${index + 1}`} canRemove={certifications.length > 1} onRemove={() => removeListItem("certifications", index)}>
              <div className="rr-grid-3">
                <TextInputField label="Certification Name" placeholder="e.g. AWS Certified Solutions Architect" value={certification.name} onChange={(event) => updateListItem("certifications", index, "name", event.target.value)} />
                <TextInputField label="Issuing Organization" placeholder="e.g. Amazon Web Services (AWS)" value={certification.issuer} onChange={(event) => updateListItem("certifications", index, "issuer", event.target.value)} />
                <TextInputField label="Issue Year / Verification Link" placeholder="e.g. 2023 or verify URL" value={certification.issueDate} onChange={(event) => updateListItem("certifications", index, "issueDate", event.target.value)} />
              </div>
            </ItemCard>
          ))}
          <button type="button" onClick={() => addListItem("certifications")} className="rr-add-item-btn rr-add-cert-btn"><Plus className="h-3.5 w-3.5" /> Add Another Certification</button>
        </div>

        <div className="rr-upload-section">
          <label className="rr-label rr-upload-label"><span>Attach Resume File (PDF, DOCX, DOC, TXT)</span><span className="rr-optional">Max file size 5MB</span></label>
          <input ref={fileInputRef} type="file" accept=".pdf,.docx,.doc,.txt" onChange={(event) => event.target.files?.[0] && handleProcessFile(event.target.files[0])} className="rr-hidden-input" />
          {!resumeFile ? (
            <div
              className={`rr-upload-zone ${isDraggingFile ? "is-dragging" : ""} ${fileError ? "is-invalid" : ""}`}
              onDragOver={(event) => { event.preventDefault(); setIsDraggingFile(true); }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={(event) => { event.preventDefault(); setIsDraggingFile(false); if (event.dataTransfer.files?.[0]) handleProcessFile(event.dataTransfer.files[0]); }}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="rr-upload-icon-circle"><Upload className="h-6 w-6" /></div>
              <div>
                <h4 className="rr-upload-title">Click to upload or drag & drop your resume file</h4>
                <p className="rr-upload-sub">Supports PDF, DOCX, DOC, or TXT. Our parser checks fonts, formatting, and keyword density.</p>
              </div>
              <span className="rr-upload-limits">Maximum file size: 5 MB</span>
              {fileError && <span className="rr-error-text rr-upload-error"><AlertCircle className="h-3.5 w-3.5" /> {fileError}</span>}
            </div>
          ) : (
            <div className="rr-file-preview-card">
              <div className="rr-file-preview-left">
                <div className="rr-file-icon-box"><FileText className="h-5 w-5" /></div>
                <div className="rr-file-info">
                  <span className="rr-file-name">{resumeFile.name}</span>
                  <div className="rr-file-meta">
                    <span>{(resumeFile.size / 1024).toFixed(1)} KB</span><span>•</span>
                    <span className="tone-text-emerald">Ready for parsing</span><span>•</span>
                    <span>Uploaded {resumeFile.uploadTime}</span>
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => { setFormData({ ...formData, resumeFile: null }); setFileError(""); if (fileInputRef.current) fileInputRef.current.value = ""; }} className="rr-file-remove-btn" title="Remove attached file">
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rr-submit-bar">
        <div className="rr-submit-info"><Info className="h-4 w-4 text-amber-400" /><span>Ready to review? Submitting will run our comprehensive ATS scoring engine and highlight optimization recommendations.</span></div>
        <div className="rr-submit-actions">
          {draftSavedToast && <span className="rr-sample-toast"><Check className="h-3.5 w-3.5" /> Sample loaded!</span>}
          <button type="submit" className="rr-submit-btn"><Sparkles className="h-4 w-4" /> Submit for Full Resume Review</button>
        </div>
      </div>
    </form>
  );
}
