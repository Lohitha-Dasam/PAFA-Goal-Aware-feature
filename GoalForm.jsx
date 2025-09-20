// src/components/GoalForm.jsx
import React, { useEffect, useState } from 'react';

export default function GoalForm({ onSave, onClear, initial }) {
  const [form, setForm] = useState({
    name: '',
    category: 'Dining',
    targetAmount: '',
    currentSaved: '',
    monthlyBudget: '',
    dueDate: '',
    priority: 'medium',
  });

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || '',
        category: initial.category || 'Dining',
        targetAmount: initial.targetAmount || '',
        currentSaved: initial.currentSaved || '',
        monthlyBudget: initial.monthlyBudget || '',
        dueDate: initial.dueDate || '',
        priority: initial.priority || 'medium',
      });
    }
  }, [initial]);

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return alert('Please enter a goal name');
    onSave({
      ...form,
      targetAmount: Number(form.targetAmount || 0),
      currentSaved: Number(form.currentSaved || 0),
      monthlyBudget: Number(form.monthlyBudget || 0),
    });
  };

  return (
    <form className="ga-form" onSubmit={submit}>
      <label>
        <span>Goal name</span>
        <input name="name" placeholder="e.g., Goa Trip" value={form.name} onChange={set} required />
      </label>
      <div className="ga-form-row">
        <label>
          <span>Target amount (₹)</span>
          <input name="targetAmount" type="number" inputMode="numeric" placeholder="50000" value={form.targetAmount} onChange={set} />
        </label>
        <label>
          <span>Current saved (₹)</span>
          <input name="currentSaved" type="number" inputMode="numeric" placeholder="47000" value={form.currentSaved} onChange={set} />
        </label>
      </div>
      <div className="ga-form-row">
        <label>
          <span>Category</span>
          <select name="category" value={form.category} onChange={set}>
            <option>Dining</option>
            <option>Groceries</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Bills</option>
            <option>Investments</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          <span>Monthly budget (₹)</span>
          <input name="monthlyBudget" type="number" inputMode="numeric" placeholder="10000" value={form.monthlyBudget} onChange={set} />
        </label>
      </div>
      <div className="ga-form-row">
        <label>
          <span>Due date</span>
          <input name="dueDate" type="date" value={form.dueDate} onChange={set} />
        </label>
        <label>
          <span>Priority</span>
          <select name="priority" value={form.priority} onChange={set}>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </label>
      </div>
      <div className="ga-actions">
        <button type="submit" className="ga-btn ga-btn-primary">Save / Update Goal</button>
        <button type="button" className="ga-btn" onClick={onClear}>Clear goals</button>
      </div>
    </form>
  );
}