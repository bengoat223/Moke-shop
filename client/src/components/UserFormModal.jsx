import React, { useState } from 'react';
import { X, UserPlus, Shield } from 'lucide-react';
import { useState } from 'react';

export const UserFormModal = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('09');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Name and Email are required.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }

    // Call API to register user
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), role }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        onClose();
      })
      .catch(() => {
        setError('Failed to enroll user. Please try again.');
      });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/10">
      <div className="relative w-full max-w-md rounded-3xl text-gray-800 shadow-xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-gray-800 uppercase tracking-wider">
              Enroll New User Profile
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-500/20 border border-rose-500/40 rounded-xl p-2.5 text-rose-300 font-medium text-xs">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Min Thura"
              className="w-full rounded-xl p-2.5 text-xs text-gray-700 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@domain.com"
              className="w-full rounded-xl p-2.5 text-xs text-gray-700 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09..."
              className="w-full glass-input rounded-xl p-2.5 text-xs text-white placeholder-slate-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
              Security Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl p-2.5 text-xs text-gray-700 bg-gray-50"
            >
              <option value="customer" className="bg-gray-800 text-white">Customer (Standard Access)</option>
              <option value="admin" className="bg-gray-800 text-white">Administrator (Vault Control)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-4 bg-gray-200 text-gray-800 text-xs font-semibold rounded-xl cursor-pointer hover:bg-gray-300">
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2 px-5 bg-primary text-white text-xs font-semibold rounded-xl cursor-pointer hover:bg-primary-dark shadow-lg shadow-emerald-500">
            >
              Enroll User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};