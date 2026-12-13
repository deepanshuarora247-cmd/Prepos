import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft, BookOpen, Play, Pause, CheckCircle2, Award,
  FileText, HelpCircle, MessageSquare, Send, Loader2, Check,
  Volume2, VolumeX, Maximize2
} from "lucide-react";
import "./CoursePlayerView.css";

const STORAGE_KEY_PROGRESS = "prepos_course_progress_v1";

const FALLBACK_COURSES = [
  {
    id: "dsa-deep-dive",
    title: "Data Structures & Algorithms Deep Dive",
    instructor: "Ex-Google Staff Engineer",
    instructorRole: "Former Lead Tech Interviewer @ Google",
    level: "Intermediate to Advanced",
    duration: "24 hours • 82 lessons",
    rating: 4.9,
    enrolled: "14.2k students",
    category: "Algorithms",
    description: "Master all core patterns required for Tier-1 coding interviews: Two Pointers, Sliding Window, Dynamic Programming, and Graph Traversals.",
    topics: ["Arrays & HashMaps", "Trees & Graphs", "Dynamic Programming", "Bit Manipulation"],
    modules: [
      {
        id: "mod-1",
        title: "Module 1: Sliding Window & Two Pointers",
        lessons: [
          {
            id: "les-1-1",
            title: "Fixed vs Dynamic Window Patterns",
            duration: "18 min",
            type: "video",
            summary: "Learn when to shrink or expand windows, handling subarray constraints with O(N) complexity.",
            videoUrl: "https://www.youtube.com/embed/GcT7V3L4DG4",
            sampleMp4: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            transcript: "In this lesson, we breakdown the fundamental difference between fixed length sliding windows and dynamic sliding windows.",
            theory: `### Sliding Window Strategy
The Sliding Window pattern is used to perform required operations on a specific window size.

#### Key Principles:
1. **Right Pointer**: Expands the window by incorporating new elements.
2. **Left Pointer**: Shrinks the window when constraints are violated.

\`\`\`javascript
function maxSubarraySum(arr, k) {
  let maxSum = 0, windowSum = 0;
  for (let i = 0; i < arr.length; i++) {
    windowSum += arr[i];
    if (i >= k - 1) {
      maxSum = Math.max(maxSum, windowSum);
      windowSum -= arr[i - k];
    }
  }
  return maxSum;
}
\`\`\``,
            quiz: {
              question: "What is the primary advantage of the Sliding Window technique over brute-force nested loops?",
              options: [
                "It reduces space complexity to O(1) in all cases.",
                "It reduces time complexity from O(N^2) to O(N) by reusing computation of overlapping subarrays.",
                "It guarantees recursive call stack safety.",
                "It works on unsorted string permutations only."
              ],
              correctIndex: 1,
              explanation: "Sliding window avoids re-calculating overlapping subproblem sums by maintaining a running state."
            }
          },
          {
            id: "les-1-2",
            title: "Fruit Into Baskets & At Most K Distinct",
            duration: "24 min",
            type: "video",
            summary: "Detailed walkthrough of two-pointer state contraction using hash maps.",
            videoUrl: "https://www.youtube.com/embed/EXzl7bLzCis",
            sampleMp4: "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
            transcript: "We analyze how to maintain at most K unique keys in a Map while moving the right pointer forward.",
            theory: "### At Most K Distinct Pattern\nUse a Map to track key frequencies.",
            quiz: {
              question: "When should the left pointer be incremented in an 'At Most K Distinct' problem?",
              options: [
                "When the number of unique elements exceeds K.",
                "Every time the right pointer moves.",
                "Only when the sum is even.",
                "Never, left pointer is static."
              ],
              correctIndex: 0,
              explanation: "You must contract the window (move left pointer) when unique elements in the map exceed the limit K."
            }
          }
        ]
      }
    ]
  },
  {
    id: "system-design-master",
    title: "System Design & Distributed Architectures",
    instructor: "Principal Architect @ AWS",
    instructorRole: "Systems Architecture Designer",
    level: "Advanced",
    duration: "18 hours • 54 lessons",
    rating: 4.8,
    enrolled: "9.8k students",
    category: "System Design",
    description: "Design massive systems with 99.999% uptime. Master load balancers, database scaling, consistent hashing, and Kafka queue pipelines.",
    topics: ["Scalability & SLAs", "Caches & Load Balancers", "NoSQL vs RDBMS Sharding", "Eventual Consistency"],
    modules: [
      {
        id: "mod-2",
        title: "Module 1: Load Balancers & Caching Layer",
        lessons: [
          {
            id: "les-2-1",
            title: "Nginx Load Balancing Algorithms",
            duration: "22 min",
            type: "video",
            summary: "Study Round Robin, Least Connections, and IP Hash algorithms under real traffic profiles.",
            videoUrl: "https://www.youtube.com/embed/aKMLgFVxZYk",
            sampleMp4: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            theory: "### Load Balancer Algorithms\n- Round Robin\n- Least Connections\n- IP Hash"
          }
        ]
      }
    ]
  }
];

