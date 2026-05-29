import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectsAPI, tasksAPI, usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Card, Badge, Button, Modal, Input, Select, Textarea, ProgressBar, Avatar, Spinner, EmptyState } from '../components/ui/components';
import { PROJECT_STATUS, TASK_STATUS, PRIORITY, PHASES, formatDate, getDaysRemaining } from '../utils/helpers';
import { ArrowLeft, Plus, AlertTriangle, Calendar, Users, Edit2, Trash2, CheckSquare } from 'lucide-react';

const KANBAN_COLS = ['pending', 'in-progress', 'review', 'completed'];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('kanban');
  const [createTask, setCreateTask] = useState(false);
  const [editProject, setEditProject] = useState(false);
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [taskForm, setTaskForm] = useState({ title: '', description: '', phase: 'development', priority: 'medium', dueDate: '', estimatedHours: '', assignedTo: [], notes: '' });
  const [projForm, setProjForm] = useState({});

  useEffect(() => {
    loadData();
    if (isAdmin) usersAPI.getAll({ role: 'employee' }).then(r => setUsers(r.data.users)).catch(() => {});
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await projectsAPI.getById(id);
      setProject(res.data.project);
      setTasks(res.data.tasks);
      setProjForm({
        name: res.data.project.name,
        status: res.data.project.status,
        priority: res.data.project.priority,
        deadline: res.data.project.deadline?.split('T')[0] || '',
      });
    } catch { navigate('/projects'); }
    finally { setLoading(false); }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('project', id);
      Object.entries(taskForm).forEach(([k, v]) => fd.append(k, k === 'assignedTo' ? JSON.stringify(v) : v));
      await tasksAPI.create(fd);
      setCreateTask(false);
      setTaskForm({ title: '', description: '', phase: 'development', priority: 'medium', dueDate: '', estimatedHours: '', assignedTo: [], notes: '' });
      loadData();
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleUpdateStatus = async (taskId, status) => {
    try {
      await tasksAPI.update(taskId, { status });
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));
      setProject(prev => ({ ...prev, progress: Math.round(tasks.filter(t => t._id === taskId ? status === 'completed' : t.status === 'completed').length / tasks.length * 100) }));
    } catch (e) { console.error(e); }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(projForm).forEach(([k, v]) => fd.append(k, v));
      const res = await projectsAPI.update(id, fd);
      setProject(res.data.project);
      setEditProject(false);
    } catch (e) { alert(e.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    await projectsAPI.delete(id);
    navigate('/projects');
  };

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!project) return null;

  const daysLeft = getDaysRemaining(project.deadline);
  const tasksByStatus = KANBAN_COLS.reduce((acc, s) => { acc[s] = tasks.filter(t => t.status === s); return acc; }, {});

  const colLabels = { pending: 'Pending', 'in-progress': 'In Progress', review: 'Review', completed: 'Completed' };
  const colColors = { pending: 'text-gray-500', 'in-progress': 'text-blue-500', review: 'text-yellow-500', completed: 'text-green-500' };
  const colBg = { pending: 'bg-gray-50 dark:bg-gray-800/30', 'in-progress': 'bg-blue-50/50 dark:bg-blue-900/10', review: 'bg-yellow-50/50 dark:bg-yellow-900/10', completed: 'bg-green-50/50 dark:bg-green-900/10' };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate('/projects')} className="mt-0.5 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
          <ArrowLeft size={18} className="text-gray-500" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">{project.name}</h1>
            <Badge variant={PROJECT_STATUS[project.status]?.color}>{PROJECT_STATUS[project.status]?.label}</Badge>
            {project.isDelayed && <Badge variant="red">Delayed</Badge>}
          </div>
          {project.clientName && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Client: {project.clientName}</p>}
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" icon={Edit2} onClick={() => setEditProject(true)}>Edit</Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={handleDeleteProject}>Delete</Button>
          </div>
        )}
      </div>

      {/* Project overview cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Progress</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{project.progress}%</p>
          <ProgressBar value={project.progress} size="sm" className="mt-2" />
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Deadline</p>
          <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{formatDate(project.deadline)}</p>
          <p className={`text-xs mt-1 font-medium ${daysLeft < 0 ? 'text-red-500' : daysLeft <= 7 ? 'text-yellow-500' : 'text-gray-400'}`}>
            {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? 'Due today' : `${daysLeft}d remaining`}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Tasks</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{tasks.length}</p>
          <p className="text-xs text-green-600 dark:text-green-400 mt-1">{tasks.filter(t => t.status === 'completed').length} completed</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">Team</p>
          <div className="flex -space-x-1.5 mt-2">
            {(project.assignedTo || []).slice(0, 5).map(emp => <Avatar key={emp._id} name={emp.name} size="sm" />)}
          </div>
          <p className="text-xs text-gray-400 mt-1">{project.assignedTo?.length || 0} members</p>
        </Card>
      </div>

      {/* View toggle + actions */}
      <div className="flex items-center justify-between">
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 gap-1">
          {['kanban', 'list'].map(v => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${view === v ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {v === 'kanban' ? '🗂 Kanban' : '📋 List'}
            </button>
          ))}
        </div>
        {isAdmin && <Button icon={Plus} size="sm" onClick={() => setCreateTask(true)}>Add Task</Button>}
      </div>

      {/* Kanban view */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {KANBAN_COLS.map(col => (
            <div key={col} className={`rounded-xl p-3 ${colBg[col]}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className={`text-xs font-semibold uppercase tracking-wide ${colColors[col]}`}>{colLabels[col]}</h3>
                <span className="bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-medium px-2 py-0.5 rounded-full border border-gray-200 dark:border-gray-700">
                  {tasksByStatus[col]?.length || 0}
                </span>
              </div>
              <div className="space-y-2">
                {(tasksByStatus[col] || []).map(task => (
                  <div key={task._id} className="bg-white dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
                    <p className="text-xs font-medium text-gray-900 dark:text-white mb-2">{task.title}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant={PRIORITY[task.priority]?.color} size="xs">{task.priority}</Badge>
                      <div className="flex -space-x-1">
                        {(task.assignedTo || []).slice(0, 2).map(u => <Avatar key={u._id} name={u.name} size="xs" />)}
                      </div>
                    </div>
                    {isAdmin && col !== 'completed' && (
                      <div className="mt-2 flex gap-1">
                        {KANBAN_COLS.filter(c => c !== col).slice(0, 2).map(nextCol => (
                          <button key={nextCol} onClick={() => handleUpdateStatus(task._id, nextCol)}
                            className="text-xs text-gray-400 hover:text-blue-500 transition-colors">
                            → {colLabels[nextCol].split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {view === 'list' && (
        <Card>
          {tasks.length === 0 ? (
            <EmptyState icon={CheckSquare} title="No tasks yet" message="Create tasks to get started." action={isAdmin && <Button icon={Plus} size="sm" onClick={() => setCreateTask(true)}>Add Task</Button>} />
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {tasks.map(task => (
                <div key={task._id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{task.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={task.phase === 'design' ? 'purple' : task.phase === 'development' ? 'blue' : task.phase === 'testing' ? 'yellow' : 'green'} size="xs">{task.phase}</Badge>
                      <span className="text-xs text-gray-400">Due {formatDate(task.dueDate)}</span>
                      {task.estimatedHours && <span className="text-xs text-gray-400">{task.estimatedHours}h</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-1">
                      {(task.assignedTo || []).slice(0, 3).map(u => <Avatar key={u._id} name={u.name} size="xs" />)}
                    </div>
                    {isAdmin ? (
                      <select value={task.status} onChange={e => handleUpdateStatus(task._id, e.target.value)}
                        className="text-xs bg-transparent border border-gray-200 dark:border-gray-700 rounded-md px-2 py-1 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500">
                        {KANBAN_COLS.map(s => <option key={s} value={s}>{colLabels[s]}</option>)}
                      </select>
                    ) : (
                      <Badge variant={TASK_STATUS[task.status]?.color}>{TASK_STATUS[task.status]?.label}</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Create task modal */}
      <Modal isOpen={createTask} onClose={() => setCreateTask(false)} title="Add Task">
        <form onSubmit={handleCreateTask} className="space-y-3">
          <Input label="Task Title *" value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} required placeholder="E.g. Homepage design" />
          <Textarea label="Description" value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} placeholder="Task details..." />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Phase" value={taskForm.phase} onChange={e => setTaskForm(f => ({ ...f, phase: e.target.value }))}>
              {PHASES.map(p => <option key={p} value={p}>{p}</option>)}
            </Select>
            <Select label="Priority" value={taskForm.priority} onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value }))}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Due Date *" type="date" value={taskForm.dueDate} onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))} required />
            <Input label="Est. Hours" type="number" value={taskForm.estimatedHours} onChange={e => setTaskForm(f => ({ ...f, estimatedHours: e.target.value }))} placeholder="8" />
          </div>
          {users.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assign To</label>
              <div className="grid grid-cols-2 gap-1.5">
                {project.assignedTo?.map(emp => (
                  <label key={emp._id} className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border text-xs transition-all ${taskForm.assignedTo.includes(emp._id) ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                    <input type="checkbox" className="sr-only" checked={taskForm.assignedTo.includes(emp._id)} onChange={() => setTaskForm(f => ({ ...f, assignedTo: f.assignedTo.includes(emp._id) ? f.assignedTo.filter(x => x !== emp._id) : [...f.assignedTo, emp._id] }))} />
                    <Avatar name={emp.name} size="xs" />
                    <span className="truncate">{emp.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <Textarea label="Notes" value={taskForm.notes} onChange={e => setTaskForm(f => ({ ...f, notes: e.target.value }))} placeholder="Additional notes..." rows={2} />
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setCreateTask(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={submitting} className="flex-1">Create Task</Button>
          </div>
        </form>
      </Modal>

      {/* Edit project modal */}
      <Modal isOpen={editProject} onClose={() => setEditProject(false)} title="Edit Project">
        <form onSubmit={handleUpdateProject} className="space-y-3">
          <Input label="Project Name" value={projForm.name} onChange={e => setProjForm(f => ({ ...f, name: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Status" value={projForm.status} onChange={e => setProjForm(f => ({ ...f, status: e.target.value }))}>
              {Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </Select>
            <Select label="Priority" value={projForm.priority} onChange={e => setProjForm(f => ({ ...f, priority: e.target.value }))}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option>
            </Select>
          </div>
          <Input label="Deadline" type="date" value={projForm.deadline} onChange={e => setProjForm(f => ({ ...f, deadline: e.target.value }))} />
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => setEditProject(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={submitting} className="flex-1">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
