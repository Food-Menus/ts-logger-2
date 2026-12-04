export function calculateAdjustments(records) {
  let additions = 0;
  let deductions = 0;

  records.forEach(record => {
    const amount = Number(record.Amount || 0);

    if (record.Type === "Addition") additions += amount;
    if (record.Type === "Deduction") deductions += amount;
  });

  return {
    additions,
    deductions,
    total: additions - deductions
  };
}