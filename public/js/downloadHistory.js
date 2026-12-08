document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const tbody = document.getElementById('history-tbody');
    const countBadge = document.getElementById('total-files-count');

    try {
        const res = await axios.get('http://localhost:3000/premium/download-history', {
            headers: { Authorization: token }
        });

        const history = res.data.history || [];
        countBadge.textContent = `${history.length} ${history.length === 1 ? 'File' : 'Files'}`;
        tbody.innerHTML = '';

        if (history.length === 0) {
            tbody.innerHTML =
                '<tr><td colspan="4" style="text-align:center; color:#78909c;">No past downloads found.</td></tr>';
            return;
        }

        history.forEach((item, index) => {
            const formattedDate = new Date(item.createdAt).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            const fileName = item.fileName || `Expense_Report_${index + 1}.csv`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
        <td>${index + 1}</td>
        <td><strong>${fileName}</strong></td>
        <td>${formattedDate}</td>
        <td class="right">
          <a href="${item.fileURL}" download="${fileName}" style="color: #00796b; font-weight: 600; text-decoration: none;">
            ⬇ Download
          </a>
        </td>
      `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error('Error loading download history:', err);
        if (err.response && err.response.status === 401) {
            tbody.innerHTML =
                '<tr><td colspan="4" style="text-align:center; color:#c62828;">Unauthorized: This feature is for Premium Users only.</td></tr>';
        } else {
            tbody.innerHTML =
                '<tr><td colspan="4" style="text-align:center; color:#c62828;">Failed to load download history.</td></tr>';
        }
    }
});
