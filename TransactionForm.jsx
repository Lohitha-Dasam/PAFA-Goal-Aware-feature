// src/components/TransactionForm.jsx
import React, { useState } from 'react';
import { categorize } from '../utils/alerts';

export default function TransactionForm({ onAdd, onClear }) {
  const [form, setForm] = useState({
    amount: '',
    category: 'Dining',
    merchant: '',
    note: '',
    date: '',
    paymentMethod: 'card',
  });

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return alert('Enter a valid amount');
    const payload = { ...form };
    if (!payload.category) {
      payload.category = categorize(payload.merchant, payload.note);
    }
    onAdd(payload);
    setForm({ amount: '', category: 'Dining', merchant: '', note: '', date: '', paymentMethod: 'card' });
  };

  return (
    <form className="ga-form" onSubmit={submit}>
      <label>
        <span>Amount (₹)</span>
        <input name="amount" type="number" inputMode="numeric" placeholder="e.g., 500" value={form.amount} onChange={set} required />
      </label>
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
          <span>Payment</span>
          <select name="paymentMethod" value={form.paymentMethod} onChange={set}>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
            <option value="cash">Cash</option>
          </select>
        </label>
      </div>
      <label>
        <span>Notes / Merchant</span>
        <input name="merchant" placeholder="Cafe name, etc." value={form.merchant} onChange={set} />
      </label>
      <label>
        <span>Date & time</span>
        <input name="date" type="datetime-local" value={form.date} onChange={set} />
      </label>
      <div className="ga-actions">
        <button type="submit" className="ga-btn ga-btn-primary">Add Transaction</button>
        <button type="button" className="ga-btn" onClick={onClear}>Clear transactions</button>
      </div>
    </form>
  );
}