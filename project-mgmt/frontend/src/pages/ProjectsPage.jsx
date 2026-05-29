import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectsAPI, usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Card, Badge, Button, Modal, Input, Select, Textarea, ProgressBar, Avatar, PageHeader, EmptyState, Spinner } from '../components/ui/components';
import { PROJECT_STATUS, PRIORITY, PROJECT_TYPES, formatDate, getDaysRemaining } from '../utils/helpers';
import { Plus, Search, Filter, FolderKanban, Calendar, AlertTriangle, Zap, ChevronRight } from 'lucide-react';

export default function ProjectsPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '', description: '', clientName: '', type: 'web',
    priority: 'medium', deadline: '', startDate: '', budget: '',
    estimatedHours: '', assignedTo: [], autoGenerateTasks: false,
  });

  useEffect(() => {
    loadProjects();
    if (isAdmin) usersAPI.getAll({ role: 'employee' }).then(r => setUsers(r.data.users)).catch(() => {});
  }, [search, statusFilter]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await projectsAPI.getAll(params);
      setProjects(res.data.projects);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'assignedTo') fd.append(k, JSON.stringify(v));
        else fd.append(k, v);
      });
      await projectsAPI.create(fd);
      setCreateOpen(false);
      setForm({ name: '', description: '', clientName: '', type: 'web', priority: 'medium', deadline: '', startDate: '', budget: '', estimatedHours: '', assignedTo: [], autoGenerateTasks: false });
      loadProjects();
    } catch (e) { alert(e.response?.data?.message || 'Failed to create project'); }
    finally { setSubmitting(false); }
  };

  const toggleEmployee = (id) => {
    setForm(f => ({ ...f, assignedTo: f.assignedTo.includes(id) ? f.assignedTo.filter(x => x !== id) : [...f.assignedTo, id] }));
  };

  const getPriorityColor = (p) => ({ low: 'default', medium: 'yellow', high: 'orange', urgent: 'red' }[p] || 'default');

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Projects"
        subtitle={`${projects.length} project${projects.length !== 1 ? 's' : ''} total`}
        actions={
          <>
            {isAdmin && (
              <Button icon={Plus} onClick={() => setCreateOpen(true)}>New Project</Button>
            )}
          </>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Status</option>
          {Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {/* Projects grid */}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects found" message="Create your first project to get started." action={isAdmin && <Button icon={Plus} onClick={() => setCreateOpen(true)}>Create Project</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(project => {
            const daysLeft = getDaysRemaining(project.deadline);
            const isDelayed = project.isDelayed;
            return (
              <Card key={project._id} onClick={() => navigate(`/projects/${project._id}`)} className="p-5 hover:shadow-md transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors truncate">{project.name}</h3>
                    {project.clientName && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{project.clientName}</p>}
                  </div>
                  <Badge variant={getPriorityColor(project.priority)} size="xs">{project.priority}</Badge>
                </div>

                {project.description && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{project.description}</p>
                )}

                <div className="flex items-center justify-between mb-2">
                  <Badge variant={PROJECT_STATUS[project.status]?.color}>{PROJECT_STATUS[project.status]?.label}</Badge>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{project.progress}%</span>
                </div>
                <ProgressBar value={project.progress} color={project.progress === 100 ? 'green' : 'blue'} />

                <div className="flex items-center justify-between mt-3">
                  <div className="flex -space-x-1.5">
                    {(project.assignedTo || []).slice(0, 4).map(emp => (
                      <Avatar key={emp._id} name={emp.name} size="xs" />
                    ))}
                    {(project.assignedTo?.length || 0) > 4 && (
                      <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs text-gray-600 dark:text-gray-400">
                        +{project.assignedTo.length - 4}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {isDelayed && <AlertTriangle size={13} className="text-red-500" />}
                    <span className={`text-xs ${isDelayed ? 'text-red-500 font-medium' : daysLeft <= 7 ? 'text-yellow-500' : 'text-gray-400'}`}>
                      {isDelayed ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Due today' : `${daysLeft}d left`}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create project modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create New Project" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Project Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="E.g. E-Commerce Platform" />
            <Input label="Client Name" value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))} placeholder="Company or client" />
          </div>
          <Textarea label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief project description..." />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Project Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {PROJECT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </Select>
            <Select label="Priority" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Date" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            <Input label="Deadline *" type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Budget (₹)" type="number" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} placeholder="150000" />
            <Input label="Estimated Hours" type="number" value={form.estimatedHours} onChange={e => setForm(f => ({ ...f, estimatedHours: e.target.value }))} placeholder="200" />
          </div>

          {/* Team assignment */}
          {users.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assign Team Members</label>
              <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto">
                {users.map(u => (
                  <label key={u._id} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border transition-all ${form.assignedTo.includes(u._id) ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                    <input type="checkbox" className="sr-only" checked={form.assignedTo.includes(u._id)} onChange={() => toggleEmployee(u._id)} />
                    <Avatar name={u.name} size="xs" />
                    <span className="text-xs font-medium text-gray-900 dark:text-white truncate">{u.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Auto-generate tasks */}
          <label className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg cursor-pointer border border-blue-200 dark:border-blue-800">
            <input type="checkbox" checked={form.autoGenerateTasks} onChange={e => setForm(f => ({ ...f, autoGenerateTasks: e.target.checked }))} className="w-4 h-4 rounded border-gray-300 text-blue-600" />
            <div>
              <div className="flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400">
                <Zap size={14} /> Auto-generate workflow tasks
              </div>
              <p className="text-xs text-blue-600/70 dark:text-blue-400/70 mt-0.5">Automatically create tasks based on project type & timeline</p>
            </div>
          </label>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={submitting} className="flex-1">Create Project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
