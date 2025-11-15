
import React, { useState } from 'react';
import type { Customer } from '../types';
import { PlaneIcon } from './icons';

interface LoginViewProps {
  onLogin: (userType: 'customer' | 'admin', email: string) => void;
  onRegister: (customerData: Omit<Customer, 'id' | 'role' | 'loyaltyPoints'>) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin, onRegister }) => {
  const [isRegister, setIsRegister] = useState(false);

  // Login States
  const [customerEmail, setCustomerEmail] = useState('demo@customer.com');
  const [customerPassword, setCustomerPassword] = useState('demo123');
  const [adminEmail, setAdminEmail] = useState('admin@flyhigh.com');
  const [adminPassword, setAdminPassword] = useState('flyhigh123');

  // Register States
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regAge, setRegAge] = useState('');

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (customerEmail && customerPassword) {
      onLogin('customer', customerEmail);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminEmail && adminPassword) {
      onLogin('admin', adminEmail);
    }
  };
  
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = parseInt(regAge, 10);
    if (!regFullName || !regEmail || !regPassword || !regPhone || !regAddress || !regAge) {
      alert("Please fill all fields.");
      return;
    }
    if (isNaN(ageNum) || ageNum < 18) {
        alert("You must be at least 18 years old to register.");
        return;
    }
    onRegister({
        fullName: regFullName,
        email: regEmail,
        phone: regPhone,
        address: regAddress,
        age: ageNum,
    });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-4 transition-colors">
        <div className="w-full max-w-4xl mx-auto flex items-center justify-center mb-8">
            <PlaneIcon className="w-12 h-12 text-primary-500 mr-4"/>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white text-center">Fly High Airline Reservation System</h1>
        </div>

      {isRegister ? (
        <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200 text-center mb-6">Create Customer Account</h2>
          <form onSubmit={handleRegister} className="space-y-4">
             <input value={regFullName} onChange={e => setRegFullName(e.target.value)} placeholder="Full Name" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border rounded-md" required/>
             <input type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="Email" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border rounded-md" required/>
             <input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="Password" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border rounded-md" required/>
             <input type="tel" value={regPhone} onChange={e => setRegPhone(e.target.value)} placeholder="Phone Number" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border rounded-md" required/>
             <input value={regAddress} onChange={e => setRegAddress(e.target.value)} placeholder="Address" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border rounded-md" required/>
             <input type="number" value={regAge} onChange={e => setRegAge(e.target.value)} placeholder="Age" className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border rounded-md" required min="18"/>
            <button type="submit" className="w-full py-3 px-4 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 transition-transform transform hover:scale-105">
              Register
            </button>
             <p className="text-center text-sm">
                Already have an account?{' '}
                <button type="button" onClick={() => setIsRegister(false)} className="font-medium text-primary-600 hover:underline">
                    Login here
                </button>
            </p>
          </form>
        </div>
      ) : (
        <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden md:flex">
            {/* Customer Login */}
            <div className="w-full md:w-1/2 p-8">
            <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200 text-center mb-6">Customer Login</h2>
            <form onSubmit={handleCustomerLogin} className="space-y-6">
                <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">Email</label>
                <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1 block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="you@example.com"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">Password</label>
                <input
                    type="password"
                    value={customerPassword}
                    onChange={(e) => setCustomerPassword(e.target.value)}
                    className="mt-1 block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                    placeholder="••••••••"
                />
                </div>
                <div className="flex items-center justify-between">
                <a href="#" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">Forgot password?</a>
                </div>
                <button
                type="submit"
                className="w-full py-3 px-4 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-transform transform hover:scale-105"
                >
                Login as Customer
                </button>
                <p className="text-center text-sm">
                    Don't have an account?{' '}
                    <button type="button" onClick={() => setIsRegister(true)} className="font-medium text-primary-600 hover:underline">
                        Register now
                    </button>
                </p>
            </form>
            </div>

            {/* Admin Login */}
            <div className="w-full md:w-1/2 p-8 bg-gray-50 dark:bg-gray-800/50 border-t md:border-t-0 md:border-l border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200 text-center mb-6">Admin Login</h2>
            <form onSubmit={handleAdminLogin} className="space-y-6">
                <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">Admin Email</label>
                <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="mt-1 block w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="admin@flyhigh.com"
                />
                </div>
                <div>
                <label className="block text-sm font-medium text-gray-600 dark:text-gray-300">Admin Password</label>
                <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="mt-1 block w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="••••••••"
                />
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Restricted Access</span>
                </div>
                <button
                type="submit"
                className="w-full py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105"
                >
                Login as Admin
                </button>
            </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default LoginView;