import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserInfo, logout } from '../utils/auth';
import { lecturerNotificationApi } from '../utils/api';
import './LecturerDashboard.css';

const quickActions = [
  { title: 'Upload resources', caption: 'Add course materials', href: '/lecturer/resources' },
  { title: 'My profile', caption: 'View profile details', href: '/lecturer/profile' },
];

export default function LecturerDashboard() {
  const navigate = useNavigate();
  const userInfo = getUserInfo();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const lecturerId = userInfo?.id;
      if (!lecturerId) return;

      // Fetch unread count
      const countResponse = await lecturerNotificationApi.getUnreadCount(lecturerId);
      const countData = await countResponse.json();
      if (countData.success) {
        setUnreadCount(countData.unreadCount);
      }

      // Fetch recent notifications
      const notificationsResponse = await lecturerNotificationApi.getRecentNotifications(lecturerId, 5);
      const notificationsData = await notificationsResponse.json();
      if (notificationsData.success) {
        setNotifications(notificationsData.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await lecturerNotificationApi.markAsRead(notificationId);
      fetchNotifications(); // Refresh notifications
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const lecturerId = userInfo?.id;
      if (lecturerId) {
        await lecturerNotificationApi.markAllAsRead(lecturerId);
        fetchNotifications(); // Refresh notifications
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Format time ago
  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hour${Math.floor(diffInMinutes / 60) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diffInMinutes / 1440)} day${Math.floor(diffInMinutes / 1440) > 1 ? 's' : ''} ago`;
  };

  useEffect(() => {
    // Hide navbar and footer
    const navbar = document.querySelector("header");
    const footer = document.querySelector("footer");

    if (navbar) navbar.classList.add("hidden-navbar");
    if (footer) footer.classList.add("hidden-footer");

    // Fetch notifications on component mount
    fetchNotifications();

    // Set up periodic notification refresh
    const notificationInterval = setInterval(fetchNotifications, 30000); // Refresh every 30 seconds

    // Close notification dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (showNotifications && 
          !event.target.closest('.relative.z-50') && 
          !event.target.closest('.fixed.top-14')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      // Restore on unmount
      if (navbar) navbar.classList.remove("hidden-navbar");
      if (footer) footer.classList.remove("hidden-footer");
      clearInterval(notificationInterval);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    // Hide navbar and footer
    const navbar = document.querySelector('header');
    const footer = document.querySelector('footer');
    
    if (navbar) navbar.classList.add('hidden-navbar');
    if (footer) footer.classList.add('hidden-footer');
    
    return () => {
      // Restore on unmount
      if (navbar) navbar.classList.remove('hidden-navbar');
      if (footer) footer.classList.remove('hidden-footer');
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/login-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-900/50 to-slate-950/55" />

      {/* Notification Dropdown - Moved to top level */}
      {showNotifications && (
        <div 
          className="fixed top-14 left-1/2 transform -translate-x-176 w-80 bg-slate-800/40 backdrop-blur-lg rounded-xl border border-white/10 shadow-xl max-h-[500px] overflow-y-auto"
          style={{ zIndex: 99999 }}
        >
          <div className="sticky top-0 p-4 border-b border-white/10 bg-slate-800/80 backdrop-blur-sm flex justify-between items-center">
            <h3 className="text-white font-semibold text-sm">
              Notifications
            </h3>
            {notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-indigo-300 hover:text-indigo-200 transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="p-4 text-center text-white/50 text-sm">
              No notifications yet
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 cursor-pointer transition ${
                    notification.status === 'DELIVERED' || notification.status === 'PENDING'
                      ? "bg-indigo-500/20 hover:bg-indigo-500/30"
                      : "bg-transparent hover:bg-white/5"
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    {(notification.status === 'DELIVERED' || notification.status === 'PENDING') && (
                      <div className="mt-1.5 h-2 w-2 rounded-full bg-red-500 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold break-words">
                        {notification.title}
                      </p>
                      <p className="text-white/70 text-xs mt-2 break-words whitespace-pre-wrap">
                        {notification.message}
                      </p>
                      <p className="text-white/40 text-xs mt-2">
                        {new Date(notification.created_at).toLocaleDateString()}{" "}
                        {new Date(notification.created_at).toLocaleTimeString(
                          [],
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img src="/img/logo white.png" alt="GrowED KDU" className="h-9 w-auto drop-shadow-xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-xl font-semibold text-white">Lecturer workspace</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <div className="relative z-50">
              <button 
                className="relative inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notifications"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-xs font-bold text-white flex items-center justify-center">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
            </div>
            
            <span className="text-xs uppercase tracking-[0.35em] text-white/60">
              {userInfo?.name || 'Lecturer'}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.28em] text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12">
        <section className="grid gap-6 lg:grid-cols-2">
          <article className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-3 backdrop-blur-xl">
            <div className="relative z-10 space-y-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                  Teaching overview
                </p>
                <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                  Manage your teaching workload and track student progress efficiently.
                </h2>
                <p className="max-w-2xl text-sm text-white/70">
                  Monitor your active modules, track grading progress, and manage teaching resources all in one place.
                </p>
              </div>
            </div>
          </article>

          <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-emerald-500/60 via-teal-500/60 to-slate-900/70 p-6 text-white shadow-lg shadow-slate-900/40">
            <h3 className="text-lg font-semibold">Resources uploaded</h3>
            <p className="mt-2 text-sm text-white/80">24 course materials · last updated 2 hours ago.</p>
            <button 
              onClick={() => navigate('/lecturer/resources')}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em]"
            >
              Add new resource
            </button>
          </div>
        </section>

        <section className="rounded-[32px] border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                Quick actions
              </p>
              <h3 className="text-lg font-semibold text-white">Jump back into your flows</h3>
            </div>
            <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-white/60">
              Lecturer tools
            </span>
          </header>

          <div className="mt-6 grid gap-3 sm:grid-cols-1 lg:grid-cols-2">
            {quickActions.map((action) => (
              <button
                key={action.title}
                onClick={() => navigate(action.href === '/profile' ? '/lecturer/profile' : action.href)}
                className="group rounded-2xl border border-white/10 bg-black/30 px-4 py-5 text-left transition hover:border-white/20 hover:bg-white/10"
              >
                <p className="text-sm font-semibold text-white">{action.title}</p>
                <p className="text-xs text-white/60">{action.caption}</p>
                <div className="mt-3 inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-white/60 group-hover:text-white/80">
                  Open
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-3.5 w-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.6}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}