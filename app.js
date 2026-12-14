require('dotenv').config(); 
const express = require('express');
const db = require('./utils/db-connection');
const path = require('path');
const fs = require('fs');
const userRouter = require('./routes/user');
const expenseRouter = require('./routes/expense');
const purchaseRouter = require('./routes/purchase');
const premiumRouter = require('./routes/premium');
const passwordRouter = require('./routes/password');
const morgan = require('morgan');
const cors = require('cors');


require('./models');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const accessLogStream = fs.createWriteStream(path.join(__dirname,'access.log'), {flags : 'a'});

app.use(morgan('combined', {stream: accessLogStream}));

app.use('/user', userRouter);
app.use('/expenses', expenseRouter);
app.use('/purchase', purchaseRouter);
app.use('/premium', premiumRouter);

app.use('/password', passwordRouter);

app.get('/report', (req, res) => {
  res.sendFile(path.join(__dirname, 'view', 'report.html'));
});

app.get('/download-history', (req, res) => {
  res.sendFile(path.join(__dirname, 'view', 'downloadHistory.html'));
});

app.get('/forgot-password', (req, res) => {
  res.sendFile(path.join(__dirname, 'view', 'forgotPassword.html'));
});

app.get('/expense', (req, res) => {
  res.sendFile(path.join(__dirname, 'view', 'expenseForm.html'));
});

app.get('/login', (req,res) => {
    res.sendFile(path.join(__dirname, "view", 'login.html'));
});

app.get('/', (req,res) => {
    res.sendFile(path.join(__dirname, "view", 'signup.html'));
});

db.sync().then(() =>{
    app.listen(process.env.PORT || 3000, () => {
    console.log('Server is running on ', process.env.BASE_URL);
});
})
.catch((err) => {
        console.log(err);
})
