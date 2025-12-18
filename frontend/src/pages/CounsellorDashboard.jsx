﻿﻿import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { appointmentApi, counsellorNotificationApi } from "../utils/api";
import { getUserInfo, logout } from "../utils/auth";
import "./CounsellorDashboard.css";

const resourceLinks = [
  {
    title: "My profile",
    href: "/counsellor/profile",
  },
];

export default function CounsellorDashboard() {
  const navigate = useNavigate();
  const [view, setView] = useState("overview");
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const userInfo = getUserInfo();
      if (!userInfo || !userInfo.id) return;

      // Get unread count
      const unreadResponse = await counsellorNotificationApi.getUnreadCount(userInfo.id);
      if (unreadResponse.ok) {
        const unreadData = await unreadResponse.json();
        setUnreadCount(unreadData.unreadCount || 0);
      }

      // Get recent notifications
      const notificationsResponse = await counsellorNotificationApi.getRecentNotifications(userInfo.id, 5);
      if (notificationsResponse.ok) {
        const notificationsData = await notificationsResponse.json();
        setNotifications(notificationsData.notifications || []);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      await counsellorNotificationApi.markAsRead(notificationId);
      fetchNotifications(); // Refresh notifications
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const userInfo = getUserInfo();
      if (!userInfo || !userInfo.id) return;
      
      await counsellorNotificationApi.markAllAsRead(userInfo.id);
      fetchNotifications(); // Refresh notifications
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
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
          !event.target.closest('.fixed.top-20')) {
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
          className="fixed top-20 left-1/2 transform -translate-x-1/2 w-96 bg-slate-800/60 backdrop-blur-lg rounded-xl border border-white/10 shadow-xl max-h-[500px] overflow-y-auto"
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
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src="/img/logo white.png"
              alt="GrowED KDU"
              className="h-9 w-auto drop-shadow-xl"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-xl font-semibold text-white">
                Counsellor wellbeing hub
              </h1>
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
            <div>
              {resourceLinks.map((link) => (
                <a
                  key={link.title}
                  href={
                    link.href === "/profile" ? "/counsellor/profile" : link.href
                  }
                  className="border border-white/10 bg-white/10 rounded-2xl px-4 py-2 text-xs font-medium uppercase tracking-[0.28em] text-white hover:bg-white/20 transition-colors"
                >
                  <span className="font-medium">{link.title}</span>
                  <span className="text-xs text-white/60">
                    {link.description}
                  </span>
                </a>
              ))}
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

      <main className="relative z-10 mx-auto w-full max-w-5xl px-6 py-12">
        {view === "overview" ? (
          <div className="space-y-10">
            <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <aside className="flex flex-col gap-6"></aside>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-8 backdrop-blur-xl">
                <div className="flex flex-col gap-4 text-center">
                  <h3 className="text-2xl font-semibold text-white">
                    Appointments
                  </h3>
                  <div className="mx-auto rounded-3xl border border-white/10 bg-white/5 p-6">
                    <img
                      src="/img/admin-chat.svg"
                      alt="Appointments illustration"
                      className="h-24 w-24"
                    />
                  </div>
                  <p className="text-sm text-white/70">
                    View scheduled sessions, approve requests, and hand off to
                    administrators with a single click.
                  </p>
                  <button
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/10 px-6 py-2 text-sm font-semibold text-white hover:bg-white/20"
                    onClick={() => setView("appointments")}
                  >
                    Manage appointments
                  </button>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-orange-500/70 via-amber-500/60 to-slate-900/70 p-8 text-center shadow-lg shadow-slate-900/50">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5" />
                <div className="relative z-10 flex flex-col items-center gap-4">
                  <h3 className="text-2xl font-semibold text-white">
                    Self-help resources
                  </h3>
                  <div className="mx-auto rounded-3xl border border-white/10 bg-white/10 p-6">
                    <img
                      src="/img/logo plain.png"
                      alt="Resources"
                      className="h-16 w-16"
                    />
                  </div>
                  <p className="text-sm text-white/80">
                    Upload coping guides, mindfulness sessions, or academic tips
                    for students to access on demand.
                  </p>
                  <button
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/10 px-6 py-2 text-sm font-semibold text-white hover:bg-white/20"
                    onClick={() =>
                      (window.location.href = "/counsellor/resources")
                    }
                  >
                    Upload new resource
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <AppointmentsPanel onBack={() => setView("overview")} onNotificationUpdate={fetchNotifications} />
        )}
      </main>
    </div>
  );
}

