import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Alert, SimpleMetric } from "../components/ui";
import { RISK_COLORS } from "../utils";

function PointTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div style={{ background: "#fff", border: "1px solid #DBE3EF", borderRadius: 8, padding: "8px 12px", fontSize: 13 }}>
      <b>{p.Name}</b>
      <div>Attendance: {p.Attendance}%</div>
      <div>Marks: {p.Marks}%</div>
      <div>Risk: {p.Risk}</div>
    </div>
  );
}

export default function Analytics({ students, stats }) {
  if (!students.length)
    return (
      <>
        <h1>Academic Performance Analytics</h1>
        <Alert type="info">Register students to view analytics.</Alert>
      </>
    );

  return (
    <>
      <h1>Academic Performance Analytics</h1>
      <div className="grid grid-2">
        <SimpleMetric label="Average Attendance" value={`${stats.avgAttendance}%`} />
        <SimpleMetric label="Average Marks" value={`${stats.avgMarks}%`} />
      </div>

      <h3 style={{ marginTop: 24 }}>Attendance vs Marks</h3>
      <div className="panel">
        <ResponsiveContainer width="100%" height={420}>
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="Attendance" name="Attendance" domain={[0, 100]}
              label={{ value: "Attendance (%)", position: "insideBottom", offset: -10 }} />
            <YAxis type="number" dataKey="Marks" name="Marks" domain={[0, 100]}
              label={{ value: "Marks (%)", angle: -90, position: "insideLeft" }} />
            <ZAxis range={[90, 90]} />
            <Tooltip content={<PointTip />} />
            <Legend verticalAlign="top" />
            {["High", "Medium", "Low"].map((risk) => (
              <Scatter key={risk} name={risk} data={students.filter((s) => s.Risk === risk)} fill={RISK_COLORS[risk]} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
