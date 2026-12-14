
document.addEventListener('DOMContentLoaded', () => {
    displayExpenses(1);
});

function showPremiumBadge() {
    const container = document.getElementById('premium-container');
    if (container) {
        container.innerHTML = `
  <span class="premium-badge">★ Premium User</span>
  <button id="lead-button" class="premium-btn" onclick="showleaderboard()">Show LeaderBoard</button>
  <button onclick="window.location.href='/report'" class="premium-btn"> View Reports</button>
`;
    }

    document.getElementById('leaderBoard').style.display = 'block';
}

function showleaderboard() {
    const token = localStorage.getItem('token');
    axios.get('http://localhost:3000/premium/showLeaderBoard', {
        headers: {
            'Authorization': token
        }
    }).then((response) => {
        const ul = document.querySelector('#leaders-list');

        ul.innerHTML = '';

        const rankList = response.data;

        rankList.forEach((item) => {

            const li = document.createElement('li');

            li.textContent = `Name: ${item.name} , Total Expense: ${item.total_cost}`;

            ul.append(li);
        });
    })
        .catch((err) => {
            console.log(err);
        })
}

function updateTotalExpense() {
    const listItems = document.querySelectorAll('ul li');
    let total = 0;

    listItems.forEach((li) => {
        total += Number(li.dataset.amount || 0);
    });

    const formattedTotal = total.toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    });

    const totalEl = document.getElementById('section-total');
    if (totalEl) {
        totalEl.textContent = formattedTotal;
    }
}


function handleSubmitForm(e) {
    e.preventDefault();
    const amount = document.getElementById('amt').value;
    const description = document.getElementById('desc').value;
    const category = document.getElementById('category').value;

    const expense = {
        amount,
        description,
        category,
        note: e.target.note.value
    };

    if (sessionStorage.getItem('editingExpenseId')) {
        updateExpense(sessionStorage.getItem('editingExpenseId'), expense);
        document.getElementById('submit-btn').textContent = 'Add Expense';
    } else {

        const token = localStorage.getItem('token');

        axios.post('http://localhost:3000/expenses', expense, { headers: { 'Authorization': token } }).then((res) => {
            localStorage.setItem('currentPage', 1);
            displayExpenses(1);
        })
            .catch((err) => {
                console.log(err);
            });
    }
    e.target.reset();
}


function displayExpenses(page) {
    const token = localStorage.getItem('token');
    const limit = localStorage.getItem('rowsPerPage');
    const targetPage = page || Number(localStorage.getItem('currentPage')) || 1;
    localStorage.setItem('currentPage', targetPage);

    axios.get(`http://localhost:3000/expenses?page=${page}&limit=${limit}`, {
        headers: {
            'Authorization': token
        }
    })
    .then((res) => {

        const { users, isPremium, currentPage, lastPage, hasNextPage, nextPage, hasPreviousPage, previousPage } = res.data;

        if (isPremium) {
            showPremiumBadge();
        }

        const ul = document.querySelector('#expense-list');
        ul.innerHTML = '';

        users.forEach(element => {
            const li = document.createElement('li');
            li.id = element.id;
            li.dataset.amount = element.amount;

            const formattedAmount = Number(element.amount).toLocaleString('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 2
            });

            const formattedDate = element.createdAt
                ? new Date(element.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                })
                : new Date().toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                });

            li.innerHTML = `
  <div class="expense-info">
    <span class="expense-date">${formattedDate}</span>
    <span class="expense-amount">${formattedAmount}</span>
    <span class="expense-desc">${element.desc}${element.note ? ` (${element.note})` : ''}</span>
    <span class="category-badge">${element.category}</span>
  </div>
  <div class="btn-group">
    <button class="edit-btn">Edit</button>
    <button class="delete-btn">Delete</button>
  </div>
`;


            const del = li.querySelector('.delete-btn');

            del.addEventListener("click", () => {
                deleteExpense(li, element);
            });

            const edit = li.querySelector('.edit-btn');

            edit.addEventListener("click", () => {
                editExpense(element);
            });

            ul.append(li);
            updateTotalExpense();

            const pagination = document.getElementById('pagination');
            pagination.innerHTML = '';

            if (hasPreviousPage) {
                const prevBtn = document.createElement('button');
                prevBtn.textContent = 'Prev';
                prevBtn.onclick = () => displayExpenses(previousPage);
                pagination.appendChild(prevBtn);
            }

            const currBtn = document.createElement('button');
            currBtn.textContent = currentPage;
            currBtn.style.fontWeight = 'bold';
            pagination.appendChild(currBtn);

            if (hasNextPage) {
                const nextBtn = document.createElement('button');
                nextBtn.textContent = 'Next';
                nextBtn.onclick = () => displayExpenses(nextPage);
                pagination.appendChild(nextBtn);
            }

            const pageInfo = document.getElementById('page-info');
            if (pageInfo) {
                pageInfo.textContent = `Page ${currentPage} of ${lastPage}`;
            }

        });
    })
        .catch((err) => {
            if (err.response && err.response.status === 401) {
                localStorage.removeItem('token');
                window.location.href = '/error.html';
                return;
            }
            console.error(err);
        });
}

