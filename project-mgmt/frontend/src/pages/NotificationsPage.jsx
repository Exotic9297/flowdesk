// NotificationsPage.jsx
import React, { useState, useEffect } from 'react';
import { notificationsAPI } from '../services/api';
import { Card, Button, Badge, PageHeader, Spinner, EmptyState } from '../components/ui/components';
import { Bell, CheckCheck } from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

const TYPE_ICONS = {
  task_assigned: '📋',
  deadline_approaching: '⏰',
  task_overdue: '🚨',
  project_completed: '🎉',
  status_changed: '🔄',
  report_submitted: '📝',
  general: '🔔',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await notificationsAPI.getAll();
      setNotifications(res.data.notifications);
      setUnread(res.data.unreadCount);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const markRead = async (id) => {
    await notificationsAPI.markRead(id);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnread(prev => Math.max(0, prev - 1));
  };

  const markAll = async () => {
    await notificationsAPI.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnread(0);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'none' }} id="notifications-page" />
      <PageHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : 'All caught up!'}
        actions={unread > 0 && <Button variant="outline" size="sm" icon={CheckCheck} onClick={markAll}>Mark all read</Button>}
      />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : notifications.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" message="You're all caught up!" />
      ) : (
        <Card>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {notifications.map(notif => (
              <div key={notif._id} onClick={() => !notif.isRead && markRead(notif._id)}
                className={`flex items-start gap-4 px-5 py-4 transition-colors cursor-pointer ${notif.isRead ? '' : 'bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-50 dark:hover:bg-blue-900/20'}`}>
                <span className="text-xl flex-shrink-0 mt-0.5">{TYPE_ICONS[notif.type] || '🔔'}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${notif.isRead ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>{notif.title}</p>
                    {!notif.isRead && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{notif.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatRelativeTime(notif.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
