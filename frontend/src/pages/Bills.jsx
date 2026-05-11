import React, { useState, useEffect } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';
import { CreditCard, Zap, Droplets, Wifi, Flame, Smartphone } from 'lucide-react';

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = [
    { id: 'Electricity', icon: <Zap size={24} />, color: 'bg-yellow-100 text-yellow-600' },
    { id: 'Water', icon: <Droplets size={24} />, color: 'bg-blue-100 text-blue-600' },
    { id: 'Internet', icon: <Wifi size={24} />, color: 'bg-indigo-100 text-indigo-600' },
    { id: 'Gas', icon: <Flame size={24} />, color: 'bg-orange-100 text-orange-600' },
    { id: 'Mobile Recharge', icon: <Smartphone size={24} />, color: 'bg-green-100 text-green-600' },
  ];

  const [formData, setFormData] = useState({
    accountId: '',
    category: '',
    billerName: '',
    amount: '',
    pin: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [billsRes, accRes] = await Promise.all([
        api.get('/api/bills'),
        api.get('/api/accounts')
      ]);
      setBills(billsRes.data);
      setAccounts(accRes.data);
      if (accRes.data.length > 0) {
        setFormData(prev => ({ ...prev, accountId: accRes.data[0]._id }));
      }
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setFormData({ ...formData, category: cat.id });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/bills/pay', formData);
      toast.success('Bill paid successfully');
      setShowForm(false);
      setFormData({ ...formData, billerName: '', amount: '', pin: '' });
      setSelectedCategory(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Utility Bills</h2>
      </div>

      {!showForm ? (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Select Bill Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat)}
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all group"
              >
                <div className={`p-4 rounded-full ${cat.color} mb-3 group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <span className="text-sm font-medium text-slate-700">{cat.id}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center">
              <div className={`p-3 rounded-full ${selectedCategory.color} mr-4`}>
                {selectedCategory.icon}
              </div>
              <h3 className="text-xl font-semibold">Pay {selectedCategory.id} Bill</h3>
            </div>
            <button onClick={() => setShowForm(false)} className="text-sm text-slate-500 hover:text-slate-800">Cancel</button>
          </div>

          <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pay From</label>
              <select name="accountId" value={formData.accountId} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.type.toUpperCase()} - {acc.accountNumber} (Bal: ${acc.balance})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Biller Name / Provider</label>
              <input type="text" name="billerName" value={formData.billerName} onChange={handleChange} required placeholder={`e.g. State ${selectedCategory.id} Board`} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
              <input type="number" name="amount" min="1" step="0.01" value={formData.amount} onChange={handleChange} required placeholder="0.00" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Transaction PIN</label>
              <input type="password" name="pin" maxLength="4" value={formData.pin} onChange={handleChange} required placeholder="Enter 4-digit PIN" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition-colors flex justify-center items-center">
              <CreditCard className="mr-2" size={18} /> Pay Bill
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-lg font-semibold text-slate-800">Payment History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 bg-white uppercase border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Biller</th>
                <th className="px-6 py-4 font-medium">Ref ID</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bills.map(bill => (
                <tr key={bill._id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-500">{new Date(bill.paymentDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{bill.category}</td>
                  <td className="px-6 py-4 text-slate-500">{bill.billerName}</td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs">{bill.referenceId}</td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900">${bill.amount.toFixed(2)}</td>
                </tr>
              ))}
              {bills.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No bill payments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Bills;
