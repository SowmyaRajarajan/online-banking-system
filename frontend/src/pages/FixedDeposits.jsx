import React, { useState, useEffect } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';
import { PiggyBank, Calendar } from 'lucide-react';

const FixedDeposits = () => {
  const [fds, setFds] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    accountId: '',
    amount: '',
    durationMonths: '12'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [fdRes, accRes] = await Promise.all([
        api.get('/api/fds'),
        api.get('/api/accounts')
      ]);
      setFds(fdRes.data);
      setAccounts(accRes.data);
      if (accRes.data.length > 0) {
        setFormData(prev => ({ ...prev, accountId: accRes.data[0]._id }));
      }
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/fds/create', formData);
      toast.success('Fixed Deposit created successfully');
      setShowForm(false);
      setFormData({ ...formData, amount: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create FD');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Fixed Deposits</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          {showForm ? 'Cancel' : 'Open New FD'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 max-w-2xl">
          <div className="flex items-center mb-6">
            <PiggyBank className="text-blue-600 mr-3" size={24} />
            <h3 className="text-lg font-semibold">Create Fixed Deposit</h3>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Debit From Account</label>
              <select name="accountId" value={formData.accountId} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.type.toUpperCase()} - {acc.accountNumber} (Bal: ${acc.balance})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Deposit Amount ($)</label>
              <input type="number" name="amount" min="500" value={formData.amount} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Min $500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration</label>
              <select name="durationMonths" value={formData.durationMonths} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="6">6 Months</option>
                <option value="12">1 Year</option>
                <option value="24">2 Years</option>
                <option value="36">3 Years</option>
              </select>
            </div>
            
            {formData.amount && (
              <div className="md:col-span-2 bg-slate-50 p-4 rounded-lg border border-slate-200 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Interest Rate</p>
                  <p className="text-lg font-bold text-slate-900">6.5% p.a.</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Maturity Amount</p>
                  <p className="text-lg font-bold text-green-600">
                    ${(Number(formData.amount) + (Number(formData.amount) * 0.065 * (Number(formData.durationMonths) / 12))).toFixed(2)}
                  </p>
                </div>
              </div>
            )}

            <div className="md:col-span-2 pt-2 border-t border-slate-200">
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition-colors">
                Create FD
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {fds.map(fd => (
          <div key={fd._id} className="bg-gradient-to-br from-indigo-900 to-indigo-800 p-6 rounded-xl text-white shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <PiggyBank size={80} />
            </div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-indigo-200 text-xs uppercase tracking-wider mb-1">Principal Amount</p>
                  <h3 className="text-3xl font-bold">${fd.amount.toLocaleString()}</h3>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded ${fd.status === 'active' ? 'bg-indigo-700 text-indigo-100' : 'bg-green-500 text-white'}`}>
                  {fd.status.toUpperCase()}
                </span>
              </div>
              
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm border-b border-indigo-700 pb-2">
                  <span className="text-indigo-300">Interest Rate</span>
                  <span className="font-semibold">{fd.interestRate}%</span>
                </div>
                <div className="flex justify-between text-sm border-b border-indigo-700 pb-2">
                  <span className="text-indigo-300">Duration</span>
                  <span className="font-semibold">{fd.durationMonths} Months</span>
                </div>
                <div className="flex justify-between text-sm border-b border-indigo-700 pb-2">
                  <span className="text-indigo-300">Maturity Date</span>
                  <span className="font-semibold flex items-center">
                    <Calendar size={14} className="mr-1" /> {new Date(fd.maturityDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-indigo-200 text-xs uppercase tracking-wider mb-1">Maturity Amount</p>
                <p className="text-xl font-bold text-green-400">${fd.maturityAmount.toLocaleString()}</p>
              </div>
            </div>
          </div>
        ))}
        
        {fds.length === 0 && !showForm && (
          <div className="col-span-full bg-white p-12 rounded-xl border border-slate-200 text-center shadow-sm">
            <PiggyBank size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Active Fixed Deposits</h3>
            <p className="text-slate-500">Secure your future by opening a Fixed Deposit with attractive interest rates.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FixedDeposits;
