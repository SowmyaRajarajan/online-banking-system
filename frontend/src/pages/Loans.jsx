import React, { useState, useEffect } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';
import { Banknote, AlertCircle } from 'lucide-react';

const Loans = () => {
  const [loans, setLoans] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    accountId: '',
    amount: '',
    tenureMonths: '6'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [loanRes, accRes] = await Promise.all([
        api.get('/api/loans'),
        api.get('/api/accounts')
      ]);
      setLoans(loanRes.data);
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
      await api.post('/api/loans/apply', formData);
      toast.success('Loan application submitted successfully');
      setShowForm(false);
      setFormData({ ...formData, amount: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply for loan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">My Loans</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          {showForm ? 'Cancel Application' : 'Apply for a Loan'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center mb-6">
            <Banknote className="text-blue-600 mr-3" size={24} />
            <h3 className="text-lg font-semibold">Loan Application Form</h3>
          </div>
          <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-lg mb-6 flex items-start">
            <AlertCircle className="mr-3 flex-shrink-0 mt-0.5" size={18} />
            <p className="text-sm">Personal loans are offered at a flat interest rate of 10% p.a. Processing time is typically 1-2 business days.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Credit to Account</label>
              <select name="accountId" value={formData.accountId} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id}>{acc.type.toUpperCase()} - {acc.accountNumber}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Loan Amount ($)</label>
              <input type="number" name="amount" min="1000" max="50000" value={formData.amount} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Min $1,000" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Tenure</label>
              <select name="tenureMonths" value={formData.tenureMonths} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="6">6 Months</option>
                <option value="12">12 Months (1 Year)</option>
                <option value="24">24 Months (2 Years)</option>
              </select>
            </div>
            
            {formData.amount && (
              <div className="md:col-span-2 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <p className="text-sm text-slate-500 mb-1">Estimated EMI</p>
                <p className="text-2xl font-bold text-slate-900">
                  ${((Number(formData.amount) + (Number(formData.amount) * 0.10 * (Number(formData.tenureMonths) / 12))) / Number(formData.tenureMonths)).toFixed(2)} <span className="text-sm font-normal text-slate-500">/ month</span>
                </p>
              </div>
            )}

            <div className="md:col-span-2 pt-2 border-t border-slate-200">
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition-colors">
                Submit Application
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loans.map(loan => (
          <div key={loan._id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Loan Amount</p>
                <h3 className="text-2xl font-bold text-slate-900">${loan.amount.toLocaleString()}</h3>
              </div>
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                loan.status === 'approved' ? 'bg-green-100 text-green-700' :
                loan.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                loan.status === 'rejected' ? 'bg-red-100 text-red-700' :
                'bg-slate-100 text-slate-700'
              }`}>
                {loan.status.toUpperCase()}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-100 mb-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Monthly EMI</p>
                <p className="font-semibold">${loan.emi.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Tenure</p>
                <p className="font-semibold">{loan.tenureMonths} Months</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Remaining Bal</p>
                <p className="font-semibold">${loan.remainingBalance.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Applied On</p>
                <p className="font-semibold">{new Date(loan.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            
            {loan.status === 'approved' && (
              <button className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg transition-colors">
                Pay Next EMI
              </button>
            )}
          </div>
        ))}
        
        {loans.length === 0 && !showForm && (
          <div className="col-span-full bg-white p-12 rounded-xl border border-slate-200 text-center shadow-sm">
            <Banknote size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Active Loans</h3>
            <p className="text-slate-500">You haven't applied for any loans yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Loans;
