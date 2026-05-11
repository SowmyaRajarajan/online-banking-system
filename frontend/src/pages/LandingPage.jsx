import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4">
      <div className="text-center max-w-3xl">
        <h1 className="text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
          Welcome to <span className="text-blue-600">Online Banking Management System</span>
        </h1>
        <p className="text-xl text-slate-600 mb-10">
          Experience secure, fast, and modern banking. Manage your accounts, transfer money, pay bills, and apply for loans with ease.
        </p>
        <div className="flex justify-center space-x-4">
          <Link to="/login" className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors">
            Login
          </Link>
          <Link to="/register" className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 transition-colors">
            Open an Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