function deleteExpense(li, expense) {

    const token = localStorage.getItem('token');
    const delBtn = li.querySelector('.delete-btn');
    if (delBtn) {
        delBtn.disabled = true;
        delBtn.textContent = 'Deleting...';
    }

    axios.delete(`http://localhost:3000/expenses/${expense.id}?amount=${expense.amount}`, {
        headers: {
            'Authorization': token
        }
    }).then((res) => {
        if (res.status === 200 || res.status === 204) {
            li.remove();
            const listCount = document.querySelectorAll('#expense-list li').length;
            const targetPage = Number(localStorage.getItem('currentPage'));

            if (listCount === 0 && targetPage > 1) {
                localStorage.setItem("currentPage", targetPage - 1);
            }
            displayExpenses();
        }
    })
        .catch((err) => {
            if (delBtn) {
                delBtn.disabled = false;
                delBtn.textContent = 'Delete';
            }
            console.log(err);
        });
}

function editExpense(expense) {
    document.getElementById('amt').value = expense.amount;
    document.getElementById('desc').value = expense.desc;
    document.getElementById('category').value = expense.category;

    sessionStorage.setItem('editingExpenseId', expense.id);

    document.getElementById('submit-btn').textContent = 'Update Expense';
}


function updateExpense(id, updatedExpenseObj) {
    const token = localStorage.getItem('token');

    axios.put(`http://localhost:3000/expenses/${id}`, updatedExpenseObj, {
        headers: {
            'Authorization': token
        }
    }).then((res) => {
        if (res.status === 200 || res.status === 204) {
            const li = document.getElementById(id);

            const formattedAmount = Number(updatedExpenseObj.amount).toLocaleString('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 2
            });
            li.dataset.amount = updatedExpenseObj.amount;
            li.querySelector('.expense-amount').textContent = formattedAmount;
            li.querySelector('.expense-desc').textContent = updatedExpenseObj.description;
            li.querySelector('.category-badge').textContent = updatedExpenseObj.category;
            sessionStorage.removeItem('editingExpenseId');
            updateTotalExpense();
        }
    })
        .catch((err) => {
            console.log(err);
        });
}



document.addEventListener('DOMContentLoaded', () => {
    const premiumBtn = document.getElementById('rzp-button1');

    if (premiumBtn) {
        premiumBtn.addEventListener('click', async () => {
            const token = localStorage.getItem('token');
            const cashfree = Cashfree({ mode: 'sandbox' });

            try {
                const response = await axios.get('http://localhost:3000/purchase/premiummembership', {
                    headers: { Authorization: token }
                });

                const { paymentSessionId, orderId } = response.data;

                await cashfree.checkout({
                    paymentSessionId: paymentSessionId,
                    redirectTarget: '_modal'
                });

                try {
                    const verifyRes = await axios.post(
                        'http://localhost:3000/purchase/updatetransactionstatus',
                        { orderId },
                        { headers: { Authorization: token } }
                    );

                    if (verifyRes.data.success) {
                        alert('Transaction Successful! You are now a Premium User.');
                        showPremiumBadge();

                    }
                } catch (verifyErr) {
                    alert('TRANSACTION FAILED');
                }
            } catch (err) {
                console.error(err);
                alert('Could not initiate payment.');
            }
        });
    }
});

const descInput = document.getElementById('desc');
const categorySelect = document.getElementById('category');

descInput.addEventListener('blur', async () => {
    const text = descInput.value.trim();
    if (text.length < 3) return;

    const loadingOption = document.createElement('option');
    loadingOption.value = 'detecting';
    loadingOption.textContent = '✨ Auto-detecting...';
    loadingOption.disabled = true;
    categorySelect.appendChild(loadingOption);
    categorySelect.value = 'detecting';

    const token = localStorage.getItem('token');
    try {
        const res = await axios.post(
            'http://localhost:3000/expenses/suggest-category',
            { description: text },
            { headers: { Authorization: token } }
        );

        loadingOption.remove();
        if (res.data.category) {
            categorySelect.value = res.data.category;
        }
    } catch (err) {
        console.error('AI auto-categorize error:', err);
        loadingOption.remove();
        categorySelect.selectedIndex = 0;
    }
});


const rowsSelect = document.getElementById('rows-per-page');
const savedLimit = localStorage.getItem('rowsPerPage') || '5';

if (rowsSelect) {
    rowsSelect.value = savedLimit;
    rowsSelect.addEventListener('change', () => {
        localStorage.setItem('rowsPerPage', rowsSelect.value);
        localStorage.setItem('currentPage', 1);
        displayExpenses(1);
    });
}