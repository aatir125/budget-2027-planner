/* Budget 2027 Planner — shared pure functions.
   UMD export so the same file works in the browser and under Node for tests.
   All money is in US dollars. No advice here — arithmetic only. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  root.BudgetTools = api;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function round2(n) { return Math.round(n * 100) / 100; }
  function money(n) { return '$' + round2(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  /* 1. 50/30/20 rule: needs 50%, wants 30%, savings/debt payoff 20% of take-home pay. */
  function split503020(takeHomePay) {
    var pay = Number(takeHomePay) || 0;
    return { needs: round2(pay * 0.50), wants: round2(pay * 0.30), savings: round2(pay * 0.20) };
  }

  /* 2. Monthly budget: income minus itemised expenses. */
  function monthlyBudget(income, expenses) {
    var inc = Number(income) || 0;
    var list = (expenses || []).map(function (e) { return { name: String(e.name || ''), amount: round2(Number(e.amount) || 0) }; });
    var total = round2(list.reduce(function (s, e) { return s + e.amount; }, 0));
    var remaining = round2(inc - total);
    var savingsRate = inc > 0 ? round2(remaining / inc * 100) : 0;
    return { income: round2(inc), expenses: list, totalExpenses: total, remaining: remaining, savingsRate: savingsRate };
  }

  /* 3. Emergency fund: starter $1,000, then 3 and 6 months of essential expenses. */
  function emergencyFund(monthlyEssentials) {
    var ess = Number(monthlyEssentials) || 0;
    return { starter: 1000, threeMonth: round2(ess * 3), sixMonth: round2(ess * 6) };
  }
  function monthsToReachGoal(goal, monthlySaving) {
    var g = Number(goal) || 0, s = Number(monthlySaving) || 0;
    if (g <= 0) return 0;
    if (s <= 0) return Infinity;
    return Math.ceil(g / s);
  }

  /* 4. 52-week savings challenge. Classic: week n saves $n, total $1,378. */
  function fiftyTwoWeekClassic() {
    var weeks = [];
    for (var w = 1; w <= 52; w++) { weeks.push(w); }
    return { weeks: weeks, total: weeks.reduce(function (s, a) { return s + a; }, 0) };
  }
  function fiftyTwoWeekCustom(weeklyAmount) {
    var amt = round2(Number(weeklyAmount) || 0);
    var weeks = [];
    for (var i = 0; i < 52; i++) { weeks.push(amt); }
    return { weeks: weeks, total: round2(amt * 52) };
  }
  function challengeProgress(checkedWeeks) {
    var done = (checkedWeeks || []).filter(Boolean).length;
    return { weeksDone: done, weeksLeft: 52 - done };
  }

  /* 5. Debt snowball: pay smallest balance first. Monthly simulation. */
  function snowballPayoff(debts, extraMonthly, startDate) {
    var list = (debts || []).map(function (d) {
      return { name: String(d.name || 'Debt'), balance: Number(d.balance) || 0, apr: Number(d.apr) || 0, min: Number(d.min) || 0 };
    }).filter(function (d) { return d.balance > 0; });
    list.sort(function (a, b) { return a.balance - b.balance; });
    var order = list.map(function (d) { return d.name; });
    var extra = Number(extraMonthly) || 0;
    var balances = list.map(function (d) { return d.balance; });
    var totalInterest = 0, months = 0, totalPaid = 0;
    var guard = 0;
    while (balances.some(function (b) { return b > 0.005; }) && guard < 1200) {
      guard++; months++;
      // Extra payment plus the minimums of debts already paid off.
      var monthlyPool = extra;
      for (var p = 0; p < balances.length; p++) {
        if (balances[p] <= 0.005) { monthlyPool = round2(monthlyPool + list[p].min); }
      }
      // Interest accrues on each open balance.
      for (var i = 0; i < balances.length; i++) {
        if (balances[i] > 0) {
          var interest = balances[i] * (list[i].apr / 100 / 12);
          balances[i] = round2(balances[i] + interest);
          totalInterest = round2(totalInterest + interest);
        }
      }
      // Pay minimums on open debts.
      for (var j = 0; j < balances.length; j++) {
        if (balances[j] > 0) {
          var pay = Math.min(list[j].min, balances[j]);
          balances[j] = round2(balances[j] - pay);
          totalPaid = round2(totalPaid + pay);
        }
      }
      // Apply the pool (extra + freed minimums) to the smallest open balance.
      while (monthlyPool > 0.005 && balances.some(function (b) { return b > 0.005; })) {
        var idx = -1;
        for (var k = 0; k < balances.length; k++) { if (balances[k] > 0.005) { idx = k; break; } }
        if (idx === -1) break;
        var extraPay = Math.min(monthlyPool, balances[idx]);
        balances[idx] = round2(balances[idx] - extraPay);
        totalPaid = round2(totalPaid + extraPay);
        monthlyPool = round2(monthlyPool - extraPay);
      }
    }
    var start = startDate ? new Date(startDate) : new Date();
    var debtFree = new Date(start.getFullYear(), start.getMonth() + months, start.getDate());
    var totalDebt = round2(list.reduce(function (s, d) { return s + d.balance; }, 0));
    return {
      order: order,
      months: months,
      totalDebt: totalDebt,
      totalInterest: round2(totalInterest),
      totalPaid: round2(totalPaid),
      debtFreeDate: debtFree.toISOString().slice(0, 10)
    };
  }

  /* 6. Savings goal: monthly amount to reach a goal by a date. */
  function monthsUntil(targetDate, fromDate) {
    var from = fromDate ? new Date(fromDate) : new Date();
    var to = new Date(targetDate);
    var months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    if (to.getDate() < from.getDate()) { months -= 1; }
    return Math.max(1, months);
  }
  function savingsGoalMonthly(goalAmount, currentSavings, months) {
    var goal = Number(goalAmount) || 0, cur = Number(currentSavings) || 0;
    var m = Math.max(1, Math.round(Number(months) || 1));
    return round2(Math.max(0, goal - cur) / m);
  }
  /* With compound interest: monthly deposit so the future value reaches the goal. */
  function savingsGoalMonthlyWithInterest(goalAmount, currentSavings, months, annualRatePct) {
    var goal = Number(goalAmount) || 0, cur = Number(currentSavings) || 0;
    var m = Math.max(1, Math.round(Number(months) || 1));
    var r = (Number(annualRatePct) || 0) / 100 / 12;
    if (r === 0) { return savingsGoalMonthly(goal, cur, m); }
    var grown = cur * Math.pow(1 + r, m);
    var pmt = (goal - grown) * r / (Math.pow(1 + r, m) - 1);
    return round2(Math.max(0, pmt));
  }

  /* 7. Christmas / holiday gift budget: split a total budget by per-person weights. */
  function giftBudget(totalBudget, people) {
    var total = Number(totalBudget) || 0;
    var list = (people || []).map(function (p) {
      return { name: String(p.name || ''), weight: Number(p.weight) || 0, spent: round2(Number(p.spent) || 0) };
    });
    var weightSum = list.reduce(function (s, p) { return s + p.weight; }, 0);
    list.forEach(function (p) {
      p.allocation = weightSum > 0 ? round2(total * p.weight / weightSum) : 0;
      p.remaining = round2(p.allocation - p.spent);
    });
    var totalSpent = round2(list.reduce(function (s, p) { return s + p.spent; }, 0));
    var totalAllocated = round2(list.reduce(function (s, p) { return s + p.allocation; }, 0));
    return { total: round2(total), people: list, totalAllocated: totalAllocated, totalSpent: totalSpent, remaining: round2(total - totalSpent) };
  }

  return {
    round2: round2, money: money,
    split503020: split503020,
    monthlyBudget: monthlyBudget,
    emergencyFund: emergencyFund, monthsToReachGoal: monthsToReachGoal,
    fiftyTwoWeekClassic: fiftyTwoWeekClassic, fiftyTwoWeekCustom: fiftyTwoWeekCustom, challengeProgress: challengeProgress,
    snowballPayoff: snowballPayoff,
    monthsUntil: monthsUntil, savingsGoalMonthly: savingsGoalMonthly, savingsGoalMonthlyWithInterest: savingsGoalMonthlyWithInterest,
    giftBudget: giftBudget
  };
}));
