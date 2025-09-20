// src/App.jsx
import React from 'react';
import GoalAwareAssistant from './components/GoalAwareAssistant';
import './styles/goalAware.css';

export default function App() {
  return (
    <div className="ga-page">
      <header className="ga-header">
        <h1>Goal‑Aware Spending Assistant</h1>
        <div className="ga-subtitle">React demo — Local state + Alerts</div>
      </header>
      <main className="ga-container">
        <GoalAwareAssistant />
      </main>
      <footer className="ga-footer">
        <small>Tip: Create a goal with a monthly budget, then add transactions to see alerts.</small>
      </footer>
    </div>
  );
}