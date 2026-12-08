let expenseRecords = [];

document.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  const periodSelect = document.getElementById('report-period');
  const dateInput = document.getElementById('report-date');
  const downloadBtn = document.getElementById('download-btn');
  const pastDownloadBtn = document.getElementById('past-btn');

  // Default to today's date
  const today = new Date().toISOString().split('T')[0];
  dateInput.value = today;

  try {
    const res = await axios.get('http://localhost:3000/expenses', {
      headers: { Authorization: token }
    });

    const isPremium = res.data.isPremium;
    const expenses = res.data.users || [];

    // Unlock download button only for Premium Users
    if (isPremium) {
      downloadBtn.disabled = false;
      pastDownloadBtn.disabled = false;
      document.getElementById('premium-badge-slot').innerHTML =
        '<span class="badge">★ Premium User</span>';
    } else {
      pastDownloadBtn.disabled = true;
      downloadBtn.disabled = true;
      downloadBtn.textContent = '🔒 Download Expenses (Premium Only)';
    }

    expenseRecords = expenses.map((e) => ({
      date: (e.createdAt || today).split('T')[0],
      desc: e.desc,
      category: e.category,
      amount: Number(e.amount)
    }));

    renderReport();
  } catch (err) {
    console.error('Error loading report:', err);
  }

  periodSelect.addEventListener('change', renderReport);
  dateInput.addEventListener('change', renderReport);
  downloadBtn.addEventListener('click', downloadReportFile);
});

function renderReport() {
  const period = document.getElementById('report-period').value;
  const selectedStr = document.getElementById('report-date').value;
  const selectedDate = new Date(selectedStr);
  const tbody = document.getElementById('report-body');

  const filtered = expenseRecords.filter((item) => {
    const itemDate = new Date(item.date);

    if (period === 'daily') {
      return item.date === selectedStr;
    }

    if (period === 'weekly') {
      const start = new Date(selectedDate);
      start.setDate(selectedDate.getDate() - selectedDate.getDay());
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);

      return itemDate >= start && itemDate <= end;
    }

    // Monthly
    return (
      itemDate.getMonth() === selectedDate.getMonth() &&
      itemDate.getFullYear() === selectedDate.getFullYear()
    );
  });

  document.getElementById('sheet-title').textContent =
    `${period.charAt(0).toUpperCase() + period.slice(1)} Expense Report (${selectedStr})`;

  tbody.innerHTML = '';
  let totalExpense = 0;

  if (filtered.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="4" style="text-align:center; color:#78909c;">No expenses recorded for this period.</td></tr>';
  } else {
    filtered.forEach((row) => {
      totalExpense += row.amount;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${row.date}</td>
        <td>${row.desc}</td>
        <td><span class="badge">${row.category}</span></td>
        <td class="right expense-text">${formatCurrency(row.amount)}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  document.getElementById('header-total').textContent = `Total: ${formatCurrency(totalExpense)}`;
  document.getElementById('foot-expense').innerHTML = `<strong>${formatCurrency(totalExpense)}</strong>`;
}

function formatCurrency(val) {
  return Number(val).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  });
}

async function downloadReportFile() {
  const token = localStorage.getItem('token');

  try {
    const response = await axios.get('http://localhost:3000/premium/download', {
      headers: { Authorization: token }
    });

    if (response.status === 200) {
      const link = document.createElement('a');
      link.href = response.data.fileURL;
  link.download = `Expense_Report_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.message || 'Failed to download expenses.');
  }
}

