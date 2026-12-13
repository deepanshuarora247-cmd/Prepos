import React, { useState, useEffect } from "react";
import {
  ArrowLeft, BookOpen, Play, Star, Sparkles, Search, Loader2,
  GraduationCap, Globe, ExternalLink, TrendingUp, RefreshCw
} from "lucide-react";
import CoursePlayerView from "./CoursePlayerView.jsx";
import "./CoursesView.css";

function StreakRing({ value, goal }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - Math.min(value / goal, 1) * circumference;

  return (
    <div className="streak-ring-container">
      <svg className="streak-ring-svg">
        <circle cx="48" cy="48" r={radius} className="streak-ring-circle-bg" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          className="streak-ring-circle-fill"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="streak-ring-text">
        <span className="streak-ring-value">{value}%</span>
        <span className="streak-ring-label">complete</span>
      </div>
    </div>
  );
}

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

const TABS = [
  { id: "catalogue", label: "Course Catalogue" },
  { id: "live-github", label: "GitHub Project Finder" },
  { id: "live-news", label: "Live Tech Feed" }
];

// Attach saved completion progress from localStorage to each course
function mapCoursesWithProgress(courseList) {
  const progressMap = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS) || "{}");
  return courseList.map((course) => {
    const completedIds = Array.isArray(progressMap[course.id]) ? progressMap[course.id] : [];
    let totalLessons = 0;
    if (course.modules) {
      for (const module of course.modules) {
        if (module.lessons) totalLessons += module.lessons.length;
      }
    }
    return {
      ...course,
      enrolled: Boolean(progressMap[course.id]),
      completedCount: completedIds.length,
      totalLessons
    };
  });
}

export const localCourseApi = {
  getCourses: async () => {
    try {
      const response = await fetch("/api/courses.json");
      if (!response.ok) throw new Error(`REST API HTTP ${response.status}`);
      const data = await response.json();
      return mapCoursesWithProgress(data);
    } catch (error) {
      console.warn("REST API unavailable, falling back to local dataset:", error);
      return mapCoursesWithProgress(FALLBACK_COURSES);
    }
  },

  enrollCourse: async (courseId) => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    const progressMap = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS) || "{}");
    if (!progressMap[courseId]) {
      progressMap[courseId] = [];
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progressMap));
    }
  }
};

