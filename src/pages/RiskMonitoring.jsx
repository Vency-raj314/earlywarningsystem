import { useState } from "react";
import { Alert, SimpleMetric, StudentTable } from "../components/ui";

export default function RiskMonitoring({ students, stats }) {
  const [selected, setSelected] = useState("All");
  const filtered = selected === "All" ? students : students.filter((s) => s.Risk === selected);

  return (
    <>
      <h1>Academic Risk Monitoring</h1>
      <div className="grid grid-3">
        <SimpleMetric label="High Risk" value={stats.high} />
        <SimpleMetric label="Medium Risk" value={stats.medium} />
        <SimpleMetric label="Low Risk" value={stats.low} />
      </div>

      {students.length ? (
        <>
          <div className="field" style={{ marginTop: 20, maxWidth: 320 }}>
            <label>Filter by risk level</label>
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              {["All", "High", "Medium", "Low"].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <StudentTable rows={filtered} />
        </>
      ) : (
        <Alert type="info">Register students to monitor academic risk.</Alert>
      )}
    </>
  );
}
