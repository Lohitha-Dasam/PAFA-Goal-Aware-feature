// src/components/AlertsPanel.jsx
import React from 'react';

const severityColor = {
  info: '#2563eb',
  warn: '#f59e0b',
  error: '#dc2626',
  suggestion: '#059669',
};

export default function AlertsPanel({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return <div className="ga-empty">No alerts right now. You’re on track.</div>;
  }
  return (
    <div className="ga-alerts">
      {alerts.map((a, i) => (
        <div key={i} className="ga-alert" style={{ borderLeftColor: severityColor[a.severity] || '#6b7280' }}>
          <div className="ga-alert-title" style={{ color: severityColor[a.severity] || '#111827' }}>
            {a.type.replace(/_/g, ' ').toUpperCase()}
          </div>
          <div className="ga-alert-text">{a.message}</div>
        </div>
      ))}
    </div>
  );
}