export default function CoursesView({ onBackToDashboard }) {
  const [courses, setCourses] = useState([]);
  const [activeCourseId, setActiveCourseId] = useState(null);
  const [activeTab, setActiveTab] = useState("catalogue");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [liveRepos, setLiveRepos] = useState([]);
  const [isGithubLoading, setIsGithubLoading] = useState(false);
  const [liveNews, setLiveNews] = useState([]);

  const loadCourses = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/courses.json");
      if (!response.ok) throw new Error(`REST API HTTP ${response.status}`);
      const data = await response.json();
      setCourses(mapCoursesWithProgress(data));
    } catch (error) {
      console.error("REST API call error, falling back:", error);
      setCourses(await localCourseApi.getCourses());
    } finally {
      setIsLoading(false);
    }
  };

  const loadLiveGithubApi = async (query) => {
    setIsGithubLoading(true);
    try {
      const response = await fetch(`https://api.github.com/search/repositories?q=${query}+topic:interview-prep&sort=stars&order=desc`);
      const data = await response.json();
      if (data && data.items) {
        setLiveRepos(
          data.items.slice(0, 4).map((item) => ({
            id: item.id,
            name: item.name,
            fullName: item.full_name,
            stars: item.stargazers_count,
            forks: item.forks_count,
            description: item.description || "No description provided.",
            url: item.html_url,
            topics: item.topics || []
          }))
        );
      }
    } catch (error) {
      console.error("Github API failed:", error);
    } finally {
      setIsGithubLoading(false);
    }
  };

  const loadLiveNewsApi = async () => {
    try {
      const topStoriesResponse = await fetch("https://hacker-news.firebaseio.com/v0/topstories.json");
      const storyIds = await topStoriesResponse.json();
      const stories = await Promise.all(
        storyIds.slice(0, 4).map(async (storyId) => {
          const storyResponse = await fetch(`https://hacker-news.firebaseio.com/v0/item/${storyId}.json`);
          const story = await storyResponse.json();
          return {
            id: story.id,
            title: story.title,
            by: story.by,
            score: story.score,
            comments: story.descendants || 0,
            url: story.url || `https://news.ycombinator.com/item?id=${story.id}`,
            time: new Date(story.time * 1000).toLocaleDateString()
          };
        })
      );
      setLiveNews(stories);
    } catch (error) {
      console.error("HN API failed:", error);
    }
  };

  useEffect(() => {
    loadCourses();
    loadLiveGithubApi("interview-prep");
    loadLiveNewsApi();
  }, []);

  const handleEnrollOrContinue = async (courseId) => {
    try {
      await localCourseApi.enrollCourse(courseId);
      setActiveCourseId(courseId);
    } catch (error) {
      console.error("Failed to enroll course", error);
    }
  };

  const handleBackToCourses = () => {
    setActiveCourseId(null);
    loadCourses();
  };

  if (activeCourseId) {
    return <CoursePlayerView courseId={activeCourseId} onBackToCourses={handleBackToCourses} />;
  }

  const categories = ["All"];
  for (const course of courses) {
    if (course.category && !categories.includes(course.category)) categories.push(course.category);
  }
  const query = searchQuery.toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(query) || course.description.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  // Sum enrolled courses and lesson counts across the catalog
  let enrolledCount = 0;
  let totalCompletedLessons = 0;
  let totalLessons = 0;
  for (const course of courses) {
    if (course.enrolled) enrolledCount += 1;
    totalCompletedLessons += course.completedCount || 0;
    totalLessons += course.totalLessons || 0;
  }
  let overallPercent = 0;
  if (totalLessons > 0) overallPercent = Math.round((totalCompletedLessons / totalLessons) * 100);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  const renderCatalogueContent = () => {
    if (isLoading) {
      return (
        <div className="courses-loading-container">
          <Loader2 className="h-8 w-8 animate-spin" />
          <p className="courses-loading-text">Calling REST API <code>GET /api/courses.json</code>...</p>
        </div>
      );
    }

    if (filteredCourses.length === 0) {
      return (
        <div className="courses-empty-container">
          <BookOpen className="h-10 w-10 text-neutral-600" />
          <h4 className="courses-empty-title">No courses found</h4>
          <p className="courses-empty-desc">No courses match your search "{searchQuery}" in {selectedCategory}.</p>
          <button onClick={handleClearFilters} className="courses-cat-btn active courses-empty-clear-btn">Clear Filters</button>
        </div>
      );
    }

    return (
      <div className="courses-grid-3">
        {filteredCourses.map((course) => (
          <div key={course.id} className="course-card">
            <div className="course-card-top">
              <span className="category-filter-badge active courses-card-badge">{course.category}</span>
              <h3 className="course-card-title">{course.title}</h3>
              <p className="course-card-desc">{course.description}</p>
            </div>

            <div>
              <p className="course-card-instructor"><GraduationCap className="h-4 w-4" /> By {course.instructor}</p>
              <div className="course-card-meta">
                <span>{course.duration}</span>
                <span>•</span>
                <span className="course-card-rating"><Star className="h-3 w-3 fill-cyan-400" /> {course.rating}</span>
              </div>

              <button
                onClick={() => handleEnrollOrContinue(course.id)}
                className={`course-card-enroll-btn ${course.enrolled ? "enrolled" : ""}`}
              >
                {course.enrolled
                  ? <><Play className="h-3.5 w-3.5" fill="currentColor" />Continue Learning</>
                  : <><Sparkles className="h-3.5 w-3.5" />Enroll Now</>}
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="courses-container">
      <div className="glow-bg-1 courses-glow-bg" />

      <header className="courses-header">
        <div className="courses-header-left">
          <button onClick={onBackToDashboard} className="courses-back-btn"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>
          <span className="courses-header-divider">/</span>
          <div className="courses-header-title">
            <div className="q-solve-btn courses-header-icon"><BookOpen className="h-4 w-4" /></div>
            <span>Tech Masterclass Library</span>
          </div>
        </div>
      </header>

      <main className="courses-main">
        <div className="courses-banner">
          <div>
            <span className="courses-banner-tag">Developer Curriculum</span>
            <h2 className="courses-banner-title">Premium Preparation Courses</h2>
            <p className="courses-banner-desc">
              Expert-led theoretical deep dives and implementation drills targeting high-frequency FAANG system benchmarks and algorithm matrices.
            </p>
          </div>

          <div className="courses-banner-stats">
            <div className="courses-stat-circle-group">
              <StreakRing value={overallPercent} goal={100} />
              <div className="courses-stat-info">
                <span className="courses-stat-title">{enrolledCount}</span>
                <span className="courses-stat-lbl">Enrolled Courses</span>
              </div>
            </div>
          </div>
        </div>

        <div className="courses-filter-row">
          <div className="courses-tabs">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`courses-tab-btn ${activeTab === tab.id ? "active" : ""}`}
              >
                {tab.label}
                {activeTab === tab.id && <div className="courses-tab-indicator" />}
              </button>
            ))}
          </div>

          {activeTab === "catalogue" && (
            <div className="search-input-wrapper">
              <Search className="search-input-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search Courses"
                className="search-input-field"
              />
            </div>
          )}
        </div>

        {activeTab === "catalogue" && (
          <>
            <div className="courses-category-bar">
              <div className="courses-category-pills">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`courses-cat-btn ${selectedCategory === category ? "active" : ""}`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="courses-api-bar">
                <span className="courses-api-badge"><Globe className="h-3 w-3" />REST API: /api/courses.json</span>
                <button onClick={loadCourses} className="courses-api-refresh-btn" title="Fetch latest from REST API"><RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} /> Fetch API</button>
              </div>
            </div>
            {renderCatalogueContent()}
          </>
        )}

        {activeTab === "live-github" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-white/10 bg-[#0c101d] flex items-center justify-between">
              <div className="courses-feed-header-left">
                <Globe className="h-5 w-5 text-indigo-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Live GitHub Repositories API Search</h3>
                  <p className="text-xs text-neutral-400">Fetch real repos matching prep guides & code implementations.</p>
                </div>
              </div>
            </div>
            {isGithubLoading ? (
              <div className="popover-body courses-github-loading">
                <Loader2 className="search-loader courses-github-loader" />
                Fetching repos from GitHub api.github.com...
              </div>
            ) : (
              <div className="sysdesign-nodes-grid courses-repos-grid">
                {liveRepos.map((repo) => (
                  <div key={repo.id} className="course-card">
                    <div>
                      <div className="courses-repo-header">
                        <h4 className="course-card-title courses-repo-title">{repo.name}</h4>
                        <div className="courses-repo-stars">
                          <span className="courses-repo-star-item"><Star className="h-3 w-3 fill-cyan-400" /> {repo.stars}</span>
                        </div>
                      </div>
                      <p className="course-card-desc courses-repo-desc">{repo.description}</p>
                    </div>
                    <a href="#" onClick={(event) => { event.preventDefault(); event.stopPropagation(); }} className="course-card-enroll-btn enrolled courses-repo-link-disabled">
                      Explore Repo <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "live-news" && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-white/10 bg-[#0c101d] flex items-center justify-between">
              <div className="courses-feed-header-left">
                <TrendingUp className="h-5 w-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">HackerNews Live Firebase API Feed</h3>
                  <p className="text-xs text-neutral-400">Real-time developer discussions and tech industry news.</p>
                </div>
              </div>
              <button onClick={loadLiveNewsApi} className="ide-reset-btn courses-news-refresh-btn"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
            </div>

            <div className="table-body-rows courses-news-list">
              {liveNews.map((story) => (
                <div key={story.id} className="table-row-item courses-news-item">
                  <div className="courses-news-col">
                    <a href={story.url} target="_blank" rel="noopener noreferrer" className="q-title-btn courses-news-link">
                      {story.title}
                      <ExternalLink className="h-3.5 w-3.5 text-neutral-500" />
                    </a>
                    <div className="courses-news-meta">
                      <span>Posted by @{story.by}</span>
                      <span>•</span>
                      <span className="courses-news-score">{story.score} points</span>
                      <span>•</span>
                      <span>{story.comments} comments</span>
                      <span>•</span>
                      <span>{story.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
