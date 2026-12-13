import { RISK_COLORS } from "../utils";

export const Alert = ({ type = "info", children }) => <div className={`alert ${type}`}>{children}</div>;

export const MetricCard = ({ label, value, note }) => (
  <div className="metric-card">
    <div className="metric-label">{label}</div>
    <div className="metric-value">{value}</div>
    <div className="metric-note">{note}</div>
  </div>
);

export const SimpleMetric = ({ label, value }) => (
  <div className="st-metric">
    <div className="label">{label}</div>
    <div className="value">{value}</div>
  </div>
);

export const Field = ({ label, children }) => (
  <div className="field">
    <label>{label}</label>
    {children}
  </div>
);

export function StudentTable({ rows, onEdit, onDelete }) {
  if (!rows.length) return null;
  const headers = Object.keys(rows[0]);
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>{headers.map((h) => <th key={h}>{h}</th>)}{(onEdit || onDelete) && <th>Actions</th>}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.ID}>
              {headers.map((h) => (
                <td key={h}>
                  {h === "Risk" ? (
                    <span className="badge" style={{ background: RISK_COLORS[r[h]], color: r[h] === "Medium" ? "#5a3f00" : "#fff" }}>
                      {r[h]}
                    </span>
                  ) : (
                    r[h]
                  )}
                </td>
              ))}
              {(onEdit || onDelete) && <td>{onEdit && <button type="button" onClick={() => onEdit(r)}>Edit</button>} {onDelete && <button type="button" onClick={() => onDelete(r)}>Delete</button>}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
