import React, { useState, useEffect } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';
import { Send } from 'lucide-react';

const Transfer = () => {
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  
  const [formData, setFormData] = useState({
    fromAccountId: '',
    toAccountNumber: '',
    amount: '',
    pin: '',
    description: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [accRes, benRes] = await Promise.all([
        api.get('/api/accounts'),
        api.get('/api/beneficiaries')
      ]);
      setAccounts(accRes.data);
      setBeneficiaries(benRes.data);
      if (accRes.data.length > 0) {
        setFormData(prev => ({ ...prev, fromAccountId: accRes.data[0]._id }));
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
      await api.post('/api/transactions/transfer', formData);
      toast.success('Transfer successful!');
      setFormData({ ...formData, amount: '', pin: '', description: '' });
      fetchData(); // Refresh balances
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex items-center">
        <Send className="text-blue-600 mr-3" size={24} />
        <h3 className="text-xl font-bold text-slate-800">Transfer Funds</h3>
      </div>
      
      <div className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">From Account</label>
            <select
              name="fromAccountId"
              value={formData.fromAccountId}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {accounts.map(acc => (
                <option key={acc._id} value={acc._id}>
                  {acc.type.toUpperCase()} - {acc.accountNumber} (Bal: ${acc.balance})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">To Account (Beneficiary)</label>
            <input
              type="text"
              name="toAccountNumber"
              value={formData.toAccountNumber}
              onChange={handleChange}
              placeholder="Enter Account Number"
              required
              list="beneficiaries-list"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <datalist id="beneficiaries-list">
              {beneficiaries.map(ben => (
                <option key={ben._id} value={ben.accountNumber}>{ben.name}</option>
              ))}
              {/* Also allow self transfer */}
              {accounts.map(acc => (
                <option key={acc._id} value={acc.accountNumber}>Self - {acc.type}</option>
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
            <input
              type="number"
              name="amount"
              min="1"
              value={formData.amount}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="What is this transfer for?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Transaction PIN</label>
            <input
              type="password"
              name="pin"
              maxLength="4"
              value={formData.pin}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter 4-digit PIN"
            />
          </div>

          <div className="pt-4 border-t border-slate-200">
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition-colors flex justify-center items-center"
            >
              <Send className="mr-2" size={18} /> Complete Transfer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Transfer;
