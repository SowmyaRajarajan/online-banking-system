import React, { useEffect, useState } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';

const LoanManagement = () => {
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const { data } = await api.get('/api/admin/loans');
      setLoans(data);
    } catch (error) {
      toast.error('Failed to fetch loans');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/admin/loans/${id}/status`, { status });
      toast.success(`Loan ${status}`);
      fetchLoans();
    } catch (error) {
      toast.error('Failed to update loan status');
    }
  };

  return (
    <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
        <h3 className="text-lg font-semibold text-slate-800">Loan Approvals</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">User</th>
              <th className="px-6 py-4 font-medium">Amount</th>
              <th className="px-6 py-4 font-medium">Tenure</th>
              <th className="px-6 py-4 font-medium">EMI</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loans.map((loan) => (
              <tr key={loan._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900">{loan.user?.name}</td>
                <td className="px-6 py-4 text-slate-500">${loan.amount.toLocaleString()}</td>
                <td className="px-6 py-4 text-slate-500">{loan.tenureMonths} Months</td>
                <td className="px-6 py-4 text-slate-500">${loan.emi.toFixed(2)}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                    loan.status === 'approved' ? 'bg-green-100 text-green-700' :
                    loan.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    loan.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  {loan.status === 'pending' && (
                    <>
                      <button onClick={() => updateStatus(loan._id, 'approved')} className="text-green-600 hover:underline">Approve</button>
                      <button onClick={() => updateStatus(loan._id, 'rejected')} className="text-red-600 hover:underline">Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {loans.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-500">No loan requests found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LoanManagement;
