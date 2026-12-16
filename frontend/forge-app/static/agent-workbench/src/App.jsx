import { Fragment, useMemo, useState } from "react";

const agents = [
  { id: "AGENT-01", name: "Database Remediation", domain: "Data quality", status: "Foundation", icon: "DB", description: "Finds inconsistent, incomplete and invalid records; proposes governed data corrections." },
  { id: "AGENT-02", name: "Identity & Access", domain: "Identity", status: "Planned", icon: "ID", description: "Audits account health, authentication, roles and access permissions." },
  { id: "AGENT-03", name: "Application Performance", domain: "Applications", status: "Planned", icon: "AP", description: "Investigates API latency, errors, failed transactions and service bottlenecks." },
  { id: "AGENT-04", name: "Network Connectivity", domain: "Network", status: "Planned", icon: "NW", description: "Checks reachability, DNS, packet loss and connectivity events." },
  { id: "AGENT-05", name: "Email & Messaging", domain: "Messaging", status: "Planned", icon: "EM", description: "Investigates mail delivery, SMTP failures, queues and domain configuration." },
  { id: "AGENT-06", name: "Infrastructure Capacity", domain: "Infrastructure", status: "Planned", icon: "IN", description: "Monitors CPU, memory, disk capacity and resource exhaustion." },
  { id: "AGENT-07", name: "Security & Suspicious Login", domain: "Security", status: "Planned", icon: "SC", description: "Identifies suspicious authentication and access patterns for human review." },
  { id: "AGENT-08", name: "Incident Root Cause", domain: "ITSM", status: "Planned", icon: "RC", description: "Correlates recurring incidents and builds evidence-backed root-cause hypotheses." },
  { id: "AGENT-09", name: "Employee Provisioning", domain: "Workforce IT", status: "Planned", icon: "EP", description: "Audits onboarding tasks, accounts, licenses, software and equipment provisioning." },
];

const tabs = ["Overview", "Original Data", "Findings", "Remediation Plan", "Approval", "Corrected Data", "Before & After", "Verification", "Audit History"];

const sampleRows = [
  { id: "CUST-0015", name: "John Smith", email: "john.gmail.com", afterEmail: "john@gmail.com", status: "Unknown", afterStatus: "Active", issue: "Malformed email; invalid status" },
  { id: "CUST-0028", name: "Maria Garcia", email: "maria@example.com", afterEmail: "maria@example.com", status: "", afterStatus: "Active", issue: "Missing customer status" },
  { id: "CUST-0042", name: "David Lee", email: "david.example.com", afterEmail: "david@example.com", status: "Active", afterStatus: "Active", issue: "Malformed email address" },
  { id: "CUST-0061", name: "Aisha Patel", email: "aisha@example.com", afterEmail: "aisha@example.com", status: "Suspended", afterStatus: "Suspended", issue: "No correction required" },
];

function Icon({ children }) {
  return <span className="agent-icon" aria-hidden="true">{children}</span>;
}

function Metric({ label, value, note }) {
  return <div className="metric-card"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>;
}

function Status({ children, tone = "neutral" }) {
  return <span className={`status status-${tone}`}>{children}</span>;
}

