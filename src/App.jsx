import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FileText,
  Plus,
  Settings,
  UserCircle,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  Trash2,
  Menu,
  X,
  ArrowRight,
  ClipboardList,
  MessageSquare,
  Lightbulb,
  LogOut
} from "lucide-react";

const emptyBrief = {
  projectTitle: "",
  summary: "",
  confirmed: [],
  unclear: [],
  missingDecisions: [],
  deliverables: [],
  questions: [],
  assumptions: []
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [request, setRequest] = useState("");
  const [brief, setBrief] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("briefready-history")) || [];
    } catch {
      return [];
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [checked, setChecked] = useState({});

  useEffect(() => {
    localStorage.setItem("briefready-history", JSON.stringify(history));
  }, [history]);

  async function generateBrief() {
    if (!request.trim()) {
      setError("Please enter a client project request first.");
      return;
    }

    setLoading(true);
    setError("");
    setBrief(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ request })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not generate your brief.");
      }

      setBrief({
        ...emptyBrief,
        ...data
      });

      setPage("workspace");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function updateBrief(field, value) {
    setBrief((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function saveBrief() {
    if (!brief) return;

    const saved = {
      ...brief,
      originalRequest: request,
      id: Date.now(),
      savedAt: new Date().toLocaleString()
    };

    setHistory((previous) => [
      saved,
      ...previous.filter(
        (item) => item.projectTitle !== saved.projectTitle
      )
    ]);

    alert("Brief saved successfully.");
  }

  function openSavedBrief(item) {
    setBrief(item);
    setRequest(item.originalRequest || "");
    setPage("workspace");
  }

  function deleteBrief(id) {
    setHistory((previous) => previous.filter((item) => item.id !== id));
  }

  function exportBrief() {
    if (!brief) return;

    const content = `
BRIEFREADY PROJECT BRIEF

PROJECT TITLE
${brief.projectTitle}

SUMMARY
${brief.summary}

ORIGINAL CLIENT REQUEST
${request}

CONFIRMED REQUIREMENTS
${(brief.confirmed || []).map((x) => "- " + x).join("\n")}

UNCLEAR REQUIREMENTS
${(brief.unclear || []).map((x) => "- " + x).join("\n")}

MISSING DECISIONS
${(brief.missingDecisions || []).map((x) => "- " + x).join("\n")}

DELIVERABLES
${(brief.deliverables || []).map((x) => "- " + x).join("\n")}

CLIENT QUESTIONS
${(brief.questions || []).map((x) => "- " + x).join("\n")}

ASSUMPTIONS
${(brief.assumptions || []).map((x) => "- " + x).join("\n")}
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "BriefReady-Project-Brief.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  function copyBrief() {
    if (!brief) return;

    const content = [
      brief.projectTitle,
      brief.summary,
      "Confirmed requirements:",
      ...(brief.confirmed || []),
      "Unclear requirements:",
      ...(brief.unclear || []),
      "Missing decisions:",
      ...(brief.missingDecisions || []),
      "Deliverables:",
      ...(brief.deliverables || []),
      "Questions:",
      ...(brief.questions || []),
      "Assumptions:",
      ...(brief.assumptions || [])
    ].join("\n");

    navigator.clipboard.writeText(content);
    alert("Brief copied.");
  }

  function Section({ title, icon: Icon, field, color }) {
    const items = brief?.[field] || [];

    return (
      <section className="brief-section">
        <div className="section-heading">
          <div className="section-title">
            <Icon size={19} />
            <h3>{title}</h3>
          </div>
          <span className="item-count">{items.length}</span>
        </div>

        <div className="editable-list">
          {items.map((item, index) => (
            <div className="editable-item" key={index}>
              <input
                value={item}
                onChange={(e) => {
                  const updated = [...items];
                  updated[index] = e.target.value;
                  updateBrief(field, updated);
                }}
              />
              <button
                className="icon-button delete-item"
                title="Remove item"
                onClick={() =>
                  updateBrief(
                    field,
                    items.filter((_, i) => i !== index)
                  )
                }
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          <button
            className="add-item"
            onClick={() => updateBrief(field, [...items, ""])}
          >
            <Plus size={15} /> Add item
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="app-shell">

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-symbol">B</div>
          <div>
            <h2>BriefReady</h2>
            <span>PROJECT CLARITY WORKSPACE</span>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <button
          className={`nav-item ${page === "dashboard" ? "active" : ""}`}
          onClick={() => {
            setPage("dashboard");
            setMenuOpen(false);
          }}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>

        <button
          className={`nav-item ${page === "workspace" ? "active" : ""}`}
          onClick={() => {
            setPage("workspace");
            setMenuOpen(false);
          }}
        >
          <FileText size={18} />
          Brief workspace
        </button>

        <button
          className={`nav-item ${page === "history" ? "active" : ""}`}
          onClick={() => {
            setPage("history");
            setMenuOpen(false);
          }}
        >
          <ClipboardList size={18} />
          My projects
        </button>

        <div className="sidebar-bottom">
          <button
            className="nav-item"
            onClick={() => setPage("settings")}
          >
            <Settings size={18} />
            Settings
          </button>

          <div className="sidebar-user">
            <UserCircle size={34} />
            <div>
              <strong>My Workspace</strong>
              <span>Personal account</span>
            </div>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-area">

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span>Workspace</span>
            <span className="breadcrumb">/</span>
            <strong>
              {page === "dashboard"
                ? "Dashboard"
                : page === "workspace"
                ? "Brief workspace"
                : page === "history"
                ? "My projects"
                : "Settings"}
            </strong>
          </div>

          <div className="profile-area">
            <button
              className="profile-button"
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <UserCircle size={23} />
              <span>My account</span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <strong>My Workspace</strong>
                <button onClick={() => setPage("settings")}>
                  <Settings size={15} /> Settings
                </button>
                <button onClick={() => setProfileOpen(false)}>
                  <LogOut size={15} /> Close menu
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="page-content">

          {page === "dashboard" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">YOUR PROJECT WORKSPACE</div>
                  <h1>Turn confusion into <span>clarity.</span></h1>
                  <p>
                    Convert vague client requests into clear,
                    structured and editable project briefs.
                  </p>
                </div>
                <div className="welcome-icon">
                  <Sparkles size={36} />
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span>Total briefs</span>
                  <h2>{history.length}</h2>
                  <small>Saved projects</small>
                </div>
                <div className="stat-card">
                  <span>Workspace status</span>
                  <h2 className="status-text">Active</h2>
                  <small>Your workspace is ready</small>
                </div>
                <div className="stat-card">
                  <span>AI assistant</span>
                  <h2 className="status-text">Ready</h2>
                  <small>Gemini integration</small>
                </div>
              </div>

              <div className="generator-card">
                <div className="generator-heading">
                  <div className="generator-icon">
                    <Sparkles size={21} />
                  </div>
                  <div>
                    <h2>Create a new project brief</h2>
                    <p>Start with the client's original message.</p>
                  </div>
                </div>

                <label>CLIENT PROJECT REQUEST</label>

                <textarea
                  value={request}
                  onChange={(e) => setRequest(e.target.value)}
                  placeholder="Example: I need a modern website for my bakery. It should show our products and allow customers to contact us. I want something simple, attractive and ready soon..."
                />

                <div className="generator-footer">
                  <span>
                    <Lightbulb size={15} />
                    Be as detailed as possible.
                  </span>

                  <button
                    className="primary-button"
                    onClick={generateBrief}
                    disabled={loading}
                  >
                    {loading ? "Generating..." : "Generate brief"}
                    {!loading && <ArrowRight size={17} />}
                  </button>
                </div>

                {error && <div className="error-message">{error}</div>}
              </div>

              <div className="recent-heading">
                <div>
                  <h2>Recent projects</h2>
                  <p>Your recently saved project briefs.</p>
                </div>
                <button
                  className="text-button"
                  onClick={() => setPage("history")}
                >
                  View all <ArrowRight size={15} />
                </button>
              </div>

              {history.length === 0 ? (
                <div className="empty-state">
                  <FileText size={30} />
                  <h3>No saved projects yet</h3>
                  <p>Your generated briefs will appear here.</p>
                </div>
              ) : (
                <div className="project-list">
                  {history.slice(0, 3).map((item) => (
                    <button
                      className="project-row"
                      key={item.id}
                      onClick={() => openSavedBrief(item)}
                    >
                      <FileText size={20} />
                      <div>
                        <strong>{item.projectTitle}</strong>
                        <span>{item.savedAt}</span>
                      </div>
                      <ArrowRight size={17} />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {page === "workspace" && (
            <div className="workspace-page">
              <div className="workspace-header">
                <div>
                  <div className="eyebrow">PROJECT DOCUMENT</div>
                  <h1>{brief?.projectTitle || "Brief workspace"}</h1>
                  <p>Edit and organise your project requirements.</p>
                </div>

                <div className="workspace-actions">
                  <button className="secondary-button" onClick={copyBrief}>
                    <Copy size={16} /> Copy
                  </button>
                  <button className="secondary-button" onClick={exportBrief}>
                    <Download size={16} /> Export
                  </button>
                  <button className="primary-button" onClick={saveBrief}>
                    Save brief
                  </button>
                </div>
              </div>

              {!brief ? (
                <div className="empty-state">
                  <FileText size={32} />
                  <h3>No brief opened</h3>
                  <p>Generate a brief from the dashboard first.</p>
                  <button
                    className="primary-button"
                    onClick={() => setPage("dashboard")}
                  >
                    Create a brief
                  </button>
                </div>
              ) : (
                <>
                  <section className="summary-card">
                    <div className="section-title">
                      <FileText size={19} />
                      <h3>Project overview</h3>
                    </div>

                    <label>PROJECT TITLE</label>
                    <input
                      className="title-input"
                      value={brief.projectTitle}
                      onChange={(e) =>
                        updateBrief("projectTitle", e.target.value)
                      }
                    />

                    <label>PROJECT SUMMARY</label>
                    <textarea
                      value={brief.summary}
                      onChange={(e) =>
                        updateBrief("summary", e.target.value)
                      }
                    />
                  </section>

                  <div className="brief-grid">
                    <Section
                      title="Confirmed requirements"
                      icon={CheckCircle2}
                      field="confirmed"
                    />
                    <Section
                      title="Unclear requirements"
                      icon={AlertCircle}
                      field="unclear"
                    />
                    <Section
                      title="Missing decisions"
                      icon={Lightbulb}
                      field="missingDecisions"
                    />
                    <section className="brief-section">
                      <div className="section-heading">
                        <div className="section-title">
                          <ClipboardList size={19} />
                          <h3>Deliverables checklist</h3>
                        </div>
                      </div>

                      {(brief.deliverables || []).map((item, index) => (
                        <label className="check-item" key={index}>
                          <input
                            type="checkbox"
                            checked={!!checked[index]}
                            onChange={(e) =>
                              setChecked((previous) => ({
                                ...previous,
                                [index]: e.target.checked
                              }))
                            }
                          />
                          <input
                            value={item}
                            onChange={(e) => {
                              const updated = [...brief.deliverables];
                              updated[index] = e.target.value;
                              updateBrief("deliverables", updated);
                            }}
                          />
                        </label>
                      ))}

                      <button
                        className="add-item"
                        onClick={() =>
                          updateBrief("deliverables", [
                            ...(brief.deliverables || []),
                            ""
                          ])
                        }
                      >
                        <Plus size={15} /> Add deliverable
                      </button>
                    </section>

                    <Section
                      title="Questions for the client"
                      icon={MessageSquare}
                      field="questions"
                    />
                    <Section
                      title="Assumptions"
                      icon={Lightbulb}
                      field="assumptions"
                    />
                  </div>

                  <section className="original-request">
                    <h3>Original client request</h3>
                    <p>{request || "Original request not available."}</p>
                  </section>
                </>
              )}
            </div>
          )}

          {page === "history" && (
            <>
              <div className="welcome-row">
                <div>
                  <div className="eyebrow">YOUR WORK</div>
                  <h1>My projects</h1>
                  <p>Access and manage your saved project briefs.</p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => setPage("dashboard")}
                >
                  <Plus size={17} /> New brief
                </button>
              </div>

              {history.length === 0 ? (
                <div className="empty-state">
                  <FileText size={30} />
                  <h3>No projects saved</h3>
                  <p>Create your first project brief to get started.</p>
                </div>
              ) : (
                <div className="project-list">
                  {history.map((item) => (
                    <div className="project-row" key={item.id}>
                      <FileText size={21} />
                      <button
                        className="project-info"
                        onClick={() => openSavedBrief(item)}
                      >
                        <strong>{item.projectTitle}</strong>
                        <span>{item.savedAt}</span>
                        </button>

                      <button
                        className="icon-button delete-item"
                        title="Delete project"
                        onClick={() => deleteBrief(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {page === "settings" && (
            <div className="settings-page">
              <div className="eyebrow">PREFERENCES</div>
              <h1>Settings</h1>
              <p>Manage your BriefReady workspace.</p>

              <div className="summary-card">
                <h3>Workspace information</h3>
                <p>BriefReady AI Project Clarity Workspace</p>
                <p>AI assistant: Gemini</p>
                <p>Saved projects: {history.length}</p>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
