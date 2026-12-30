import React, { useEffect, useState } from "react";
import {
  LayoutDashboard, FolderOpen, FileText, Settings, Plus,
  Trash2, Download, Copy, Menu, X, ArrowRight,
  CheckCircle2, Circle, AlertCircle, Save, Quote
} from "lucide-react";
import "./style.css";

const blankBrief = () => ({
  id: null,
  title: "",
  client: "",
  originalRequest: "",
  summary: "",
  confirmed: [],
  unclear: [],
  decisions: [],
  deliverables: [],
  questions: [],
  createdAt: new Date().toLocaleDateString()
});

export default function App() {
  const [page, setPage] = useState("overview");
  const [brief, setBrief] = useState(blankBrief);
  const [projects, setProjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("briefready-projects")) || [];
    } catch {
      return [];
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("briefready-projects", JSON.stringify(projects));
  }, [projects]);

  function notify(text) {
    setMessage(text);
    setTimeout(() => setMessage(""), 2200);
  }

  function update(field, value) {
    setBrief(old => ({ ...old, [field]: value }));
  }

  function createWorkspace() {
    if (!brief.originalRequest.trim()) {
      notify("Paste the client's request first.");
      return;
    }
    if (!brief.id) {
      setBrief(old => ({
        ...old,
        id: Date.now(),
        title: old.title || "Untitled project"
      }));
    }
    setPage("editor");
  }

  function newProject() {
    setBrief(blankBrief());
    setPage("editor");
    setMenuOpen(false);
  }

  function addItem(field) {
    update(field, [...brief[field], { text: "", source: "", done: false }]);
  }

  function editItem(field, index, key, value) {
    const next = [...brief[field]];
    next[index] = { ...next[index], [key]: value };
    update(field, next);
  }

  function removeItem(field, index) {
    update(field, brief[field].filter((_, i) => i !== index));
  }

  function saveProject() {
    if (!brief.title.trim()) {
      notify("Enter a project title before saving.");
      return;
    }

    const saved = {
      ...brief,
      id: brief.id || Date.now(),
      createdAt: brief.createdAt || new Date().toLocaleDateString()
    };

    setProjects(old => {
      const exists = old.some(item => item.id === saved.id);
      return exists
        ? old.map(item => item.id === saved.id ? saved : item)
        : [saved, ...old];
    });

    setBrief(saved);
    notify("Project saved.");
  }

  function openProject(project) {
    setBrief(project);
    setPage("editor");
    setMenuOpen(false);
  }

  function deleteProject(id) {
    setProjects(old => old.filter(item => item.id !== id));
    if (brief.id === id) setBrief(blankBrief());
    notify("Project deleted.");
  }

  function exportProject() {
    const text = [
      brief.title,
      `Client: ${brief.client}`,
      "",
      "ORIGINAL CLIENT REQUEST",
      brief.originalRequest,
      "",
      "PROJECT SUMMARY",
      brief.summary,
      "",
      "CONFIRMED REQUIREMENTS",
      ...brief.confirmed.map(x => `- ${x.text}\n  Source: ${x.source}`),
      "",
      "UNCLEAR REQUIREMENTS",
      ...brief.unclear.map(x => `- ${x.text}\n  Source: ${x.source}`),
      "",
      "MISSING DECISIONS",
      ...brief.decisions.map(x => `- ${x.text}`),
      "",
      "DELIVERABLES",
      ...brief.deliverables.map(x => `- [${x.done ? "x" : " "}] ${x.text}`),
      "",
      "CLIENT QUESTIONS",
      ...brief.questions.map(x => `- ${x.text}`)
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${brief.title || "project-brief"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Brief exported.");
  }

  async function copyProject() {
    try {
      await navigator.clipboard.writeText(
        `${brief.title}\n\n${brief.originalRequest}\n\n${brief.summary}`
      );
      notify("Copied to clipboard.");
    } catch {
      notify("Copy unavailable in this browser.");
    }
  }

  function ItemSection({ title, subtitle, field, source = true, checklist = false }) {
    return (
      <section className="work-section">
        <div className="work-section-heading">
          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
          <button className="add-button" onClick={() => addItem(field)}>
            <Plus size={15} /> Add item
          </button>
        </div>

        {brief[field].length === 0 && (
          <div className="section-empty">Nothing added yet.</div>
        )}

        {brief[field].map((item, index) => (
          <div className="requirement-item" key={index}>
            {checklist && (
              <button
                className={`check-control ${item.done ? "checked" : ""}`}
                onClick={() => editItem(field, index, "done", !item.done)}
                title="Toggle completion"
              >
                {item.done ? <CheckCircle2 size={19} /> : <Circle size={19} />}
              </button>
            )}

            <div className="requirement-fields">
              <input
                value={item.text}
                placeholder="Describe the item..."
                onChange={e => editItem(field, index, "text", e.target.value)}
              />
              {source && (
                <div className="source-input">
                  <Quote size={13} />
                  <input
                    value={item.source}
                    placeholder="Original client wording / evidence (optional)"
                    onChange={e => editItem(field, index, "source", e.target.value)}
                  />
                </div>
              )}
            </div>

            <button
              className="remove-item"
              onClick={() => removeItem(field, index)}
              title="Remove item"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </section>
    );
  }

  const nav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "projects", label: "Projects", icon: FolderOpen },
    { id: "editor", label: "Brief workspace", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings }
  ];

  return (
    <div className="app-shell">
      {menuOpen && (
        <button className="menu-backdrop" onClick={() => setMenuOpen(false)} />
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">B</div>
          <div>
            <strong>BriefReady</strong>
            <span>Project clarity workspace</span>
          </div>
          <button className="close-menu" onClick={() => setMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {nav.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? "active" : ""}`}
                onClick={() => {
                  setPage(item.id);
                  setMenuOpen(false);
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-note">
            <FileText size={19} />
            <strong>Clear projects start here.</strong>
            <p>Keep requirements, decisions and deliverables in one place.</p>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">B</div>
            <div><strong>My workspace</strong><span>Personal account</span></div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setMenuOpen(true)}>
            <Menu size={21} />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> {nav.find(x => x.id === page)?.label}</div>
          <div className="topbar-label"><span /> Workspace ready</div>
        </header>

        <div className="content-area">
          {message && <div className="notice"><CheckCircle2 size={16} /> {message}</div>}

          {page === "overview" && (
            <>
              <section className="welcome-hero">
                <div className="hero-copy">
                  <div className="eyebrow">PROJECT MANAGEMENT WORKSPACE</div>
                  <h1>Make every project<br /><span>clear from the start.</span></h1>
                  <p>
                    Organise client requests, record requirements,
                    resolve uncertainties and keep deliverables on track.
                  </p>
                  <button className="primary-button" onClick={newProject}>
                    Create a project <ArrowRight size={17} />
                  </button>
                </div>
                <div className="hero-art">
                  <div className="art-glow" />
                  <div className="art-document">
                    <div className="art-doc-head"><FileText size={21} /> PROJECT BRIEF</div>
                    <div className="art-rule wide" />
                    <div className="art-rule" />
                    <div className="art-rule short" />
                    <div className="art-separator" />
                    <div className="art-status"><CheckCircle2 size={16} /> Requirements organised</div>
                    <div className="art-status"><CheckCircle2 size={16} /> Decisions recorded</div>
                    <div className="art-status"><CheckCircle2 size={16} /> Deliverables tracked</div>
                  </div>
                </div>
              </section>

              <div className="overview-stats">
                <div className="overview-stat"><span>01</span><strong>{projects.length}</strong><small>Saved projects</small></div>
                <div className="overview-stat"><span>02</span><strong>{projects.reduce((n, p) => n + (p.confirmed?.length || 0), 0)}</strong><small>Recorded requirements</small></div>
                <div className="overview-stat"><span>03</span><strong>{projects.reduce((n, p) => n + (p.deliverables?.filter(d => d.done).length || 0), 0)}</strong><small>Completed deliverables</small></div>
              </div>

              <div className="section-heading-main">
                <div><h2>Start with a client request</h2><p>Keep the client's original words as your reference.</p></div>
              </div>

              <div className="request-card">
                <label>CLIENT / PROJECT NAME</label>
                <input
                  value={brief.title}
                  onChange={e => update("title", e.target.value)}
                  placeholder="e.g. Nova clothing website"
                />
                <label>ORIGINAL CLIENT REQUEST</label>
                <textarea
                  value={brief.originalRequest}
                  onChange={e => update("originalRequest", e.target.value)}
                  placeholder="Paste the client's complete request here..."
                />
                <div className="request-footer">
                  <span><Quote size={14} /> Original wording is preserved in your workspace.</span>
                  <button className="primary-button" onClick={createWorkspace}>
                    Organise request <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <div className="section-heading-main recent-heading">
                <div><h2>Recent projects</h2><p>Continue working on a saved brief.</p></div>
                <button className="link-button" onClick={() => setPage("projects")}>View all <ArrowRight size={15} /></button>
              </div>
              <ProjectList projects={projects.slice(0, 4)} openProject={openProject} deleteProject={deleteProject} />
            </>
          )}

          {page === "editor" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">PROJECT WORKSPACE</div><h1>Project brief</h1><p>Record what is known, what is unclear and what needs a decision.</p></div>
                <button className="secondary-button" onClick={newProject}><Plus size={16} /> New project</button>
              </div>

              <div className="editor-meta">
                <div><label>PROJECT NAME</label><input value={brief.title} onChange={e => update("title", e.target.value)} placeholder="Enter project name" /></div>
                <div><label>CLIENT NAME</label><input value={brief.client} onChange={e => update("client", e.target.value)} placeholder="Enter client name" /></div>
              </div>

              <div className="editor-grid">
                <div className="original-panel">
                  <div className="panel-title"><Quote size={17} /><h3>Original client request</h3></div>
                  <textarea
                    value={brief.originalRequest}
                    onChange={e => update("originalRequest", e.target.value)}
                    placeholder="Paste the original request here..."
                  />
                  <div className="original-note"><AlertCircle size={15} /> Keep the original wording unchanged when possible. Use it as evidence when recording requirements.</div>
                  <label className="field-label">PROJECT SUMMARY</label>
                  <textarea
                    className="summary-box"
                    value={brief.summary}
                    onChange={e => update("summary", e.target.value)}
                    placeholder="Write a short summary of the client's goal..."
                  />
                </div>

                <div className="brief-workspace">
                  <div className="workspace-toolbar">
                    <div><span className="draft-label">WORKING DRAFT</span><p>Editable project information</p></div>
                    <div className="toolbar-buttons">
                      <button className="icon-button" title="Copy" onClick={copyProject}><Copy size={17} /></button>
                      <button className="icon-button" title="Export" onClick={exportProject}><Download size={17} /></button>
                      <button className="primary-button save-button" onClick={saveProject}><Save size={16} /> Save</button>
                    </div>
                  </div>

                  <ItemSection title="Confirmed requirements" subtitle="What the client has clearly requested." field="confirmed" />
                  <ItemSection title="Unclear requirements" subtitle="Wording that needs clarification." field="unclear" />
                  <ItemSection title="Missing decisions" subtitle="Choices the client still needs to make." field="decisions" source={false} />
                  <ItemSection title="Deliverables checklist" subtitle="Outputs that need to be completed." field="deliverables" source={false} checklist />
                  <ItemSection title="Questions for the client" subtitle="Questions to resolve before work begins." field="questions" source={false} />

                  <div className="editor-actions">
                    <button className="secondary-button" onClick={copyProject}><Copy size={16} /> Copy</button>
                    <button className="secondary-button" onClick={exportProject}><Download size={16} /> Export</button>
                    <button className="primary-button" onClick={saveProject}><Save size={16} /> Save project</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {page === "projects" && (
            <>
              <div className="page-heading">
                <div><div className="eyebrow">YOUR WORKSPACE</div><h1>Projects</h1><p>Manage your saved project briefs.</p></div>
                <button className="primary-button" onClick={newProject}><Plus size={16} /> New project</button>
              </div>
              <ProjectList projects={projects} openProject={openProject} deleteProject={deleteProject} />
            </>
          )}

          {page === "settings" && (
            <>
              <div className="page-heading"><div><div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p>Basic workspace information.</p></div></div>
              <div className="settings-panel">
                <h3>Workspace details</h3>
                <p>BriefReady project clarification and management workspace.</p>
                <div className="settings-line"><span>Saved projects</span><strong>{projects.length}</strong></div>
                <div className="settings-line"><span>Storage</span><strong>This browser</strong></div>
                <div className="settings-line"><span>AI integration</span><strong>Not used</strong></div>
                <button className="secondary-button" onClick={() => {
                  if (window.confirm("Delete all saved projects?")) {
                    setProjects([]);
                    notify("All projects deleted.");
                  }
                }}><Trash2 size={16} /> Clear all projects</button>
              </div>
            </>
          )}

          <footer className="app-footer">
            <span>BriefReady · Plan. Clarify. Deliver.</span>
            <span>Project clarity, in one workspace.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function ProjectList({ projects, openProject, deleteProject }) {
  if (!projects.length) {
    return <div className="empty-projects"><FolderOpen size={28} /><h3>No projects yet</h3><p>Create your first project brief to get started.</p></div>;
  }

  return (
    <div className="project-list">
      {projects.map(project => (
        <div className="project-row" key={project.id}>
          <div className="project-icon"><FileText size={19} /></div>
          <button className="project-details" onClick={() => openProject(project)}>
            <strong>{project.title || "Untitled project"}</strong>
            <span>{project.client || "No client name"} · {project.createdAt}</span>
          </button>
          <span className="project-count">{project.deliverables?.length || 0} deliverables</span>
          <button className="icon-button" onClick={() => openProject(project)} title="Open"><ArrowRight size={17} /></button>
          <button className="icon-button delete-button" onClick={() => {
            if (window.confirm("Delete this project?")) deleteProject(project.id);
          }} title="Delete"><Trash2 size={16} /></button>
        </div>
      ))}
    </div>
  );
}
