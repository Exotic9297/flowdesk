import React, { useState, useEffect } from 'react';
import { notificationsAPI } from '../../services/api';

export default function NotificationBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await notificationsAPI.getAll({ isRead: false, limit: 1 });
        setCount(res.data.unreadCount || 0);
      } catch {}
    };
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!count) return null;
  return (
    <span className="min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
      {count > 99 ? '99+' : count}
    </span>
  );
}
