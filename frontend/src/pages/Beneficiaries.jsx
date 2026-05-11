import React, { useState, useEffect } from 'react';
import api from '../api/config';
import toast from 'react-hot-toast';
import { Users, Trash2, Plus } from 'lucide-react';

const Beneficiaries = () => {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', accountNumber: '', otp: '' });
  const [otpGenerated, setOtpGenerated] = useState(null);

  useEffect(() => {
    fetchBeneficiaries();
  }, []);

  const fetchBeneficiaries = async () => {
    try {
      const { data } = await api.get('/api/beneficiaries');
      setBeneficiaries(data);
    } catch (error) {
      toast.error('Failed to load beneficiaries');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generateOTP = () => {
    if (!formData.name || !formData.accountNumber) {
      return toast.error('Please enter name and account number first');
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setOtpGenerated(otp);
    toast.success(`OTP sent to your registered mobile/email. (Simulated: ${otp})`, { duration: 5000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.otp !== otpGenerated) {
      return toast.error('Invalid OTP');
    }
    try {
      await api.post('/api/beneficiaries', {
        name: formData.name,
        accountNumber: formData.accountNumber
      });
      toast.success('Beneficiary added successfully');
      setShowForm(false);
      setFormData({ name: '', accountNumber: '', otp: '' });
      setOtpGenerated(null);
      fetchBeneficiaries();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add beneficiary');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this beneficiary?')) {
      try {
        await api.delete(`/api/beneficiaries/${id}`);
        toast.success('Beneficiary deleted');
        fetchBeneficiaries();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Manage Beneficiaries</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          {showForm ? 'Cancel' : <><Plus size={18} className="mr-2" /> Add Payee</>}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 max-w-lg">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Add New Beneficiary</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Beneficiary Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Account Number</label>
              <input type="text" name="accountNumber" value={formData.accountNumber} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
            </div>
            
            <div className="flex items-end space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-1">OTP</label>
                <input type="text" name="otp" value={formData.otp} onChange={handleChange} required className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" disabled={!otpGenerated} placeholder={otpGenerated ? "Enter 6-digit OTP" : "Click generate"} />
              </div>
              <button type="button" onClick={generateOTP} className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap">
                Generate OTP
              </button>
            </div>

            <div className="pt-2">
              <button type="submit" disabled={!otpGenerated} className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-3 px-4 rounded-lg shadow-sm transition-colors">
                Verify & Add
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {beneficiaries.map(ben => (
          <div key={ben._id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                  <Users size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">{ben.name}</h4>
                  <p className="text-sm font-mono text-slate-500">{ben.accountNumber}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(ben._id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}

        {beneficiaries.length === 0 && !showForm && (
          <div className="col-span-full bg-white p-12 rounded-xl border border-slate-200 text-center shadow-sm">
            <Users size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Beneficiaries Saved</h3>
            <p className="text-slate-500">Add a payee to quickly transfer money without entering account details every time.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Beneficiaries;
