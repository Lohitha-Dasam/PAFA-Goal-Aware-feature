// src/utils/alerts.js
export function monthKey(d = new Date()) {
    const dt = new Date(d);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
  }
  
  export function calcMonthlySpendByCategory(txns, month = monthKey()) {
    const result = {};
    for (const t of txns) {
      const mk = monthKey(t.date);
      if (mk !== month) continue;
      result[t.category] = (result[t.category] || 0) + Number(t.amount);
    }
    return result;
  }
  
  export function categorize(merchant, note) {
    const text = `${merchant || ''} ${note || ''}`.toLowerCase();
    if (/zomato|swiggy|restaurant|food|cafe|dining|pizza/.test(text)) return 'Dining';
    if (/grocery|grocer|dmart|bigbasket|more/.test(text)) return 'Groceries';
    if (/oyo|hotel|trip|flight|uber|ola|travel/.test(text)) return 'Travel';
    if (/amazon|flipkart|myntra|ajio/.test(text)) return 'Shopping';
    if (/rent|electricity|wifi|broadband|gas|water|bill/.test(text)) return 'Bills';
    if (/lic|sip|mutual|stock|broker|zerodha|upstox/.test(text)) return 'Investments';
    return 'Other';
  }
  
  export function computeAlerts({ txns, goals, now = new Date() }) {
    const alerts = [];
    const mk = monthKey(now);
    const monthlySpendByCat = calcMonthlySpendByCategory(txns, mk);
  
    const goalsByCategory = {};
    for (const g of goals) {
      if (!goalsByCategory[g.category]) goalsByCategory[g.category] = [];
      goalsByCategory[g.category].push(g);
    }
  
    // Budget nearing / over
    for (const [cat, spend] of Object.entries(monthlySpendByCat)) {
      const catGoals = goalsByCategory[cat] || [];
      for (const g of catGoals) {
        const budget = Number(g.monthlyBudget || 0);
        if (!budget) continue;
        const pct = (spend / budget) * 100;
        if (pct >= 80 && pct < 100) {
          alerts.push({
            type: 'budget_warning',
            severity: 'warn',
            message: `You’ve used ${pct.toFixed(0)}% of your ${cat} budget "${g.name}" this month.`,
            meta: { category: cat, spend, budget: g.monthlyBudget, goalId: g.id },
          });
        } else if (pct >= 100) {
          alerts.push({
            type: 'budget_over',
            severity: 'error',
            message: `You’ve exceeded your ${cat} budget "${g.name}" by ₹${(spend - budget).toFixed(0)}.`,
            meta: { category: cat, spend, budget: g.monthlyBudget, goalId: g.id },
          });
        }
      }
    }
  
    // Context nudge: late-night dining
    const lastTxn = txns[txns.length - 1];
    if (lastTxn) {
      const hour = new Date(now).getHours();
      const nightlife = hour >= 21 || hour < 5;
      if (nightlife && Number(lastTxn.amount) >= 500 && lastTxn.category === 'Dining') {
        alerts.push({
          type: 'context_nudge',
          severity: 'info',
          message: `Late-hour spend detected (₹${lastTxn.amount} on Dining). Consider a weekly cap or cheaper alternatives.`,
          meta: { txnId: lastTxn.id },
        });
      }
    }
  
    // Goal deadline proximity
    for (const g of goals) {
      if (!g.dueDate) continue;
      const daysLeft = Math.ceil((new Date(g.dueDate) - now) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 30) {
        alerts.push({
          type: 'goal_deadline',
          severity: 'info',
          message: `Goal "${g.name}" is ${daysLeft} days away. Stay on track and watch your ${g.category} spends.`,
          meta: { goalId: g.id, daysLeft },
        });
      }
    }
  
    // Wants overspend diversion suggestion
    const wants = ['Shopping', 'Travel'];
    for (const cat of wants) {
      const spend = monthlySpendByCat[cat] || 0;
      if (spend >= 5000) {
        alerts.push({
          type: 'divert_savings',
          severity: 'suggestion',
          message: `You’ve spent ₹${spend.toFixed(0)} on ${cat} this month. Divert ₹500–₹1000 to your highest-priority goal?`,
          meta: { category: cat, spend },
        });
      }
    }
  
    return alerts;
  }