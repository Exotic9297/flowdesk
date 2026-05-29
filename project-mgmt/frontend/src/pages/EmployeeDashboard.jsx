import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { dashboardAPI } from '../services/api';
import { StatCard, Card, Badge, ProgressBar, Spinner, Button, EmptyState } from '../components/ui/components';
import { TASK_STATUS, PRIORITY, formatDate, getDaysRemaining } from '../utils/helpers';
import { CheckSquare, Clock, AlertTriangle, TrendingUp, Calendar, ChevronRight } from 'lucide-react';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardAPI.getEmployee()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const { stats, todayTasks, pendingTasks, assignedProjects, upcomingDeadlines, todayReport } = data || {};

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Hi, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          You have <span className="font-semibold text-blue-600">{stats?.todayTasksCount || 0}</span> tasks due today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Assigned Tasks" value={stats?.assignedTasks || 0} icon={CheckSquare} color="blue" />
        <StatCard title="Due Today" value={stats?.todayTasksCount || 0} icon={Calendar} color="orange" />
        <StatCard title="Pending" value={stats?.pendingTasksCount || 0} icon={Clock} color="yellow" />
        <StatCard title="Productivity" value={`${stats?.productivity || 0}%`} icon={TrendingUp} color="green" />
      </div>

      {/* Productivity progress */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Overall Productivity</h3>
          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{stats?.productivity || 0}%</span>
        </div>
        <ProgressBar value={stats?.productivity || 0} color={stats?.productivity >= 70 ? 'green' : stats?.productivity >= 40 ? 'yellow' : 'red'} size="lg" />
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>{stats?.completedTasks || 0} completed</span>
          <span>{stats?.assignedTasks || 0} total</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Today's tasks */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Today's Tasks</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/tasks?today=true')}>View all</Button>
          </div>
          {todayTasks?.length > 0 ? (
            <div className="space-y-2">
              {todayTasks.slice(0, 5).map(task => (
                <div key={task._id} onClick={() => navigate('/tasks')} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.status === 'completed' ? 'bg-green-500' : task.status === 'in-progress' ? 'bg-blue-500' : 'bg-gray-400'}`} />
                  <span className={`text-sm flex-1 truncate ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                    {task.title}
                  </span>
                  <Badge variant={TASK_STATUS[task.status]?.color}>{TASK_STATUS[task.status]?.label}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={CheckSquare} title="No tasks today" message="Enjoy your free day!" />
          )}
        </Card>

        {/* Upcoming deadlines */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Upcoming Deadlines</h3>
            <AlertTriangle size={16} className="text-yellow-500" />
          </div>
          {upcomingDeadlines?.length > 0 ? (
            <div className="space-y-2">
              {upcomingDeadlines.slice(0, 5).map(task => {
                const days = getDaysRemaining(task.dueDate);
                return (
                  <div key={task._id} className="flex items-center gap-3 p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 dark:text-white truncate">{task.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{task.project?.name}</p>
                    </div>
                    <span className={`text-xs font-semibold flex-shrink-0 ${days <= 1 ? 'text-red-500' : days <= 3 ? 'text-orange-500' : 'text-yellow-500'}`}>
                      {days === 0 ? 'Due today' : days === 1 ? 'Tomorrow' : `${days}d left`}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={Calendar} title="No upcoming deadlines" message="All clear for the week!" />
          )}
        </Card>
      </div>

      {/* My Projects */}
      {assignedProjects?.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">My Projects</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>View all <ChevronRight size={12} /></Button>
          </div>
          <div className="space-y-3">
            {assignedProjects.map(project => (
              <div key={project._id} onClick={() => navigate(`/projects/${project._id}`)} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{project.name}</p>
                  <div className="mt-1.5"><ProgressBar value={project.progress} size="sm" /></div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{project.progress}%</p>
                  <p className="text-xs text-gray-500">{formatDate(project.deadline)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Daily report CTA */}
      {!todayReport && (
        <Card className="p-5 bg-gradient-to-r from-blue-600 to-blue-700 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Submit Today's Report</h3>
              <p className="text-xs text-blue-100 mt-1">Let your team know what you accomplished today</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => navigate('/reports')}>Submit Report</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
