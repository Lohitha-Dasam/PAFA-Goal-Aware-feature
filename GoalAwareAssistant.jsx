// src/components/GoalAwareAssistant.jsx
import React, { useEffect, useMemo, useState } from 'react';
import GoalForm from './GoalForm';
import TransactionForm from './TransactionForm';
import AlertsPanel from './AlertsPanel';
import { computeAlerts, categorize } from '../utils/alerts';

const CURRENCY = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  },
};

export default function GoalAwareAssistant() {
  const [goal, setGoal] = useState(() => storage.get('ga_goal', null));
  const [transactions, setTransactions] = useState(() => storage.get('ga_txns', []));
  const [alerts, setAlerts] = useState([]);

  useEffect(() => storage.set('ga_goal', goal), [goal]);
  useEffect(() => storage.set('ga_txns', transactions), [transactions]);

  // Recompute alerts whenever data changes
  useEffect(() => {
    const goalList = goal ? [goal] : [];
    setAlerts(computeAlerts({ txns: transactions, goals: goalList, now: new Date() }));
  }, [goal, transactions]);

  const monthlySpendByCategory = useMemo(() => {
    const m = {};
    const now = new Date();
    const mk = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    transactions.forEach((t) => {
      const d = new Date(t.date);
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      if (key !== mk) return;
      m[t.category] = (m[t.category] || 0) + Number(t.amount);
    });
    return m;
  }, [transactions]);

  const goalProgress = useMemo(() => {
    if (!goal) return null;
    const spend = monthlySpendByCategory[goal.category] || 0;
    const budget = Number(goal.monthlyBudget || 0);
    const pct = budget ? Math.min(100, Math.round((spend / budget) * 100)) : 0;
    return { spend, budget, pct };
  }, [goal, monthlySpendByCategory]);

  const onSaveGoal = (data) => {
    setGoal({
      id: 'g_local',
      name: data.name.trim(),
      category: data.category,
      targetAmount: Number(data.targetAmount || 0),
      currentSaved: Number(data.currentSaved || 0),
      monthlyBudget: Number(data.monthlyBudget || 0),
      dueDate: data.dueDate || null,
      priority: data.priority || 'medium',
    });
  };

  const onClearGoals = () => setGoal(null);

  const onAddTransaction = (data) => {
    const category = data.category || categorize(data.merchant, data.note);
    const tx = {
      id: `t_${Date.now()}`,
      amount: Number(data.amount),
      merchant: data.merchant || '',
      note: data.note || '',
      date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
      category,
      method: data.paymentMethod || 'card',
    };
    setTransactions((prev) => [...prev, tx]);
  };

  const onClearTransactions = () => setTransactions([]);

  return (
    <div className="ga-grid">
      <section className="ga-card">
        <h2 className="ga-card-title">Goals</h2>
        <GoalForm onSave={onSaveGoal} onClear={onClearGoals} initial={goal} />
        {goal ? (
          <div className="ga-goal-card">
            <div className="ga-goal-header">
              <div className="ga-goal-name">{goal.name}</div>
              <span className={`ga-badge ga-badge-${goal.priority || 'medium'}`}>{goal.priority || 'medium'}</span>
            </div>
            <div className="ga-goal-row">
              <span>{CURRENCY(goal.currentSaved)} saved</span>
              {goal.targetAmount ? <span>target {CURRENCY(goal.targetAmount)}</span> : <span>no target set</span>}
            </div>
            <div className="ga-goal-row">
              <span>Category: <strong>{goal.category}</strong></span>
              <span>Monthly budget: <strong>{CURRENCY(goal.monthlyBudget || 0)}</strong></span>
            </div>
            {goal.dueDate && <div className="ga-goal-row">Due: <strong>{goal.dueDate}</strong></div>}

            {goalProgress && goalProgress.budget > 0 && (
              <div className="ga-progress">
                <div className="ga-progress-top">
                  <span>This month spent on {goal.category}</span>
                  <span>{CURRENCY(goalProgress.spend)} / {CURRENCY(goalProgress.budget)} ({goalProgress.pct}%)</span>
                </div>
                <div className="ga-progress-bar">
                  <div className="ga-progress-fill" style={{ width: `${goalProgress.pct}%` }} />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="ga-empty">No goals yet. Create one to start tracking.</div>
        )}
      </section>

      <section className="ga-card">
        <h2 className="ga-card-title">Add Transaction</h2>
        <TransactionForm onAdd={onAddTransaction} onClear={onClearTransactions} />
        <div className="ga-list">
          <div className="ga-list-title">Recent Transactions</div>
          {transactions.length === 0 ? (
            <div className="ga-empty">No transactions yet.</div>
          ) : (
            <ul className="ga-items">
              {transactions.slice(-8).reverse().map((t) => (
                <li key={t.id} className="ga-item">
                  <div>
                    <div className="ga-item-main">{CURRENCY(t.amount)} — {t.category}</div>
                    <div className="ga-item-sub">
                      {t.merchant || t.note ? `${t.merchant || ''} ${t.note || ''}`.trim() : '—'} • {new Date(t.date).toLocaleString()}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="ga-card ga-col-span-2">
        <h2 className="ga-card-title">Personalized Alerts</h2>
        <AlertsPanel alerts={alerts} />
      </section>
    </div>
  );
}