

document.addEventListener('DOMContentLoaded', () => {
    displayExpenses();
});


function handleSubmitForm(e) {
    e.preventDefault();
    const amount = document.getElementById('amt').value;
    const description = document.getElementById('desc').value;
    const category = document.getElementById('category').value;

    const expense = {
        amount,
        description,
        category
    };

    if (sessionStorage.getItem('editingExpenseId')) {
        updateExpense(sessionStorage.getItem('editingExpenseId'), expense);
        document.getElementById('submit-btn').textContent = 'Add Expense';
    } else {

        const token = localStorage.getItem('token');

        axios.post('http://localhost:3000/expenses', expense, {headers : {'Authorization' : token}}).then((res) => {
            console.log("Value Returned:" + res.data.newExpense);
            displayExpense(res.data.newExpense);
        })
            .catch((err) => {
                console.log(err);
            });
    }
    e.target.reset();
}


function displayExpense(expense) {
    const ul = document.querySelector('ul');

    const li = document.createElement('li');
    li.id = expense.id;

    const formattedAmount = Number(expense.amount).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    });
    li.innerHTML = `${formattedAmount} - ${expense.desc} - ${expense.category} <button class="delete-btn">Delete Expense</button> <button class="edit-btn">Edit Expense</button>`;

    const del = li.querySelector('.delete-btn');

    del.addEventListener("click", () => {
        deleteExpense(li, element);
    });
    ul.append(li);
}

function displayExpenses() {
    const token = localStorage.getItem('token');

    axios.get('http://localhost:3000/expenses', {
        headers: {
            'Authorization': token
        }
    }).then((res) => {
        const users = res.data.users;

        const ul = document.querySelector('ul');

        users.forEach(element => {
            const li = document.createElement('li');
            li.id = element.id;

            const formattedAmount = Number(element.amount).toLocaleString('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 2
            });

            li.innerHTML = `${formattedAmount} - ${element.desc} - ${element.category} <button class="delete-btn">Delete Expense</button> <button class="edit-btn">Edit Expense</button>`;

            const del = li.querySelector('.delete-btn');

            del.addEventListener("click", () => {
                deleteExpense(li, element);
            });

            const edit = li.querySelector('.edit-btn');

            edit.addEventListener("click", () => {
                editExpense(element);
            });

            ul.append(li);
        });
    })
        .catch((err) => {
            console.log(err);
        });
}

function deleteExpense(li, expense) {
    axios.delete(`http://localhost:3000/expenses/${expense.id}`).then((res) => {
        if (res.status === 200 || res.status === 204) {
            console.log('User deleted:', res.data);
            li.remove();
        }
    })
        .catch((err) => {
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
    axios.put(`http://localhost:3000/expenses/${id}`, updatedExpenseObj).then((res) => {
        if (res.status === 200 || res.status === 204) {
            const li = document.getElementById(id);


            const formattedAmount = Number(updatedExpenseObj.amount).toLocaleString('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 2
            });
            li.firstChild.textContent = `${formattedAmount} ${updatedExpenseObj.description} ${updatedExpenseObj.category}`;
            sessionStorage.removeItem('editingExpenseId');
        }
    })
        .catch((err) => {
            console.log(err);
        });
}
