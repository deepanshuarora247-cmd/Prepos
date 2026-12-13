import React, { useState, useEffect } from "react";
import { ArrowLeft, Trophy, Flame, Search, TrendingUp, Sparkles, ArrowUp, ArrowDown, Filter, RotateCcw } from "lucide-react";
import Pagination from "./Pagination";
import "./LeaderboardView.css";

const LEADERBOARD_USERS = [
  { rank: 1, name: "Aarav Sharma", handle: "@aarav_codes", company: "Google", category: "Google", points: 3450, solved: 312, streak: 64, badge: "Grandmaster" },
  { rank: 2, name: "Sophia Chen", handle: "@sophia_dev", company: "Meta", category: "Meta", points: 3210, solved: 294, streak: 48, badge: "Master" },
  { rank: 3, name: "Rohan Patel", handle: "@rohan_p", company: "Apple", category: "Apple", points: 2980, solved: 275, streak: 52, badge: "Master" },
  { rank: 4, name: "Maya Lin", handle: "@mayacodes", company: "Uber", category: "Uber", points: 2740, solved: 248, streak: 39, badge: "Expert" },
  { rank: 5, name: "David Kim", handle: "@dkim_algo", company: "Amazon", category: "Amazon", points: 2590, solved: 230, streak: 31, badge: "Expert" },
  { rank: 6, name: "Priya Sundaram", handle: "@priya_tech", company: "Netflix", category: "Netflix", points: 2410, solved: 215, streak: 28, badge: "Candidate Master" },
  { rank: 7, name: "Lucas Rossi", handle: "@lucas_r", company: "Stripe", category: "Stripe", points: 2280, solved: 198, streak: 22, badge: "Candidate Master" },
  { rank: 8, name: "Elena Rostova", handle: "@elena_r", company: "Google", category: "Google", points: 2190, solved: 185, streak: 20, badge: "Candidate Master" },
  { rank: 9, name: "Marcus Vance", handle: "@mvance", company: "Meta", category: "Meta", points: 2120, solved: 174, streak: 18, badge: "Expert" },
  { rank: 10, name: "Aisha Khan", handle: "@akhan", company: "Amazon", category: "Amazon", points: 2050, solved: 162, streak: 15, badge: "Candidate Master" },
  { rank: 42, name: "Deepanshu A. (You)", handle: "@deepanshu_prepos", company: "PrepOS", category: "PrepOS", points: 1950, solved: 142, streak: 12, isUser: true, badge: "Knight" }
];

const PODIUM_TIERS = [
  { rankIndex: 1, tierClass: "silver-tier", badge: "🥈 #2", ribbon: "SILVER" },
  { rankIndex: 0, tierClass: "gold-tier", badge: "🥇 #1", ribbon: "CHAMPION", sparkle: true },
  { rankIndex: 2, tierClass: "bronze-tier", badge: "🥉 #3", ribbon: "BRONZE" }
];

const MEDALS = { 1: "🥇 #1", 2: "🥈 #2", 3: "🥉 #3" };

// Collect unique company names once for the filter dropdown
const CATEGORIES = ["All"];
for (const user of LEADERBOARD_USERS) {
  const company = user.category || user.company;
  if (!CATEGORIES.includes(company)) CATEGORIES.push(company);
}

// Top 3 rankers sorted from highest points to lowest
const TOP_RANKERS = [...LEADERBOARD_USERS].sort((first, second) => second.points - first.points).slice(0, 3);

// Build 2-letter avatar initials from a full name
function getInitials(name) {
  let initials = "";
  for (const part of name.split(" ")) initials += part[0];
  return initials;
}