const PLAYER_TABS = [
  { id: "video", label: "Interactive Video Lecture", icon: Play },
  { id: "notes", label: "Notes & Code Snippets", icon: FileText },
  { id: "quiz", label: "API Knowledge Quiz", icon: HelpCircle },
  { id: "ai", label: "AI Course Tutor", icon: MessageSquare }
];

const VIDEO_SOURCES = [
  { id: "iframe", label: "YouTube (Embed)" },
  { id: "html5", label: "HTML5 Player" }
];

const PLAYBACK_SPEEDS = [1, 1.25, 1.5, 2];

// Format seconds into MM:SS for the video player readout
function formatTime(seconds) {
  if (isNaN(seconds)) return "00:00";
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

// Find the active lesson and its parent module title inside a course
function findLessonInCourse(course, lessonId) {
  if (!course || !lessonId) return null;
  for (const module of course.modules) {
    const lesson = module.lessons.find((item) => item.id === lessonId);
    if (lesson) return { moduleTitle: module.title, lesson };
  }
  return null;
}

// Find the first lesson ID in a course so the player can open it by default
function getFirstLessonId(course) {
  if (!course || !course.modules || course.modules.length === 0) return null;
  const firstModule = course.modules[0];
  if (!firstModule.lessons || firstModule.lessons.length === 0) return null;
  return firstModule.lessons[0].id;
}

// Determine the visual state class ("correct", "wrong", or "") for a quiz option
function getQuizOptionClass(optionIndex, selectedOption, quizResult) {
  const isSelected = selectedOption === optionIndex;
  if (!quizResult) {
    if (isSelected) return "correct";
    return "";
  }
  if (optionIndex === quizResult.correctIndex) return "correct";
  if (isSelected && !quizResult.isCorrect) return "wrong";
  return "";
}

export default function CoursePlayerView({ courseId, onBackToCourses }) {
  const [courseData, setCourseData] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [activeTab, setActiveTab] = useState("video");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [videoSourceMode, setVideoSourceMode] = useState("html5");
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [chatMessages, setChatMessages] = useState([
    { role: "assistant", content: "Hi! I am your AI Masterclass Tutor. Ask me any conceptual or clarification questions about this lesson!" }
  ]);
  const [aiMessage, setAiMessage] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);

  const videoRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    // Load course details from API, or fall back to local data if offline
    async function loadCourse() {
      try {
        const response = await fetch("/api/courses.json");
        const courses = await response.json();
        const matchedCourse =
          courses.find((course) => course.id === courseId) ||
          FALLBACK_COURSES.find((course) => course.id === courseId) ||
          courses[0];
        setCourseData(matchedCourse);
        setActiveLessonId(getFirstLessonId(matchedCourse));
      } catch (error) {
        console.warn("Failed to fetch course from REST API, using fallback:", error);
        const fallbackCourse = FALLBACK_COURSES.find((course) => course.id === courseId) || FALLBACK_COURSES[0];
        setCourseData(fallbackCourse);
        setActiveLessonId(getFirstLessonId(fallbackCourse));
      }
    }
    loadCourse();

    // Restore completed lessons for this course from localStorage
    const progressMap = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS) || "{}");
    const savedCompleted = progressMap[courseId];
    if (Array.isArray(savedCompleted)) setCompletedLessons(savedCompleted);
    else setCompletedLessons([]);
  }, [courseId]);

  useEffect(() => {
    // Persist completed lessons to localStorage whenever they change
    if (!courseId || completedLessons.length === 0) return;
    const progressMap = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS) || "{}");
    progressMap[courseId] = completedLessons;
    localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progressMap));
  }, [completedLessons, courseId]);

  useEffect(() => {
    setSelectedOption(null);
    setQuizResult(null);
  }, [activeLessonId]);

  const lessonContent = findLessonInCourse(courseData, activeLessonId);
  const activeLesson = lessonContent ? lessonContent.lesson : null;
  const activeQuiz = activeLesson ? activeLesson.quiz : null;

  let totalLessonsCount = 0;
  if (courseData) {
    for (const module of courseData.modules) {
      totalLessonsCount += module.lessons.length;
    }
  }
  let progressPercent = 0;
  if (totalLessonsCount > 0) progressPercent = Math.round((completedLessons.length / totalLessonsCount) * 100);
  const isLessonCompleted = completedLessons.includes(activeLessonId);

  const markLessonCompleted = () => {
    if (!isLessonCompleted) {
      const updated = [...completedLessons, activeLessonId];
      setCompletedLessons(updated);
    }
  };

  const togglePlay = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;
    if (isPlaying) {
      videoElement.pause();
      setIsPlaying(false);
    } else {
      videoElement.play().then(() => setIsPlaying(true)).catch((error) => console.error("Play failed:", error));
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    setVideoDuration(videoRef.current.duration);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSpeedChange = (speed) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) videoRef.current.playbackRate = speed;
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else containerRef.current.requestFullscreen();
  };

  const handleEvaluateQuiz = () => {
    if (selectedOption === null || !activeQuiz) return;
    const isCorrect = selectedOption === activeQuiz.correctIndex;
    setQuizResult({ isCorrect, correctIndex: activeQuiz.correctIndex, explanation: activeQuiz.explanation });
    if (isCorrect) markLessonCompleted();
  };

  const handleSendChatMessage = () => {
    if (!aiMessage.trim()) return;
    const updatedMessages = [...chatMessages, { role: "user", content: aiMessage }];
    setChatMessages(updatedMessages);
    setAiMessage("");
    setIsAiLoading(true);
    setTimeout(() => {
      setIsAiLoading(false);
      setChatMessages([
        ...updatedMessages,
        { role: "assistant", content: "Great question! In distributed web architectures, the caching layer acts as a buffer. For the concept you are querying, Nginx leverages hash algorithms to bind client IPs to specific servers, which maintains sticky sessions." }
      ]);
    }, 900);
  };

  if (!courseData || !activeLessonId) {
    return (
      <div className="player-container player-loading-state">
        <Loader2 className="search-loader player-loading-spinner" />
        Loading player...
      </div>
    );
  }

  return (
    <div className="player-container">
      <header className="player-header">
        <div className="player-header-left">
          <button onClick={onBackToCourses} className="player-back-btn"><ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog</button>
          <span className="player-header-divider">/</span>
          <div className="player-header-title">
            <BookOpen className="h-4 w-4 player-header-book-icon" />
            <h1>{courseData.title}</h1>
          </div>
        </div>

        <div className="player-header-right">
          <div className="player-api-badge"><span className="player-api-badge-pulse" /><span>API Connected: 200 OK</span></div>
          <div className="player-header-progress">
            <div className="player-progress-bar-slot">
              <div className="player-progress-bar-fill" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="player-progress-percent">{progressPercent}%</span>
          </div>
          {progressPercent === 100 && (
            <button onClick={() => setShowCertificateModal(true)} className="sysdesign-audit-btn player-cert-btn"><Award className="h-3.5 w-3.5" /> Certificate</button>
          )}
        </div>
      </header>

      <div className="player-workspace">
        <aside className="player-sidebar">
          <div className="player-sidebar-header">
            <span className="courses-banner-tag player-syllabus-tag">Course Syllabus</span>
            <h2>{courseData.instructor}</h2>
            <p>{courseData.instructorRole}</p>
          </div>

          <div className="player-syllabus-list">
            {courseData.modules.map((module) => (
              <div key={module.id} className="player-module-folder">
                <div className="player-module-folder-header">
                  <span>{module.title}</span>
                  <span>{module.lessons.length} lessons</span>
                </div>
                <div className="player-module-lessons-group">
                  {module.lessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLessonId(lesson.id)}
                      className={`player-lesson-row-btn ${lesson.id === activeLessonId ? "active" : ""}`}
                    >
                      <div className="player-lesson-row-left">
                        {completedLessons.includes(lesson.id) ? (
                          <CheckCircle2 className="h-3.5 w-3.5 player-lesson-done-icon" />
                        ) : (
                          <Play className="h-3 w-3 player-lesson-play-icon" />
                        )}
                        <span>{lesson.title}</span>
                      </div>
                      <span className="player-lesson-duration-badge">{lesson.duration}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </aside>

        <main className="player-viewer-panel">
          {activeLesson ? (
            <div className="player-viewer-inner">
              <div>
                <span className="popover-header-badge player-module-badge">{lessonContent.moduleTitle}</span>
                <h2 className="player-viewer-title">{activeLesson.title}</h2>
                <p className="player-viewer-desc">{activeLesson.summary}</p>
              </div>

              <div className="categories-nav player-tabs-nav">
                {PLAYER_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`category-tab player-tab-btn ${isActive ? "active" : ""}`}
                    >
                      {tab.label}
                      {isActive && <div className="category-indicator" />}
                    </button>
                  );
                })}
              </div>

              {activeTab === "video" && (
                <div className="player-tab-body">
                  <div className="resume-banner-row no-print player-source-bar">
                    <div className="player-source-group">
                      <span>Source Mode:</span>
                      {VIDEO_SOURCES.map((source) => (
                        <button
                          key={source.id}
                          onClick={() => setVideoSourceMode(source.id)}
                          className={`category-tab player-source-btn ${videoSourceMode === source.id ? "active-source" : ""}`}
                        >
                          {source.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="player-video-box-container" ref={containerRef}>
                    {videoSourceMode === "iframe" ? (
                      <iframe
                        src={activeLesson.videoUrl || "https://www.youtube.com/embed/GcT7V3L4DG4"}
                        title={activeLesson.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="player-iframe-media"
                      />
                    ) : (
                      <div className="player-html5-wrapper">
                        <video
                          ref={videoRef}
                          src={activeLesson.sampleMp4 || "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"}
                          crossOrigin="anonymous"
                          preload="metadata"
                          onTimeUpdate={handleTimeUpdate}
                          onLoadedMetadata={handleTimeUpdate}
                          onEnded={() => setIsPlaying(false)}
                          className="player-html5-media"
                          onClick={togglePlay}
                        />

                        <div className="player-video-controls-overlay">
                          <div className="player-video-controls-left">
                            <button onClick={togglePlay} className="player-ctrl-btn">
                              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                            </button>
                            <button onClick={toggleMute} className="player-ctrl-btn">
                              {isMuted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
                            </button>
                            <span className="player-time-readout">
                              {formatTime(currentTime)} / {formatTime(videoDuration || 300)}
                            </span>
                          </div>

                          <div className="player-video-controls-left">
                            <div className="player-speed-group">
                              {PLAYBACK_SPEEDS.map((speed) => (
                                <button
                                  key={speed}
                                  onClick={() => handleSpeedChange(speed)}
                                  className={`popover-header-badge player-speed-btn ${playbackSpeed === speed ? "active-speed" : ""}`}
                                >
                                  {speed}x
                                </button>
                              ))}
                            </div>
                            <button onClick={toggleFullscreen} className="player-ctrl-btn"><Maximize2 className="h-4 w-4" /></button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="sysdesign-nodes-grid player-video-meta-grid">
                    <div className="practice-streak-card player-meta-card">
                      <h3 className="behavioral-rewrite-header player-transcript-header"><FileText className="h-4 w-4" /> Lesson Transcript</h3>
                      <p className="ide-desc-text player-transcript-text">"{activeLesson.transcript}"</p>
                    </div>
                    <div className="practice-streak-card player-meta-card player-progress-card">
                      <div>
                        <h4 className="behavioral-rewrite-header player-progress-header"><CheckCircle2 className="h-4 w-4" /> Progress Tracker</h4>
                        <p className="ide-example-explanation player-progress-desc">Mark this lesson as watched to update your masterclass progress statistics.</p>
                      </div>
                      <button onClick={markLessonCompleted} className="course-card-enroll-btn enrolled player-mark-watched-btn">
                        <Check className="h-3.5 w-3.5" />
                        {isLessonCompleted ? "Completed" : "Mark as Watched"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "notes" && (
                <div className="player-tab-body">
                  <div className="player-notes-sheet">{activeLesson.theory}</div>
                </div>
              )}

              {activeTab === "quiz" && (
                <div className="player-tab-body">
                  <div className="player-quiz-card">
                    <div className="player-quiz-header">
                      <span className="popover-header-badge player-quiz-badge">Knowledge Quiz</span>
                      {isLessonCompleted && <span className="q-api-badge player-quiz-completed-badge">Completed</span>}
                    </div>
                    <h3 className="player-quiz-question">{activeQuiz ? activeQuiz.question : ""}</h3>
                    <div className="player-quiz-options-list">
                      {activeQuiz && activeQuiz.options.map((option, optionIndex) => {
                        const optionClass = getQuizOptionClass(optionIndex, selectedOption, quizResult);
                        return (
                          <button
                            key={optionIndex}
                            onClick={() => { if (!quizResult) setSelectedOption(optionIndex); }}
                            disabled={Boolean(quizResult)}
                            className={`player-quiz-option-row ${optionClass}`}
                          >
                            <span className="player-quiz-option-letter">{String.fromCharCode(65 + optionIndex)}.</span>
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    {!quizResult ? (
                      <button onClick={handleEvaluateQuiz} disabled={selectedOption === null} className="sysdesign-audit-btn player-quiz-submit-btn">Submit Answer</button>
                    ) : (
                      <div className={`player-quiz-feedback ${quizResult.isCorrect ? "correct" : "wrong"}`}>
                        <HelpCircle className="h-4 w-4 shrink-0" />
                        <div>
                          <p className="player-quiz-feedback-title">{quizResult.isCorrect ? "Correct!" : "Incorrect"}</p>
                          <p className="player-quiz-feedback-desc">{quizResult.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "ai" && (
                <div className="player-tab-body">
                  <div className="player-ai-chat-window">
                    <div className="player-ai-chat-body">
                      {chatMessages.map((message, index) => (
                        <div key={index} className={`player-ai-chat-bubble ${message.role}`}>{message.content}</div>
                      ))}
                      {isAiLoading && (
                        <div className="player-ai-chat-bubble assistant">
                          <Loader2 className="search-loader player-ai-loader" /> Thinking...
                        </div>
                      )}
                    </div>

                    <div className="player-ai-chat-input-row">
                      <input
                        type="text"
                        value={aiMessage}
                        onChange={(event) => setAiMessage(event.target.value)}
                        placeholder="Ask the AI Masterclass Tutor..."
                        className="player-ai-chat-field"
                        onKeyDown={(event) => { if (event.key === "Enter") handleSendChatMessage(); }}
                      />
                      <button onClick={handleSendChatMessage} className="player-ai-chat-send-btn"><Send className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="popover-body player-empty-lesson">
              Select a lesson from the syllabus sidebar to begin learning.
            </div>
          )}
        </main>
      </div>

      {showCertificateModal && (
        <div className="player-cert-modal-backdrop" onClick={() => setShowCertificateModal(false)}>
          <div className="player-cert-card" onClick={(event) => event.stopPropagation()}>
            <div className="player-cert-seal"><Award className="h-8 w-8" /></div>
            <div className="player-cert-body">
              <h2>Certificate of Completion</h2>
              <p className="player-cert-text-spaced">This certifies that</p>
              <div className="player-cert-recipient">Deepanshu Arora</div>
              <p className="player-cert-text">has successfully mastered the curriculum requirements for the course</p>
              <h3 className="player-cert-course-title">{courseData.title}</h3>
            </div>
            <button onClick={() => setShowCertificateModal(false)} className="sandbox-back-btn player-cert-close-btn">Close Certificate</button>
          </div>
        </div>
      )}
    </div>
  );
}
