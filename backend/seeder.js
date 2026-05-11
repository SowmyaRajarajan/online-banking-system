const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Account = require('./models/Account');
const Transaction = require('./models/Transaction');
const Beneficiary = require('./models/Beneficiary');
const Loan = require('./models/Loan');
const FixedDeposit = require('./models/FixedDeposit');
const BillPayment = require('./models/BillPayment');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online-banking')
  .then(() => console.log('MongoDB Connected for Seeder'))
  .catch((err) => console.log('DB Connection Error: ', err));

const importData = async () => {
  try {
    // Clear all collections
    await User.deleteMany();
    await Account.deleteMany();
    await Transaction.deleteMany();
    await Beneficiary.deleteMany();
    await Loan.deleteMany();
    await FixedDeposit.deleteMany();
    await BillPayment.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('123456', salt);
    const pin = await bcrypt.hash('1234', salt);

    // --- USERS ---
    const users = [
      {
        name: 'Admin User',
        email: 'admin@gringotts.com',
        phone: '1234567890',
        address: '1 Diagon Alley, London',
        dob: new Date('1980-01-01'),
        password,
        pin,
        role: 'admin',
        status: 'active'
      },
      {
        name: 'Harry Potter',
        email: 'harry@hogwarts.edu',
        phone: '0987654321',
        address: '4 Privet Drive, Little Whinging',
        dob: new Date('1980-07-31'),
        password,
        pin,
        role: 'user',
        status: 'active'
      },
      {
        name: 'Hermione Granger',
        email: 'hermione@hogwarts.edu',
        phone: '1122334455',
        address: 'Hampstead Garden Suburb, London',
        dob: new Date('1979-09-19'),
        password,
        pin,
        role: 'user',
        status: 'active'
      }
    ];

    const createdUsers = await User.insertMany(users);
    const harry = createdUsers[1];
    const hermione = createdUsers[2];

    // --- ACCOUNTS ---
    const harryAccount = await Account.create({
      user: harry._id,
      accountNumber: '2024001001',
      type: 'savings',
      balance: 12500.75
    });

    const hermioneAccount = await Account.create({
      user: hermione._id,
      accountNumber: '2024001002',
      type: 'savings',
      balance: 8200.50
    });

    // --- TRANSACTIONS (for Harry's account — recent activity) ---
    const now = new Date();
    let runningBalance = 12500.75;

    const txData = [
      { days: 30, type: 'credit', category: 'deposit', amount: 5000, desc: 'Salary Deposit - May 2026' },
      { days: 28, type: 'debit', category: 'bill_payment', amount: 125.50, desc: 'Electricity Bill Payment' },
      { days: 25, type: 'debit', category: 'transfer', amount: 500, desc: 'Transfer to Hermione Granger' },
      { days: 22, type: 'credit', category: 'deposit', amount: 1200, desc: 'Freelance Payment Received' },
      { days: 18, type: 'debit', category: 'bill_payment', amount: 49.99, desc: 'Internet Bill - Fiber Broadband' },
      { days: 15, type: 'debit', category: 'withdrawal', amount: 200, desc: 'ATM Withdrawal' },
      { days: 12, type: 'credit', category: 'transfer', amount: 300, desc: 'Transfer from Hermione Granger' },
      { days: 10, type: 'debit', category: 'bill_payment', amount: 35.00, desc: 'Mobile Recharge - Vodafone' },
      { days: 7, type: 'credit', category: 'deposit', amount: 5000, desc: 'Salary Deposit - April 2026' },
      { days: 5, type: 'debit', category: 'fd_creation', amount: 2000, desc: 'Fixed Deposit Created - 12 Months' },
      { days: 3, type: 'debit', category: 'transfer', amount: 750, desc: 'Transfer to Ron Weasley' },
      { days: 1, type: 'credit', category: 'deposit', amount: 150, desc: 'Cashback Reward' },
    ];

    // Build transactions in chronological order (oldest first)
    // We'll work backwards from the current balance
    const transactions = [];
    // Calculate the starting balance by reversing all transactions
    let startBalance = runningBalance;
    for (const tx of txData) {
      if (tx.type === 'credit') startBalance -= tx.amount;
      else startBalance += tx.amount;
    }

    let bal = startBalance;
    for (let i = 0; i < txData.length; i++) {
      const tx = txData[i];
      if (tx.type === 'credit') bal += tx.amount;
      else bal -= tx.amount;

      const createdAt = new Date(now);
      createdAt.setDate(createdAt.getDate() - tx.days);

      transactions.push({
        referenceId: `TRX-SEED-${1000 + i}`,
        account: harryAccount._id,
        type: tx.type,
        category: tx.category,
        amount: tx.amount,
        description: tx.desc,
        closingBalance: parseFloat(bal.toFixed(2)),
        relatedAccount: tx.category === 'transfer' ? hermioneAccount.accountNumber : undefined,
        createdAt,
        updatedAt: createdAt
      });
    }

    await Transaction.insertMany(transactions);

    // --- BENEFICIARIES (for Harry) ---
    await Beneficiary.insertMany([
      {
        user: harry._id,
        name: 'Hermione Granger',
        accountNumber: hermioneAccount.accountNumber,
        status: 'active'
      },
      {
        user: harry._id,
        name: 'Ron Weasley',
        accountNumber: '2024002001',
        status: 'active'
      },
      {
        user: harry._id,
        name: 'Ginny Weasley',
        accountNumber: '2024002005',
        status: 'active'
      }
    ]);

    // --- LOANS (for Harry) ---
    await Loan.insertMany([
      {
        user: harry._id,
        account: harryAccount._id,
        amount: 10000,
        tenureMonths: 12,
        emi: 916.67,
        totalAmountToRepay: 11000,
        remainingBalance: 7333.36,
        status: 'approved',
        disbursedDate: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
        createdAt: new Date(now.getTime() - 95 * 24 * 60 * 60 * 1000)
      },
      {
        user: harry._id,
        account: harryAccount._id,
        amount: 5000,
        tenureMonths: 6,
        emi: 875.00,
        totalAmountToRepay: 5250,
        remainingBalance: 5250,
        status: 'pending',
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)
      }
    ]);

    // --- FIXED DEPOSITS (for Harry) ---
    const fdStart1 = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    const fdMaturity1 = new Date(fdStart1);
    fdMaturity1.setMonth(fdMaturity1.getMonth() + 12);

    const fdStart2 = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const fdMaturity2 = new Date(fdStart2);
    fdMaturity2.setMonth(fdMaturity2.getMonth() + 24);

    await FixedDeposit.insertMany([
      {
        user: harry._id,
        account: harryAccount._id,
        amount: 5000,
        durationMonths: 12,
        interestRate: 6.5,
        maturityDate: fdMaturity1,
        maturityAmount: 5325,
        status: 'active',
        createdAt: fdStart1
      },
      {
        user: harry._id,
        account: harryAccount._id,
        amount: 2000,
        durationMonths: 24,
        interestRate: 7.0,
        maturityDate: fdMaturity2,
        maturityAmount: 2280,
        status: 'active',
        createdAt: fdStart2
      }
    ]);

    // --- BILL PAYMENTS (for Harry) ---
    await BillPayment.insertMany([
      {
        user: harry._id,
        account: harryAccount._id,
        category: 'Electricity',
        billerName: 'London Electric Board',
        amount: 125.50,
        paymentDate: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000),
        referenceId: 'BILL-SEED-1001',
        status: 'success'
      },
      {
        user: harry._id,
        account: harryAccount._id,
        category: 'Internet',
        billerName: 'BT Fiber Broadband',
        amount: 49.99,
        paymentDate: new Date(now.getTime() - 18 * 24 * 60 * 60 * 1000),
        referenceId: 'BILL-SEED-1002',
        status: 'success'
      },
      {
        user: harry._id,
        account: harryAccount._id,
        category: 'Mobile Recharge',
        billerName: 'Vodafone UK',
        amount: 35.00,
        paymentDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
        referenceId: 'BILL-SEED-1003',
        status: 'success'
      },
      {
        user: harry._id,
        account: harryAccount._id,
        category: 'Water',
        billerName: 'Thames Water Utilities',
        amount: 72.30,
        paymentDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        referenceId: 'BILL-SEED-1004',
        status: 'success'
      },
      {
        user: harry._id,
        account: harryAccount._id,
        category: 'Gas',
        billerName: 'British Gas',
        amount: 88.15,
        paymentDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        referenceId: 'BILL-SEED-1005',
        status: 'success'
      }
    ]);

    console.log('✅ Data Imported Successfully!');
    console.log('---');
    console.log('Users:        3 (1 admin, 2 users)');
    console.log('Accounts:     2');
    console.log('Transactions: ' + transactions.length);
    console.log('Beneficiaries: 3');
    console.log('Loans:        2 (1 approved, 1 pending)');
    console.log('Fixed Deps:   2');
    console.log('Bill Payments: 5');
    console.log('---');
    console.log('Login as Harry: harry@hogwarts.edu / 123456 (PIN: 1234)');
    console.log('Login as Admin: admin@gringotts.com / 123456');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