function App() {
  const [selectedAgent, setSelectedAgent] = useState("AGENT-01");
  const [activeTab, setActiveTab] = useState("Overview");
  const [query, setQuery] = useState("");
  const [showAllAgents, setShowAllAgents] = useState(false);
  const agent = agents.find((item) => item.id === selectedAgent) ?? agents[0];
  const filteredRows = useMemo(() => sampleRows.filter((row) => Object.values(row).join(" ").toLowerCase().includes(query.toLowerCase())), [query]);

  const selectAgent = (id) => {
    setSelectedAgent(id);
    setActiveTab("Overview");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">IO</div>
          <div><b>ITSM Intelligence</b><small>OPERATIONS OS</small></div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch"><span className="workspace-dot" /> Demo Enterprise <span className="chevron">⌄</span></button>
        <nav className="main-nav" aria-label="Main navigation">
          <button className="nav-item active"><span>▦</span> Overview</button>
          <button className="nav-item"><span>◈</span> Agent Workbench</button>
          <button className="nav-item"><span>◷</span> Run History</button>
          <button className="nav-item"><span>✓</span> Approval Center <i>3</i></button>
          <button className="nav-item"><span>▤</span> Incidents</button>
          <button className="nav-item"><span>⌁</span> Audit & Reports</button>
        </nav>
        <div className="side-section">
          <div className="side-heading">SPECIALIST AGENTS <span>09</span></div>
          {agents.slice(0, showAllAgents ? 9 : 5).map((item) => (
            <button key={item.id} className={`agent-nav ${selectedAgent === item.id ? "selected" : ""}`} onClick={() => selectAgent(item.id)}>
              <Icon>{item.icon}</Icon><span>{item.name}</span>
              <span className={`agent-state ${item.status === "Foundation" ? "ready" : ""}`} />
            </button>
          ))}
          <button className="view-all" onClick={() => setShowAllAgents((value) => !value)}>{showAllAgents ? "Show fewer" : "View all 9 agents"} <span>→</span></button>
        </div>
        <div className="sidebar-bottom">
          <div className="connection"><span className="connection-dot" /><div><b>Demo environment</b><small>Sample data only · no live writes</small></div></div>
          <div className="user-profile"><div className="avatar">IT</div><div><b>IT Operations</b><small>Workspace operator</small></div><span>•••</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Agents <span>/</span> <b>{agent.name}</b></div>
          <div className="top-actions"><span className="environment-pill"><i /> SAMPLE ENVIRONMENT</span><button className="icon-button" aria-label="Notifications">♧<em>2</em></button><div className="top-avatar">IT</div></div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow">ENTERPRISE SERVICE INTELLIGENCE</div><h1>Operations overview</h1><p>Investigate issues, govern corrective actions and verify every outcome.</p></div>
            <button className="secondary-button" onClick={() => setActiveTab("Audit History")}>↧ Export activity</button>
          </section>

          <section className="metrics-grid">
            <Metric label="SPECIALIST AGENTS" value="09" note="One unified workbench" />
            <Metric label="SAMPLE RECORDS" value="100" note="Database demo dataset" />
            <Metric label="DETECTED FINDINGS" value="10" note="Illustrative demo results" />
            <Metric label="VERIFIED CORRECTIONS" value="—" note="Awaiting approved execution" />
          </section>

          <section className="agent-banner">
            <div className="agent-banner-icon"><Icon>{agent.icon}</Icon></div>
            <div className="agent-banner-copy"><div className="agent-title-line"><span>{agent.id}</span><Status tone={agent.status === "Foundation" ? "success" : "neutral"}>{agent.status}</Status></div><h2>{agent.name}</h2><p>{agent.description}</p></div>
            <button className="primary-button" onClick={() => setActiveTab("Findings")}>Open workbench <span>→</span></button>
          </section>

          <section className="workbench-card">
            <div className="workbench-heading"><div><div className="eyebrow">AGENT WORKBENCH</div><h2>Investigation & remediation workspace</h2><p>Consistent review process across all nine specialist agents.</p></div><Status tone="info">DEMO PREVIEW</Status></div>
            <div className="tab-bar" role="tablist" aria-label="Agent workbench sections">
              {tabs.map((tab) => <button key={tab} role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? "tab active-tab" : "tab"} onClick={() => setActiveTab(tab)}>{tab}</button>)}
            </div>

            {activeTab === "Overview" && <div className="overview-panel">
              <div className="overview-grid">
                <div className="overview-block"><span className="block-label">RUN STATUS</span><div className="large-status"><Status tone="success">Investigation complete</Status></div><p>Sample analysis is ready for operator review. No source data has been modified.</p></div>
                <div className="overview-block"><span className="block-label">DATA SOURCE</span><strong>customers_demo.sqlite</strong><p>100 synthetic customer records · 19 fields · Baseline preserved</p></div>
                <div className="overview-block"><span className="block-label">GOVERNANCE</span><strong>Human approval required</strong><p>Proposed changes remain pending. Live execution is disabled.</p></div>
              </div>
              <div className="process-strip">{["Original snapshot", "AI findings", "Proposed actions", "Human approval", "Execution", "Verification"].map((step, index) => <div className="process-step" key={step}><span>{String(index + 1).padStart(2, "0")}</span><b>{step}</b>{index < 5 && <i>→</i>}</div>)}</div>
              <div className="section-title-row"><h3>Recent findings</h3><button className="text-button" onClick={() => setActiveTab("Findings")}>View all findings →</button></div>
              <FindingList />
            </div>}

            {activeTab === "Original Data" && <DataPanel title="Immutable original snapshot" subtitle="The baseline is preserved separately from any proposed or executed changes." rows={filteredRows} query={query} setQuery={setQuery} mode="before" />}
            {activeTab === "Findings" && <div className="tab-content"><div className="section-title-row"><div><h3>AI investigation findings</h3><p>Evidence-backed issues identified in the sample dataset.</p></div><Status tone="warning">10 findings · sample</Status></div><FindingList detailed /></div>}
            {activeTab === "Remediation Plan" && <div className="tab-content"><div className="section-title-row"><div><h3>Proposed remediation plan</h3><p>Review exact field-level changes before requesting approval.</p></div><Status tone="warning">Pending review</Status></div><DataPanel title="Proposed changes (illustrative)" subtitle="These values are proposals, not actual post-execution data." rows={filteredRows} query={query} setQuery={setQuery} mode="proposal" /></div>}
            {activeTab === "Approval" && <div className="tab-content"><div className="approval-callout"><div className="approval-symbol">!</div><div><b>Human decision required</b><p>Consequential actions must be approved by an authorized operator. The agent cannot approve its own plan.</p></div></div><h3>Approval queue</h3><div className="approval-row"><div><b>PLAN-DB-0001 · Customer data normalization</b><p>10 proposed corrections · Sample mode · No live writes</p></div><Status tone="warning">Awaiting human review</Status></div><button className="disabled-button" disabled>Approval action unavailable in static preview</button></div>}
            {activeTab === "Corrected Data" && <div className="tab-content"><div className="verification-empty"><div className="verification-icon">↔</div><h3>No corrected snapshot exists yet</h3><p>This section will display the actual data captured after an approved action executes. Proposed values are shown separately in Before & After. No action has executed in this preview.</p><Status tone="neutral">Post-state not captured</Status></div></div>}
            {activeTab === "Before & After" && <ComparisonPanel rows={filteredRows} />}
            {activeTab === "Verification" && <div className="tab-content"><div className="verification-empty"><div className="verification-icon">✓</div><h3>Verification has not run</h3><p>After an approved action executes, independent checks will compare the actual post-state with the expected outcome.</p><Status tone="neutral">Not verified</Status></div></div>}
            {activeTab === "Audit History" && <div className="tab-content"><h3>Execution and audit timeline</h3><div className="timeline">{[["Baseline captured","Original synthetic dataset preserved"],["Investigation completed","Illustrative findings prepared for review"],["Remediation plan drafted","No action executed; approval not granted"]].map(([title, detail], i) => <div className="timeline-item" key={title}><span className="timeline-dot" /><div><b>{title}</b><p>{detail}</p><small>Demo event {String(i + 1).padStart(2, "0")}</small></div></div>)}</div></div>}
          </section>
          <footer className="page-footer"><span>ITSM Intelligence OS <b>·</b> Governed AI operations</span><span>Prototype UI · Synthetic data · No live remediation</span></footer>
        </div>
      </main>
    </div>
  );
}

