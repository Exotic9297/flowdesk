import React, { useState, useEffect } from 'react';
import { usersAPI } from '../services/api';
import { Card, Button, Modal, Input, Select, PageHeader, Avatar, Badge, Spinner, EmptyState } from '../components/ui/components';
import { Users, Plus, Edit2, ToggleLeft, ToggleRight, Search } from 'lucide-react';

export default function TeamPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee', department: '', designation: '' });

  useEffect(() => { loadUsers(); }, [search]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await usersAPI.getAll(search ? { search } : {});
      setUsers(res.data.users);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await usersAPI.create(form);
      setCreateOpen(false);
      setForm({ name: '', email: '', password: '', role: 'employee', department: '', designation: '' });
      loadUsers();
    } catch (e) { alert(e.response?.data?.message || 'Failed to create user'); }
    finally { setSubmitting(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await usersAPI.update(editUser._id, editUser);
      setEditUser(null);
      loadUsers();
    } catch (e) { alert(e.response?.data?.message || 'Failed to update'); }
    finally { setSubmitting(false); }
  };

  const toggleActive = async (user) => {
    await usersAPI.update(user._id, { ...user, isActive: !user.isActive });
    loadUsers();
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Team Management"
        subtitle={`${users.length} team members`}
        actions={<Button icon={Plus} onClick={() => setCreateOpen(true)}>Add Member</Button>}
      />

      <div className="relative mb-5">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search team members..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No team members" message="Add your first team member." action={<Button icon={Plus} onClick={() => setCreateOpen(true)}>Add Member</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map(user => (
            <Card key={user._id} className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} size="md" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{user.designation || user.department || user.email}</p>
                  </div>
                </div>
                <Badge variant={user.role === 'admin' ? 'blue' : 'default'} size="xs">{user.role}</Badge>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4">
                <p>📧 {user.email}</p>
                {user.department && <p>🏢 {user.department}</p>}
                {user.phone && <p>📱 {user.phone}</p>}
                {user.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {user.skills.slice(0, 3).map(s => <span key={s} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-gray-600 dark:text-gray-400">{s}</span>)}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={user.isActive ? 'green' : 'red'} size="xs">{user.isActive ? 'Active' : 'Inactive'}</Badge>
                <div className="flex gap-1.5 ml-auto">
                  <Button variant="ghost" size="sm" icon={Edit2} onClick={() => setEditUser({ ...user })}>Edit</Button>
                  <button onClick={() => toggleActive(user)} className={`p-1.5 rounded-lg transition-colors ${user.isActive ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' : 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'}`}>
                    {user.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create user modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Add Team Member">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Rahul Sharma" />
          <Input label="Email *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required placeholder="rahul@company.com" />
          <Input label="Password *" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required placeholder="Min 6 characters" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Role" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
            </Select>
            <Input label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="Development" />
          </div>
          <Input label="Designation" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} placeholder="Frontend Developer" />
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={submitting} className="flex-1">Add Member</Button>
          </div>
        </form>
      </Modal>

      {/* Edit user modal */}
      <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="Edit Team Member">
        {editUser && (
          <form onSubmit={handleUpdate} className="space-y-3">
            <Input label="Full Name" value={editUser.name} onChange={e => setEditUser(u => ({ ...u, name: e.target.value }))} />
            <Input label="Email" type="email" value={editUser.email} onChange={e => setEditUser(u => ({ ...u, email: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Role" value={editUser.role} onChange={e => setEditUser(u => ({ ...u, role: e.target.value }))}>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </Select>
              <Input label="Department" value={editUser.department || ''} onChange={e => setEditUser(u => ({ ...u, department: e.target.value }))} />
            </div>
            <Input label="Designation" value={editUser.designation || ''} onChange={e => setEditUser(u => ({ ...u, designation: e.target.value }))} />
            <Input label="Phone" value={editUser.phone || ''} onChange={e => setEditUser(u => ({ ...u, phone: e.target.value }))} />
            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setEditUser(null)} className="flex-1">Cancel</Button>
              <Button type="submit" loading={submitting} className="flex-1">Save Changes</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