export default function LeaderboardView({ onBackToDashboard }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("high");
  const [currentPage, setCurrentPage] = useState(1);

  // Reset to page 1 whenever search, company filter, or sort changes
  useEffect(() => { setCurrentPage(1); }, [search, category, sortOrder]);

  const searchLower = search.toLowerCase();
  const filteredUsers = LEADERBOARD_USERS.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchLower) ||
      user.handle.toLowerCase().includes(searchLower) ||
      user.company.toLowerCase().includes(searchLower);
    return matchesSearch && (category === "All" || user.category === category);
  });
  filteredUsers.sort((first, second) => {
    if (sortOrder === "low") return first.points - second.points;
    return second.points - first.points;
  });

  const isFiltered = search !== "" || category !== "All" || sortOrder !== "high";
  const toggleSort = () => {
    if (sortOrder === "low") setSortOrder("high");
    else setSortOrder("low");
  };
  const handleReset = () => {
    setSearch("");
    setCategory("All");
    setSortOrder("high");
    setCurrentPage(1);
  };

  const itemsPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice((safeCurrentPage - 1) * itemsPerPage, safeCurrentPage * itemsPerPage);
  const SortIcon = sortOrder === "low" ? ArrowUp : ArrowDown;
  const sortLabel = sortOrder === "high" ? "High to Low" : "Low to High";

  const renderSortButton = (label, isActive) => (
    <button type="button" onClick={toggleSort} className={`leaderboard-sortable-th ${isActive ? "active-sort" : ""}`} title={`Sort: ${sortLabel}. Click to toggle.`}>
      <span>{label}</span>
      <SortIcon className="leaderboard-sort-icon text-amber-400" />
    </button>
  );

  return (
    <div className="leaderboard-container">
      <div className="glow-bg-1 leaderboard-glow-bg" />

      <header className="leaderboard-header">
        <div className="leaderboard-header-left">
          <button onClick={onBackToDashboard} className="leaderboard-back-btn">
            <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
          </button>
          <span className="leaderboard-header-divider">/</span>
          <div className="leaderboard-header-title">
            <div className="q-solve-btn leaderboard-header-icon"><Trophy className="h-4 w-4" /></div>
            <span>Global Leaderboard</span>
          </div>
        </div>
      </header>

      <main className="leaderboard-main">
        {category === "All" && !search && (
          <div className="podium-grid">
            {PODIUM_TIERS.map((tier) => {
              const user = TOP_RANKERS[tier.rankIndex];
              if (!user) return null;
              return (
                <div key={user.rank} className={`podium-card ${tier.tierClass}`}>
                  <div className="podium-card-rank-badge">{tier.sparkle && <Sparkles className="h-4 w-4" />} {tier.badge}</div>
                  <div className="podium-avatar-wrapper">
                    <div className="podium-avatar-circle">{getInitials(user.name)}</div>
                    <div className="podium-medal-ribbon">{tier.ribbon}</div>
                  </div>
                  <div className="podium-card-name">{user.name}</div>
                  <div className="podium-card-company">{user.company}</div>
                  <div className="podium-card-points-row">
                    <span className="val">{user.points.toLocaleString()}</span>
                    <span className="lbl">POINTS</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="ide-split-pane leaderboard-table-card">
          <div className="leaderboard-toolbar no-print">
            <div className="leaderboard-toolbar-left">
              <div className="search-input-wrapper leaderboard-search-wrapper">
                <Search className="search-input-icon" />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name, handle, company..."
                  className="search-input-field"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="leaderboard-search-clear">✕</button>
                )}
              </div>

              <div className="leaderboard-filter-group">
                <Filter className="h-3.5 w-3.5 text-amber-400" />
                <span className="leaderboard-filter-label">Company:</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)} className="leaderboard-select">
                  {CATEGORIES.map((companyOption) => (
                    <option key={companyOption} value={companyOption}>
                      {companyOption === "All" ? "All Companies" : companyOption}
                    </option>
                  ))}
                </select>
              </div>
              <div className="leaderboard-filter-group">
                <TrendingUp className="h-3.5 w-3.5 text-amber-400" />
                <span className="leaderboard-filter-label">Sort:</span>
                <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} className="leaderboard-select">
                  <option value="high">High to Low</option>
                  <option value="low">Low to High</option>
                </select>
              </div>
            </div>

            <div className="leaderboard-toolbar-right">
              <button type="button" onClick={toggleSort} className="leaderboard-sort-toggle-btn" title={`Currently sorted ${sortLabel}. Click to toggle.`}>
                <SortIcon className="h-3.5 w-3.5" />
                <span>{sortLabel}</span>
              </button>
              {isFiltered && (
                <button onClick={handleReset} className="leaderboard-reset-btn" title="Reset all filters">
                  <RotateCcw className="h-3.5 w-3.5" /><span>Reset</span>
                </button>
              )}
              <span className="ide-example-label leaderboard-count-label">
                Showing {filteredUsers.length} of {LEADERBOARD_USERS.length}
              </span>
            </div>
          </div>

          <div className="table-header-cols leaderboard-table-header">
            <div className="leaderboard-col-2">{renderSortButton("Rank", false)}</div>
            <div className="leaderboard-col-4">Engineer</div>
            <div className="leaderboard-col-2">Company</div>
            <div className="leaderboard-col-2">Solved</div>
            <div className="leaderboard-col-2 leaderboard-col-right">{renderSortButton("Points", true)}</div>
          </div>

          <div className="table-body-rows">
            {paginatedUsers.length > 0 ? (
              paginatedUsers.map((user) => (
                <div key={user.rank} className={`table-row-item leaderboard-table-row ${user.isUser ? "leaderboard-user-row" : ""}`}>
                  <div className={`leaderboard-col-2 leaderboard-rank-cell ${user.isUser ? "leaderboard-user-rank-val" : ""}`}>
                    {MEDALS[user.rank] || `#${user.rank}`}
                  </div>
                  <div className="leaderboard-col-4 leaderboard-engineer-cell">
                    <div className="sandbox-back-btn leaderboard-row-avatar">{getInitials(user.name)}</div>
                    <div>
                      <span className={`leaderboard-engineer-name ${user.isUser ? "leaderboard-user-name-val" : ""}`}>{user.name}</span>
                      <p className="leaderboard-engineer-handle">{user.handle}</p>
                    </div>
                  </div>
                  <div className="leaderboard-col-2">
                    <span className="q-api-badge leaderboard-company-badge">{user.company}</span>
                  </div>
                  <div className="leaderboard-col-2 leaderboard-solved-cell">
                    <span>{user.solved}</span>
                    <Flame className="h-3.5 w-3.5 text-orange-500" />
                    <span>{user.streak}d</span>
                  </div>
                  <div className="leaderboard-col-2 leaderboard-points-cell">{user.points.toLocaleString()} pts</div>
                </div>
              ))
            ) : (
              <div className="leaderboard-empty-state">
                <Trophy className="leaderboard-empty-icon" />
                <div>
                  <p className="leaderboard-empty-title">No rankers found</p>
                  <p className="leaderboard-empty-desc">Try adjusting your search or company filter.</p>
                </div>
                {isFiltered && (
                  <button onClick={handleReset} className="leaderboard-reset-btn">
                    <RotateCcw className="h-3.5 w-3.5" /><span>Reset filters</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <Pagination
            currentPage={safeCurrentPage}
            totalPages={totalPages}
            totalItems={filteredUsers.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            itemLabel="rankers"
          />
        </div>
      </main>

      <div className="fixed-bottom-user-bar leaderboard-user-bar">
        <div className="leaderboard-user-bar-left">
          <span className="popover-header-badge leaderboard-user-rank-badge">YOUR RANK</span>
          <span className="leaderboard-user-rank-number">#42</span>
          <span className="leaderboard-user-percentile">Top 5% Globally</span>
        </div>

        <div className="leaderboard-user-bar-stats">
          <div>Solved: <strong className="leaderboard-user-stat-solved">142</strong></div>
          <div>Points: <strong className="leaderboard-user-stat-points">1,950 pts</strong></div>
        </div>
      </div>
    </div>
  );
}
