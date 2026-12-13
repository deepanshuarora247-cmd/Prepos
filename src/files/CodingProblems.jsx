import React, { useState, useEffect, useRef } from "react";
import "./CodingProblems.css";

export default function CodingProblems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const isMountedRef = useRef(true);

  const fetchProblems = async () => {
    setLoading(true);
    setError(false);

    try {
      const response = await fetch("https://jsonplaceholder.typicode.com/posts");
      if (!response.ok) {
        throw new Error("Failed to load problems.");
      }
      const data = await response.json();
      if (isMountedRef.current) {
        setProblems(data);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(true);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    fetchProblems();
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return (
    <section className="coding-problems-section">
      <div className="coding-problems-header">
        <div>
          <h2>Coding Problems Feed</h2>
          <p className="coding-problems-subtitle">
            Practice problem descriptions fetched dynamically from REST API
          </p>
        </div>
        {!loading && !error && problems.length > 0 && (
          <span className="coding-problems-count">{problems.length} problems</span>
        )}
      </div>

      {loading && (
        <div className="coding-problems-state-box">
          <p className="coding-problems-loading-text">Loading problems...</p>
        </div>
      )}

      {!loading && error && (
        <div className="coding-problems-state-box coding-problems-error-box">
          <p className="coding-problems-error-text">Failed to load problems.</p>
          <button
            type="button"
            onClick={fetchProblems}
            className="coding-problems-retry-btn"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && problems.length === 0 && (
        <div className="coding-problems-state-box">
          <p className="coding-problems-empty-text">No problems found.</p>
        </div>
      )}

      {!loading && !error && problems.length > 0 && (
        <div className="coding-problems-grid">
          {problems.map((problem) => (
            <article key={problem.id} className="coding-problem-card">
              <span className="coding-problem-id">Problem #{problem.id}</span>
              <h3 className="coding-problem-title">{problem.title}</h3>
              <p className="coding-problem-body">{problem.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
