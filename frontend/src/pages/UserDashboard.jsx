import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/config';
import { CreditCard, ArrowUpRight, ArrowDownRight, Clock, PlusCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const { data } = await api.get('/api/accounts');
      setAccounts(data);
      if (data.length > 0) {
        fetchTransactions(data[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const fetchTransactions = async (accountId) => {
    try {
      const { data } = await api.get(`/api/transactions/${accountId}`);
      setTransactions(data.slice(0, 5)); // Last 5 transactions
    } catch (error) {
      toast.error('Failed to load transactions');
    }
  };

  const simulateDeposit = async (accountId) => {
    try {
      await api.post('/api/transactions/deposit', {
        accountId,
        amount: 500,
        description: 'Simulated Deposit'
      });
      toast.success('Deposited $500');
      fetchAccounts();
    } catch (error) {
      toast.error('Deposit failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Welcome back, {user?.name}!</h2>
        <span className="text-sm text-slate-500">Last login: {new Date().toLocaleString()}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => (
          <div key={account._id} className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <CreditCard size={100} />
            </div>
            <div className="relative z-10">
              <p className="text-slate-300 text-sm font-medium uppercase tracking-wider mb-1">
                {account.type} Account
              </p>
              <h3 className="text-3xl font-bold mb-4">${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
              <p className="text-slate-400 font-mono text-sm tracking-widest mb-6">
                **** **** **** {account.accountNumber.slice(-4)}
              </p>
              <div className="flex space-x-3 mt-4">
                <button 
                  onClick={() => simulateDeposit(account._id)}
                  className="flex items-center text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  <PlusCircle size={14} className="mr-1" /> Deposit
                </button>
                <Link to="/transfer" className="flex items-center text-xs bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-full transition-colors">
                  <Send size={14} className="mr-1" /> Transfer
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-8">
        <div className="px-6 py-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center">
            <Clock size={20} className="mr-2 text-slate-500" /> Recent Activity
          </h3>
          <Link to="/statements" className="text-sm text-blue-600 hover:text-blue-500 font-medium">View All</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {transactions.length > 0 ? (
            transactions.map((tx) => (
              <div key={tx._id} className="p-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${tx.type === 'credit' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {tx.type === 'credit' ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{tx.description}</p>
                    <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${tx.type === 'credit' ? 'text-green-600' : 'text-slate-900'}`}>
                    {tx.type === 'credit' ? '+' : '-'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-slate-500">Bal: ${tx.closingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-slate-500">No recent transactions</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
