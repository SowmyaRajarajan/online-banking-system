import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Phone, Mail, MapPin, Calendar, Shield } from 'lucide-react';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('details');

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
        <div className="px-8 pb-8">
          <div className="-mt-12 flex items-end space-x-5">
            <div className="border-4 border-white rounded-full bg-slate-100 p-4 flex-shrink-0">
              <User size={64} className="text-slate-400" />
            </div>
            <div className="pb-2">
              <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-slate-500 text-sm">Customer ID: {user._id}</p>
            </div>
          </div>
          <div className="mt-3 ml-1">
            <span className="inline-block px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
              {user.status.toUpperCase()} STATUS
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-200">
          <button 
            className={`px-6 py-4 text-sm font-medium ${activeTab === 'details' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('details')}
          >
            Personal Details
          </button>
          <button 
            className={`px-6 py-4 text-sm font-medium ${activeTab === 'security' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('security')}
          >
            Security Settings
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <Mail className="text-slate-400 mt-0.5" size={20} />
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Email Address</p>
                  <p className="font-semibold text-slate-900">{user.email}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <Phone className="text-slate-400 mt-0.5" size={20} />
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Phone Number</p>
                  <p className="font-semibold text-slate-900">{user.phone}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <Calendar className="text-slate-400 mt-0.5" size={20} />
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Date of Birth</p>
                  <p className="font-semibold text-slate-900">{new Date(user.dob).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <MapPin className="text-slate-400 mt-0.5" size={20} />
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Registered Address</p>
                  <p className="font-semibold text-slate-900">{user.address}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="p-6 border border-slate-200 rounded-lg">
                <div className="flex items-center mb-4">
                  <Shield className="text-blue-600 mr-2" size={24} />
                  <h3 className="text-lg font-semibold text-slate-800">Change Password</h3>
                </div>
                <form className="max-w-md space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                    <input type="password" disabled placeholder="Feature coming soon" className="w-full px-3 py-2 border border-slate-300 rounded-md bg-slate-50" />
                  </div>
                  <div>
                    <button type="button" disabled className="bg-slate-300 text-slate-500 px-4 py-2 rounded-md font-medium cursor-not-allowed">Update Password</button>
                  </div>
                </form>
              </div>

              <div className="p-6 border border-slate-200 rounded-lg">
                <div className="flex items-center mb-4">
                  <Shield className="text-purple-600 mr-2" size={24} />
                  <h3 className="text-lg font-semibold text-slate-800">Change Transaction PIN</h3>
                </div>
                <form className="max-w-md space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Current PIN</label>
                    <input type="password" disabled placeholder="Feature coming soon" className="w-full px-3 py-2 border border-slate-300 rounded-md bg-slate-50" />
                  </div>
                  <div>
                    <button type="button" disabled className="bg-slate-300 text-slate-500 px-4 py-2 rounded-md font-medium cursor-not-allowed">Update PIN</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
