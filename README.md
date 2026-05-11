# Online Banking Management System

A full-stack, intermediate-level web application built with the MERN stack (MongoDB, Express.js, React.js, Node.js). This project simulates a real-world online banking environment with features like money transfers, fixed deposits, loan applications, bill payments, and an administrative portal.

## Features

- **Authentication & Security**: Secure JWT-based login/registration, password and transaction PIN hashing using bcrypt, account lockout after failed attempts, and role-based access control.
- **User Dashboard**: View account balance, recent transactions, and quick links to banking services.
- **Transactions**: Transfer funds between accounts or to saved beneficiaries. Supports simulated deposits and withdrawals.
- **Account Management**: Supports multi-account types (Savings, Current).
- **Wealth & Credit Services**: Open Fixed Deposits with maturity calculations and apply for loans with EMI tracking.
- **Bill Payments**: Pay utility bills (Electricity, Water, Internet) with transaction history tracking.
- **Admin Portal**: Approve or reject new user registrations, freeze/unfreeze accounts, and approve/reject loan applications. View bank-wide liquidity and growth statistics.
- **Reporting**: Export transaction statements as PDF or CSV.

## Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS v4, React Router, Recharts, jsPDF, PapaParse
- **Backend**: Node.js, Express.js, Mongoose, JWT, bcryptjs
- **Database**: MongoDB

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB running locally or a MongoDB Atlas connection string

### 1. Clone the repository
\`\`\`bash
git clone <repository_url>
cd "Online Banking System"
\`\`\`

### 2. Backend Setup
\`\`\`bash
cd backend
npm install
\`\`\`
Create a \`.env\` file in the \`backend\` directory:
\`\`\`env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online-banking
JWT_SECRET=supersecretjwtkey123
\`\`\`

Seed the database with default Admin and test users:
\`\`\`bash
npm run seed
\`\`\`

Start the backend server:
\`\`\`bash
node server.js
\`\`\`

### 3. Frontend Setup
Open a new terminal window:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

## Default Credentials (After running seeder)
**Admin User**
- Email: \`admin@gringotts.com\`
- Password: \`123456\`
- PIN: \`1234\`

**Test User**
- Email: \`harry@hogwarts.edu\`
- Password: \`123456\`
- PIN: \`1234\`
