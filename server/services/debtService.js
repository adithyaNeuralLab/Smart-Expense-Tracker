export function calculatePayoffProjection(debt) {
  const balance = Number(debt.remainingBalance || 0);
  const annualRate = Number(debt.interestRate || 0);
  const monthlyRate = annualRate / 12 / 100;
  const payment = Math.max(Number(debt.emiAmount || 0), Number(debt.minimumPayment || 0));

  if (balance <= 0) {
    return { monthsToPayoff: 0, totalInterest: 0, payoffDate: new Date().toISOString().slice(0, 10) };
  }
  if (payment <= 0 || (monthlyRate > 0 && payment <= balance * monthlyRate)) {
    return { monthsToPayoff: null, totalInterest: null, payoffDate: null, warning: 'Monthly payment does not cover interest' };
  }

  let rem = balance;
  let months = 0;
  let totalInterest = 0;

  while (rem > 0.01 && months < 600) {
    const interest = rem * monthlyRate;
    totalInterest += interest;
    rem = rem + interest - payment;
    months += 1;
  }

  const payoffDate = new Date();
  payoffDate.setMonth(payoffDate.getMonth() + months);

  return {
    monthsToPayoff: months,
    totalInterest: Math.round(totalInterest),
    payoffDate: payoffDate.toISOString().slice(0, 10),
  };
}