function FindingList({ detailed = false }) {
  const findings = [
    ["Malformed customer email address", "CUST-0015, CUST-0042", "High", "warning"],
    ["Customer status is missing or invalid", "CUST-0015, CUST-0028", "Medium", "info"],
    ["Duplicate contact candidate requires review", "CUST-0077, CUST-0081", "Medium", "info"],
  ];
  return <div className="finding-list">{findings.map(([title, ids, severity, tone]) => <div className="finding-row" key={title}><span className={`severity-dot ${tone}`} /><div className="finding-copy"><b>{title}</b><small>{ids} · Evidence attached</small>{detailed && <p>Detected by deterministic sample validation. Review the affected records and proposed correction before approval.</p>}</div><Status tone={tone === "warning" ? "warning" : "info"}>{severity}</Status></div>)}</div>;
}

function DataPanel({ title, subtitle, rows, query, setQuery, mode }) {
  const value = (row, field) => {
    if (field === "email") return mode === "after" ? row.afterEmail : row.email;
    if (field === "status") return mode === "after" ? row.afterStatus : row.status || "—";
    return row[field] ?? "—";
  };
  return <div className="tab-content"><div className="section-title-row"><div><h3>{title}</h3><p>{subtitle}</p></div><span className="record-count">{rows.length} records shown</span></div><div className="table-toolbar"><input aria-label="Search records" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search record ID, name or value..." /><button className="secondary-button">Columns ▾</button><button className="secondary-button">Export CSV</button></div><div className="table-wrap"><table><thead><tr><th>RECORD ID</th><th>CUSTOMER</th><th>EMAIL</th><th>STATUS</th><th>DATA QUALITY</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td className="mono">{row.id}</td><td>{row.name}</td><td className={mode === "before" && row.email !== row.afterEmail ? "bad-value" : ""}>{value(row, "email")}</td><td>{value(row, "status")}</td><td><Status tone={row.email !== row.afterEmail || !row.status ? "warning" : "success"}>{row.email !== row.afterEmail || !row.status ? "Review" : "OK"}</Status></td></tr>)}</tbody></table></div><div className="table-foot">Showing illustrative records from the synthetic dataset. Full 100-row pagination will be connected to the backend dataset API.</div></div>;
}

