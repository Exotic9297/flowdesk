import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import { Card, Button, Input, Textarea, PageHeader, Avatar, Badge } from '../components/ui/components';
import { User, Lock, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', department: user?.department || '', designation: user?.designation || '' });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [msg, setMsg] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  const handleProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.updateProfile(form);
      await refreshUser();
      setMsg('Profile updated!');
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg(e.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirm) { setPwdMsg('Passwords do not match'); return; }
    setSavingPwd(true);
    try {
      await authAPI.changePassword({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
      setPwdMsg('Password changed!');
      setPwdForm({ currentPassword: '', newPassword: '', confirm: '' });
      setTimeout(() => setPwdMsg(''), 3000);
    } catch (e) { setPwdMsg(e.response?.data?.message || 'Failed'); }
    finally { setSavingPwd(false); }
  };

  return (
    <div className="animate-fade-in max-w-2xl space-y-5">
      <PageHeader title="My Profile" subtitle="Manage your account information" />

      {/* Profile info */}
      <Card className="p-6">
        <div className="flex items-center gap-4 mb-6 pb-5 border-b border-gray-100 dark:border-gray-800">
          <Avatar name={user?.name} size="lg" />
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">{user?.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
            <div className="flex gap-2 mt-1.5">
              <Badge variant={user?.role === 'admin' ? 'blue' : 'default'}>{user?.role}</Badge>
              {user?.designation && <Badge variant="purple">{user.designation}</Badge>}
            </div>
          </div>
        </div>

        <form onSubmit={handleProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
            <Input label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} />
            <Input label="Designation" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} />
          </div>
          {msg && <p className={`text-sm ${msg.includes('!') ? 'text-green-600' : 'text-red-500'}`}>{msg}</p>}
          <Button type="submit" icon={Save} loading={saving}>Save Changes</Button>
        </form>
      </Card>

      {/* Password change */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lock size={16} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Change Password</h3>
        </div>
        <form onSubmit={handlePassword} className="space-y-3">
          <Input label="Current Password" type="password" value={pwdForm.currentPassword} onChange={e => setPwdForm(f => ({ ...f, currentPassword: e.target.value }))} required />
          <Input label="New Password" type="password" value={pwdForm.newPassword} onChange={e => setPwdForm(f => ({ ...f, newPassword: e.target.value }))} required />
          <Input label="Confirm New Password" type="password" value={pwdForm.confirm} onChange={e => setPwdForm(f => ({ ...f, confirm: e.target.value }))} required />
          {pwdMsg && <p className={`text-sm ${pwdMsg.includes('!') ? 'text-green-600' : 'text-red-500'}`}>{pwdMsg}</p>}
          <Button type="submit" icon={Lock} loading={savingPwd}>Change Password</Button>
        </form>
      </Card>
    </div>
  );
}
