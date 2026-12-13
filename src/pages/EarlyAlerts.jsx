import { Alert } from "../components/ui";

export default function EarlyAlerts({ alerts, onResolve }) {
  return (
    <>
      <h1>Early Warning Notifications</h1>
      {alerts.length === 0 && <Alert type="success">No active academic alerts.</Alert>}
      {alerts.map((alert) => {
        const high = alert.risk === "High";
        return <div key={alert.id}>
          <Alert type={high ? "error" : "warning"}>
            {high ? "🚨 HIGH RISK" : "⚠️ MEDIUM RISK"}: {alert.name} | Attendance: {Number(alert.attendance)}% | Marks: {Number(alert.marks)}%
          </Alert>
          <div className="alert-caption">{alert.message} <button type="button" onClick={() => onResolve(alert.id)}>Mark resolved</button></div>
        </div>;
      })}
    </>
  );
}