function ComparisonPanel({ rows }) {
  return <div className="tab-content"><div className="section-title-row"><div><h3>Before / After / Difference</h3><p>Proposed values are displayed separately from actual post-execution state.</p></div><Status tone="warning">Proposal preview</Status></div><div className="comparison-legend"><span><i className="legend-before" /> Original</span><span><i className="legend-after" /> Proposed after</span><span><i className="legend-change" /> Changed field</span></div><div className="table-wrap"><table className="comparison-table"><thead><tr><th>RECORD</th><th>FIELD</th><th>BEFORE</th><th>PROPOSED AFTER</th><th>DIFFERENCE</th></tr></thead><tbody>{rows.map((row) => <Fragment key={row.id}><tr><td className="mono">{row.id}</td><td>Email</td><td className="bad-value">{row.email}</td><td className="good-value">{row.afterEmail}</td><td><Status tone={row.email !== row.afterEmail ? "warning" : "success"}>{row.email !== row.afterEmail ? "Change proposed" : "No change"}</Status></td></tr><tr><td className="mono">{row.id}</td><td>Status</td><td>{row.status || "Empty"}</td><td className="good-value">{row.afterStatus}</td><td><Status tone={!row.status || row.status !== row.afterStatus ? "warning" : "success"}>{!row.status || row.status !== row.afterStatus ? "Change proposed" : "No change"}</Status></td></tr></Fragment>)}</tbody></table></div><div className="notice-box"><b>Important:</b> The right-hand column shows proposed values only. It becomes “Corrected Data” only after approved execution and independent verification.</div></div>;
}

export default App;
