import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { api } from '../services/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);

  useEffect(() => {
    let active = true;
    const query = filterUnread ? '?unread=true' : '';
    api.notifications
      .list(query)
      .then((res) => {
        if (active) {
          setNotifications(res?.data?.notifications || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Failed to load notifications.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterUnread]);

  const handleMarkRead = async (id) => {
    try {
      await api.notifications.markRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      setError(err.message || 'Could not mark notification as read.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      setError(err.message || 'Could not mark all as read.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.notifications.remove(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete notification.');
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-3xl space-y-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Stay up to date on task assignments, mentions, and workspace
            updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterUnread((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
              filterUnread
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {filterUnread ? 'Showing Unread' : 'All Notifications'}
          </button>
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <Bell className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-medium text-slate-900 dark:text-slate-100">
            No notifications
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            You are all caught up!
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {notifications.map((item) => (
            <div
              key={item._id}
              className={`flex items-start justify-between gap-4 p-4 ${
                item.isRead
                  ? 'opacity-75'
                  : 'bg-indigo-50/40 dark:bg-indigo-950/20'
              }`}
            >
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.title || item.message || 'Notification'}
                </p>
                {item.title && item.message && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {item.message}
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString()
                    : ''}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {!item.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item._id)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
                  >
                    Mark read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                  aria-label="Delete notification"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
