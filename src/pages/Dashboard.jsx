import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { Alert, MetricCard, StudentTable } from "../components/ui";
import { RISK_COLORS } from "../utils";

export default function Dashboard({ students, stats }) {
  const { total, high, medium, low, avgAttendance, avgMarks } = stats;
  const riskData = [
    { name: "High", value: high },
    { name: "Medium", value: medium },
    { name: "Low", value: low },
  ];
  const attention = students.filter((s) => s.Risk === "High" || s.Risk === "Medium");

  return (
    <>
      <div className="hero">
        <h2>Welcome to EduPulse 👋</h2>
        <p>Monitor academic performance, identify students at risk, and provide timely support.</p>
      </div>

      <div className="grid grid-4">
        <MetricCard label="TOTAL STUDENTS" value={total} note="Registered students" />
        <MetricCard label="HIGH RISK" value={high} note="Require immediate attention" />
        <MetricCard label="AVG. ATTENDANCE" value={`${avgAttendance}%`} note="Overall attendance" />
        <MetricCard label="AVG. MARKS" value={`${avgMarks}%`} note="Academic performance" />
      </div>

      <div className="section-title">Academic Overview</div>

      {total ? (
        <>
          <div className="grid grid-2">
            <div className="panel">
              <div className="chart-title">Student Risk Distribution</div>
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie data={riskData} dataKey="value" nameKey="name" innerRadius="65%" outerRadius="90%" paddingAngle={2}>
                    {riskData.map((d) => <Cell key={d.name} fill={RISK_COLORS[d.name]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="panel">
              <div className="chart-title">Attendance and Marks</div>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={students}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="Name" label={{ value: "Student", position: "insideBottom", offset: -4 }} />
                  <YAxis domain={[0, 100]} label={{ value: "Percentage", angle: -90, position: "insideLeft" }} />
                  <Tooltip />
                  <Legend verticalAlign="top" />
                  <Bar dataKey="Attendance" fill="#4169e1" />
                  <Bar dataKey="Marks" fill="#36b987" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="section-title">Students Requiring Attention</div>
          {attention.length ? <StudentTable rows={attention} /> : null}

          {high ? (
            <Alert type="warning">{high} high-risk students need immediate academic support.</Alert>
          ) : (
            <Alert type="success">No high-risk students currently.</Alert>
          )}
        </>
      ) : (
        <Alert type="info">No students have been added yet. Open 'Add Student' to enter student details.</Alert>
      )}
    </>
  );
}
