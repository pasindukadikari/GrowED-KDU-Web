import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../utils/auth.js";
import "./AdminDashboard.css";

const quickLinks = [
  {
    title: "Manage attendance",
    subtitle: "Import CSV or sheet",
    href: "/admin/attendance",
  },
  {
    title: "Talk to students",
    subtitle: "Open chat workspace",
    href: "/admin/chats",
  },
  {
    title: "My profile",
    subtitle: "View admin profile",
    href: "/admin/profile",
  },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [recentChats, setRecentChats] = useState([]);

  // Fetch recent chats
  const fetchRecentChats = async () => {
    try {
      const API_BASE =
        import.meta.env.VITE_API_URL || "http://localhost:4001/api/chat";
      console.log("💬 Fetching recent chats from:", `${API_BASE}/chats`);
      const response = await fetch(`${API_BASE}/chats`);
      const data = await response.json();
      console.log("✅ Recent chats response:", data);
      if (data.success) {
        // Get only the 3 most recent chats with unread messages first
        const latestChats = data.data
          .sort((a, b) => {
            // Sort by unread count first, then by last message time
            if (b.unread_count !== a.unread_count) {
              return b.unread_count - a.unread_count;
            }
            return (
              new Date(b.last_message_at || b.updated_at) -
              new Date(a.last_message_at || a.updated_at)
            );
          })
          .slice(0, 3)
          .map((chat) => ({
            id: chat.id,
            studentName:
              chat.display_name || chat.user_email || "Anonymous Student",
            lastMessage: chat.last_message || "No messages yet",
            timestamp:
              chat.last_message_at || chat.updated_at || chat.created_at,
            unreadCount: chat.unread_count || 0,
            status: chat.status,
          }));
        console.log("📊 Setting recent chats:", latestChats.length, "items");
        setRecentChats(latestChats);
      }
    } catch (error) {
      console.error("❌ Error fetching recent chats:", error);
    }
  };

  // Fetch unread notification count
  const fetchUnreadCount = async () => {
    try {
      const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001";
      console.log(
        "🔔 Fetching unread count from:",
        `${API_BASE}/api/admin/notifications/unread`
      );
      const response = await fetch(
        `${API_BASE}/api/admin/notifications/unread`
      );
      const data = await response.json();
      console.log("✅ Unread count response:", data);
      if (data.success) {
        console.log("📊 Setting unread count to:", data.unreadCount);
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error("❌ Error fetching unread count:", error);
    }
  };

  // Fetch recent notifications
  const fetchNotifications = async () => {
    try {
      const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001";
      console.log(
        "📬 Fetching notifications from:",
        `${API_BASE}/api/admin/notifications/recent?limit=5`
      );
      const response = await fetch(
        `${API_BASE}/api/admin/notifications/recent?limit=5`
      );
      const data = await response.json();
      console.log("✅ Notifications response:", data);
      if (data.success) {
        console.log(
          "📊 Setting notifications:",
          data.notifications.length,
          "items"
        );
        // Log each notification details with focus on read status
        data.notifications.forEach((notif, index) => {
          const isUnread = notif.is_read === 0 || notif.status === 'PENDING' || notif.status === 'DELIVERED';
          console.log(`🔔 Notification ${index}:`, {
            id: notif.id,
            title: notif.title,
            status: notif.status,
            is_read: notif.is_read,
            isUnread: isUnread,
            willShow: isUnread ? 'YES (unread)' : 'NO (read)'
          });
        });
        
        // Filter out read notifications
        const unreadNotifications = data.notifications.filter(notif => {
          const isUnread = notif.is_read === 0 || notif.status === 'PENDING' || notif.status === 'DELIVERED';
          console.log(`🔍 Filtering notification ${notif.id}: isUnread=${isUnread}`);
          return isUnread;
        });
        
        console.log(`📊 Filtered ${data.notifications.length} notifications down to ${unreadNotifications.length} unread`);
        setNotifications(unreadNotifications);
      }
    } catch (error) {
      console.error("❌ Error fetching notifications:", error);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001";
      const url = `${API_BASE}/api/admin/notifications/${notificationId}/read`;
      
      console.log(`🌐 [FRONTEND] Starting mark as read request...`);
      console.log(`📝 [FRONTEND] Marking notification ${notificationId} as read...`);
      console.log(`🔗 [FRONTEND] API URL: ${url}`);
      console.log(`📋 [FRONTEND] Request method: PUT`);
      console.log(`📋 [FRONTEND] Request headers: Content-Type: application/json`);
      
      const startTime = Date.now();
      
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      console.log(`⏱️ [FRONTEND] Response time: ${responseTime}ms`);
      console.log(`📊 [FRONTEND] Response status: ${response.status} ${response.statusText}`);
      console.log(`📊 [FRONTEND] Response headers:`, Object.fromEntries(response.headers.entries()));
      
      const data = await response.json();
      console.log(`📤 [FRONTEND] Server response data:`, data);
      
      if (response.ok && data.success) {
        console.log(`✅ [FRONTEND] Notification ${notificationId} marked as read on server`);
        console.log(`📊 [FRONTEND] Affected rows: ${data.affectedRows}`);
        
        // Remove the notification from the list immediately for instant feedback
        setNotifications(prev => {
          const newNotifications = prev.filter(notif => notif.id !== notificationId);
          console.log(`🗑️ [FRONTEND] Removed notification ${notificationId}. Remaining:`, newNotifications.length);
          return newNotifications;
        });
        
        // Update unread count immediately for instant icon update
        setUnreadCount(prev => {
          const newCount = Math.max(0, prev - 1);
          console.log(`🔢 [FRONTEND] Updated unread count: ${prev} → ${newCount}`);
          return newCount;
        });
        
        // Fetch fresh notifications from server to confirm state
        console.log(`🔄 [FRONTEND] Scheduling confirmation refresh in 1 second...`);
        setTimeout(() => {
          console.log("🔄 [FRONTEND] Refreshing notifications to confirm state...");
          fetchNotifications();
          fetchUnreadCount();
        }, 1000);
        
      } else {
        console.error(`❌ [FRONTEND] Failed to mark as read. Status: ${response.status}`);
        console.error(`❌ [FRONTEND] Error response:`, data);
        // Don't remove from UI if server call failed
      }
    } catch (error) {
      console.error(`❌ [FRONTEND] Network error marking notification as read:`, error);
      console.error(`❌ [FRONTEND] Error stack:`, error.stack);
      // Don't remove from UI if there was an error
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001";
      
      console.log('📝 Marking all notifications as read...');
      console.log(`🔢 Current unread count: ${unreadCount}`);
      console.log(`📋 Current notifications count: ${notifications.length}`);
      
      const response = await fetch(`${API_BASE}/api/admin/notifications/read-all`, {
        method: "PUT",
      });
      
      const data = await response.json();
      console.log('✅ Server response:', data);
      
      if (response.ok && data.success) {
        console.log('✅ All notifications marked as read on server');
        // Clear all notifications immediately for instant feedback
        setNotifications([]);
        console.log('🗑️ Cleared all notifications from UI');
        // Update unread count immediately for instant icon update
        setUnreadCount(0);
        console.log('🔢 Set unread count to 0');
        // Fetch fresh notifications from server to confirm state
        setTimeout(() => {
          console.log("🔄 Refreshing notifications to confirm state...");
          fetchNotifications();
          fetchUnreadCount();
        }, 1000);
      } else {
        console.error("❌ Failed to mark all as read:", data);
      }
    } catch (error) {
      console.error("❌ Error marking all as read:", error);
    }
  };

  // Initial load and polling
  useEffect(() => {
    console.log("⚙️ AdminDashboard mounted, starting notification polling");
    console.log("🔄 Initial data fetch...");
    fetchUnreadCount();
    fetchNotifications();
    fetchRecentChats();

    // Poll for new notifications every 10 seconds
    const interval = setInterval(() => {
      console.log("⏰ Polling for notifications...");
      fetchUnreadCount();
      fetchNotifications(); // Also refresh notifications
      fetchRecentChats(); // Also refresh chats
    }, 10000);

    return () => {
      console.log("🛑 AdminDashboard unmounted, clearing polling interval");
      clearInterval(interval);
    };
  }, []);

  const toggleNotifications = async () => {
    console.log("🔔 Toggle notifications, current state:", showNotifications);
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      // Fetch fresh notifications when opening
      console.log("📬 Fetching fresh notifications on dropdown open");
      await fetchNotifications();
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  React.useEffect(() => {
    // Hide navbar and footer
    const navbar = document.querySelector("header");
    const footer = document.querySelector("footer");

    if (navbar) navbar.classList.add("hidden-navbar");
    if (footer) footer.classList.add("hidden-footer");

    return () => {
      // Restore on unmount
      if (navbar) navbar.classList.remove("hidden-navbar");
      if (footer) footer.classList.remove("hidden-footer");
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/85 to-slate-950/95" />

      <header className="relative z-20 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src="/img/logo white.png"
              alt="GrowED KDU"
              className="h-10 w-auto drop-shadow-xl"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-2xl font-semibold text-white">
                Administration control centre
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative z-50">
              <button
                onClick={toggleNotifications}
                className="relative inline-flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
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

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-96 bg-slate-800 rounded-lg border border-white/10 shadow-2xl max-h-[500px] overflow-y-auto">
                  <div className="sticky top-0 p-4 border-b border-white/10 bg-slate-800 flex justify-between items-center">
                    <h3 className="text-white font-semibold text-sm">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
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
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-4 cursor-pointer transition ${
                            (notif.is_read === 0 || notif.status === 'PENDING' || notif.status === 'DELIVERED')
                              ? "bg-indigo-500/20 hover:bg-indigo-500/30"
                              : "bg-transparent hover:bg-white/5"
                          }`}
                          onClick={() => {
                            console.log(`🖱️ Clicked notification ${notif.id}:`, {
                              id: notif.id,
                              title: notif.title,
                              status: notif.status,
                              is_read: notif.is_read,
                              isUnread: notif.is_read === 0 || notif.status === 'PENDING' || notif.status === 'DELIVERED'
                            });
                            
                            const isUnread = notif.is_read === 0 || notif.status === 'PENDING' || notif.status === 'DELIVERED';
                            
                            if (isUnread) {
                              console.log(`📝 Marking notification ${notif.id} as read...`);
                              markAsRead(notif.id);
                            } else {
                              console.log(`🗑️ Notification ${notif.id} already read, removing from UI`);
                              // If already read, just remove it from the list (no API call needed)
                              setNotifications(prev => {
                                const newNotifications = prev.filter(n => n.id !== notif.id);
                                console.log(`🗑️ Removed read notification ${notif.id}. Remaining:`, newNotifications.length);
                                return newNotifications;
                              });
                            }
                          }}
                        >
                          <div className="flex items-start gap-3">
                            {(notif.is_read === 0 || notif.status === 'PENDING' || notif.status === 'DELIVERED') && (
                              <div className="mt-1.5 h-2 w-2 rounded-full bg-red-500 flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-semibold break-words">
                                {notif.title}
                              </p>
                              <p className="text-white/70 text-xs mt-2 break-words whitespace-pre-wrap">
                                {notif.message}
                              </p>
                              <p className="text-white/40 text-xs mt-2">
                                {new Date(
                                  notif.created_at
                                ).toLocaleDateString()}{" "}
                                {new Date(notif.created_at).toLocaleTimeString(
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
            </div>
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
        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr] items-stretch">
          {/* Left Box */}
          <div className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-white/10 p-8 backdrop-blur-xl h-full">
              <header className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                    Quick Actions
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    Admin Tools
                  </h3>
                </div>
                <img
                  src="/img/logo white.png"
                  alt=""
                  className="h-10 w-auto opacity-90"
                />
              </header>

              <nav className="mt-6 grid gap-3">
                {quickLinks.map((link) => (
                  <Link
                    key={link.title}
                    to={link.href === "/profile" ? "/admin/profile" : link.href}
                    className="group flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/80 transition-all hover:bg-white/10 hover:border-white/20 hover:shadow-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                      <span className="font-medium">{link.title}</span>
                    </div>
                    <span className="text-xs text-white/60">
                      {link.subtitle}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Right Box */}
          <div className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-6 backdrop-blur-xl h-full">
              <header className="mb-6 flex items-center gap-3">
                <div className="relative">
                  <img
                    src="/img/logo plain.png"
                    alt=""
                    className="h-10 w-10 rounded-full bg-white/90 p-1"
                  />
                  <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-400 animate-pulse border-2 border-slate-900" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    Live Conversations
                  </h3>
                  <p className="text-xs text-white/60">
                    Recent student messages
                  </p>
                </div>
              </header>

              <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
                {recentChats.length === 0 ? (
                  <div className="p-6 text-center text-white/50 text-sm bg-black/20 rounded-2xl">
                    <div className="mb-2 text-2xl opacity-50">💬</div>
                    No recent conversations
                  </div>
                ) : (
                  recentChats.map((chat) => (
                    <div
                      key={chat.id}
                      className="group rounded-2xl border border-white/10 bg-black/30 p-4 cursor-pointer transition-all hover:bg-white/10 hover:border-white/20 hover:shadow-lg relative"
                      onClick={() => navigate(`/admin/chats?chatId=${chat.id}`)}
                    >
                      {chat.unreadCount > 0 && (
                        <div className="absolute top-3 right-3 flex items-center gap-1">
                          <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                          <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-bold text-white">
                            {chat.unreadCount}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-xs font-bold">
                          {chat.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {chat.studentName}
                          </p>
                          <p className="text-xs text-white/60">
                            {new Date(chat.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-white/70 line-clamp-2">
                        {chat.lastMessage || "No messages yet"}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <Link
                to="/admin/chats"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-300 hover:text-orange-200 transition-colors group"
              >
                <span>View all conversations</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.6}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 12h14M12 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
