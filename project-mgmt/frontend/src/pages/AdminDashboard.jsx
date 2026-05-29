import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { dashboardAPI } from '../services/api';
import { StatCard, Card, Avatar, Badge, ProgressBar, Spinner } from '../components/ui/components';
import { formatRelativeTime, PROJECT_STATUS, TASK_STATUS } from '../utils/helpers';
import {
  FolderKanban, CheckSquare, Clock, AlertTriangle, Users, TrendingUp, Activity, FileText
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#6366f1'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getAdmin()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const { stats, recentActivity, employeeStats, projectStatusBreakdown, last7Days, todayReports } = data || {};

  const chartData = projectStatusBreakdown?.map(item => ({
    name: PROJECT_STATUS[item._id]?.label || item._id,
    value: item.count,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Here's what's happening with your projects today.</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Total Projects" value={stats?.totalProjects || 0} icon={FolderKanban} color="blue" />
        <StatCard title="Active Projects" value={stats?.activeProjects || 0} icon={TrendingUp} color="purple" />
        <StatCard title="Completed" value={stats?.completedProjects || 0} icon={CheckSquare} color="green" />
        <StatCard title="Delayed" value={stats?.delayedProjects || 0} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard title="Total Tasks" value={stats?.totalTasks || 0} icon={CheckSquare} color="blue" />
        <StatCard title="Completed Tasks" value={stats?.completedTasks || 0} icon={CheckSquare} color="green" />
        <StatCard title="Pending Tasks" value={stats?.pendingTasks || 0} icon={Clock} color="yellow" />
        <StatCard title="Due Today" value={stats?.todayTasks || 0} icon={AlertTriangle} color="red" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly task completions */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Tasks Completed (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={last7Days || []}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="completed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Project status breakdown */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Project Status Overview</h3>
          {chartData?.length > 0 ? (
            <div className="flex items-center gap-4">
              <PieChart width={140} height={140}>
                <Pie data={chartData} cx="50%" cy="50%" outerRadius={55} dataKey="value">
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
              </PieChart>
              <div className="space-y-2">
                {chartData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{item.name}</span>
                    <span className="text-xs font-semibold text-gray-900 dark:text-white ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <p className="text-sm text-gray-500 text-center py-8">No project data yet</p>}
        </Card>
      </div>

      {/* Employee productivity & Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Employee stats */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Team Productivity</h3>
            <Users size={16} className="text-gray-400" />
          </div>
          <div className="space-y-3">
            {(employeeStats || []).slice(0, 5).map((emp) => (
              <div key={emp._id} className="flex items-center gap-3">
                <Avatar name={emp.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-900 dark:text-white truncate">{emp.name}</span>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 ml-2">{emp.productivity}%</span>
                  </div>
                  <ProgressBar value={emp.productivity} color={emp.productivity >= 70 ? 'green' : emp.productivity >= 40 ? 'yellow' : 'red'} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent activity */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
            <Activity size={16} className="text-gray-400" />
          </div>
          <div className="space-y-3">
            {(recentActivity || []).slice(0, 6).map((log) => (
              <div key={log._id} className="flex items-start gap-3">
                <Avatar name={log.user?.name} size="xs" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    <span className="font-medium">{log.user?.name}</span>
                    {' '}{log.action}
                    {log.entityName && <span className="font-medium"> "{log.entityName}"</span>}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatRelativeTime(log.createdAt)}</p>
                </div>
              </div>
            ))}
            {!recentActivity?.length && <p className="text-xs text-gray-500 text-center py-4">No recent activity</p>}
          </div>
        </Card>
      </div>

      {/* Today's reports */}
      {todayReports?.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Today's Reports Submitted</h3>
            <Badge variant="green">{todayReports.length} submitted</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {todayReports.map((report) => (
              <div key={report._id} className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar name={report.employee?.name} size="xs" />
                  <span className="text-xs font-medium text-gray-900 dark:text-white">{report.employee?.name}</span>
                  <span className="ml-auto text-xs text-gray-500">{report.hoursWorked}h</span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">{report.completedWork}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
