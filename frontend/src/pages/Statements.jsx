import React, { useState, useEffect } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';
import { Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import Papa from 'papaparse';

const Statements = () => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    type: 'all',
    search: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const { data } = await api.get('/api/accounts');
      setAccounts(data);
      if (data.length > 0) {
        setSelectedAccount(data[0]._id);
        fetchTransactions(data[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load accounts');
    }
  };

  const fetchTransactions = async (accountId) => {
    try {
      const { data } = await api.get(`/api/transactions/${accountId}`);
      setTransactions(data);
      setFilteredTransactions(data);
    } catch (error) {
      toast.error('Failed to load transactions');
    }
  };

  useEffect(() => {
    if (selectedAccount) {
      fetchTransactions(selectedAccount);
    }
  }, [selectedAccount]);

  useEffect(() => {
    let result = transactions;

    if (filters.fromDate) {
      result = result.filter(tx => new Date(tx.createdAt) >= new Date(filters.fromDate));
    }
    if (filters.toDate) {
      const toDateObj = new Date(filters.toDate);
      toDateObj.setHours(23, 59, 59, 999);
      result = result.filter(tx => new Date(tx.createdAt) <= toDateObj);
    }
    if (filters.type !== 'all') {
      result = result.filter(tx => tx.type === filters.type);
    }
    if (filters.search) {
      result = result.filter(tx => tx.description.toLowerCase().includes(filters.search.toLowerCase()));
    }

    setFilteredTransactions(result);
  }, [filters, transactions]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Account Statement', 14, 15);
    
    const tableColumn = ["Date", "Description", "Type", "Amount", "Balance"];
    const tableRows = [];

    filteredTransactions.forEach(tx => {
      const txData = [
        new Date(tx.createdAt).toLocaleDateString(),
        tx.description,
        tx.type.toUpperCase(),
        `$${tx.amount.toFixed(2)}`,
        `$${tx.closingBalance.toFixed(2)}`
      ];
      tableRows.push(txData);
    });

    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    doc.save(`statement_${selectedAccount}.pdf`);
  };

  const exportCSV = () => {
    const csvData = filteredTransactions.map(tx => ({
      Date: new Date(tx.createdAt).toLocaleString(),
      Description: tx.description,
      Type: tx.type.toUpperCase(),
      Amount: tx.amount,
      Balance: tx.closingBalance
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `statement_${selectedAccount}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center flex-wrap gap-4">
        <div className="flex items-center">
          <FileText className="text-blue-600 mr-3" size={24} />
          <h3 className="text-xl font-bold text-slate-800">Account Statements</h3>
        </div>
        <div>
          <select 
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-slate-700"
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
          >
            {accounts.map(acc => (
              <option key={acc._id} value={acc._id}>{acc.type.toUpperCase()} - {acc.accountNumber}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6 border-b border-slate-200 bg-slate-50">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Search</label>
            <input type="text" name="search" value={filters.search} onChange={handleFilterChange} placeholder="Search description..." className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">From Date</label>
            <input type="date" name="fromDate" value={filters.fromDate} onChange={handleFilterChange} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">To Date</label>
            <input type="date" name="toDate" value={filters.toDate} onChange={handleFilterChange} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Transaction Type</label>
            <select name="type" value={filters.type} onChange={handleFilterChange} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm">
              <option value="all">All</option>
              <option value="credit">Credit Only</option>
              <option value="debit">Debit Only</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end space-x-3">
          <button onClick={exportCSV} className="flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors">
            <Download size={16} className="mr-2" /> CSV
          </button>
          <button onClick={exportPDF} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors">
            <Download size={16} className="mr-2" /> PDF
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 bg-white uppercase border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">Date & Time</th>
              <th className="px-6 py-4 font-medium">Description</th>
              <th className="px-6 py-4 font-medium">Type</th>
              <th className="px-6 py-4 font-medium text-right">Amount</th>
              <th className="px-6 py-4 font-medium text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTransactions.map(tx => (
              <tr key={tx._id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-500">{new Date(tx.createdAt).toLocaleString()}</td>
                <td className="px-6 py-4 font-medium text-slate-900">{tx.description}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${tx.type === 'credit' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {tx.type.toUpperCase()}
                  </span>
                </td>
                <td className={`px-6 py-4 text-right font-bold ${tx.type === 'credit' ? 'text-green-600' : 'text-slate-900'}`}>
                  {tx.type === 'credit' ? '+' : '-'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-right text-slate-500">
                  ${tx.closingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
            {filteredTransactions.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No transactions found matching the criteria.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Statements;