function AppointmentsPanel({ onBack, onNotificationUpdate }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const userInfo = getUserInfo();
      console.log("User info from getUserInfo:", userInfo);

      if (!userInfo || !userInfo.id) {
        console.error("No user ID found in user info");
        setLoading(false);
        return;
      }

      const response = await appointmentApi.getAppointments(userInfo.id);
      if (response.ok) {
        const data = await response.json();
        console.log("Appointments data received:", data);
        setAppointments(data || []); // Backend returns array directly
      } else {
        console.error("Failed to fetch appointments:", response.status);
      }
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      const response = await appointmentApi.updateAppointmentStatus(
        appointmentId,
        status
      );
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          fetchAppointments();
          // Refresh notifications when appointment status changes
          if (onNotificationUpdate) {
            onNotificationUpdate();
          }
          console.log(data.message);
        }
      } else {
        const errorData = await response.json();
        console.error("Failed to update appointment:", errorData.message);
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white hover:bg-white/20 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.6}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </button>
        <h2 className="text-lg font-semibold text-white">
          Student counselling services
        </h2>
        <span className="text-xs uppercase tracking-[0.35em] text-white/60">
          Today
        </span>
      </div>

      <div className="rounded-[32px] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
        {loading ? (
          <div className="flex justify-center px-4 py-12 text-sm text-white/70">
            Loading appointments…
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center gap-4 px-4 py-12 text-center text-sm text-white/70">
            <img
              src="/img/admin-chat.svg"
              alt=""
              className="h-16 w-16 opacity-80"
            />
            <p>
              No appointments yet. Check back after the next intake submission.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex size-12 items-center justify-center rounded-full bg-indigo-500/30 text-lg font-semibold text-white">
                    {(appointment.student_name || "S").slice(0, 1)}
                  </div>
                  <div className="space-y-1 text-sm text-white/80">
                    <p className="font-semibold text-white">
                      {`${appointment.student_name || ""} ${
                        appointment.student_last_name || ""
                      }`.trim() || "Unknown Student"}
                    </p>
                    <p className="text-xs text-white/60">
                      {appointment.user_id}
                    </p>
                    <p className="text-xs text-white/60">
                      {new Date(
                        appointment.appointment_date
                      ).toLocaleDateString()}{" "}
                      ·{" "}
                      {new Date(
                        `1970-01-01T${appointment.appointment_time}`
                      ).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-xs text-orange-200">
                      {appointment.reason || "No reason provided"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-4 py-1 text-xs font-semibold ${
                      appointment.status === "PENDING"
                        ? "badge-pending"
                        : appointment.status === "CONFIRMED"
                        ? "badge-approved"
                        : "badge-declined"
                    }`}
                  >
                    {appointment.status}
                  </span>
                  {appointment.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          updateAppointmentStatus(appointment.id, "CONFIRMED")
                        }
                        className="rounded-full bg-emerald-500/80 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          updateAppointmentStatus(appointment.id, "CANCELLED")
                        }
                        className="rounded-full bg-rose-500/80 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          onClick={() =>
            appointments
              .filter((a) => a.status === "PENDING")
              .forEach((appointment) =>
                updateAppointmentStatus(appointment.id, "CONFIRMED")
              )
          }
          className="rounded-full border border-emerald-400/40 bg-emerald-400/20 px-6 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200 hover:bg-emerald-400/30"
        >
          Approve all
        </button>
        <button
          onClick={() =>
            appointments
              .filter((a) => a.status === "PENDING")
              .forEach((appointment) =>
                updateAppointmentStatus(appointment.id, "CANCELLED")
              )
          }
          className="rounded-full border border-rose-400/40 bg-rose-400/20 px-6 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-rose-200 hover:bg-rose-400/30"
        >
          Decline all
        </button>
      </div>
    </section>
  );
}
