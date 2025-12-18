import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { logout } from '../utils/auth.js';
import './AdminChats.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4001/api/chat';

export default function AdminChats() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const endRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const messageCache = useRef(new Map()); // Cache messages by chat ID
  const autoRefreshInterval = useRef(null);
  const initialLoadCompleted = useRef(false);

  // Auto-scroll to bottom when new messages arrive (oldest first display)
  useEffect(() => {
    if (activeChat?.messages && messagesContainerRef.current) {
      // Scroll to bottom to show newest message
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [activeChat?.messages]);

  // 12-second auto-refresh
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const refreshData = async () => {
      setRefreshing(true);
      await fetchChats();
      
      // Refresh messages for active chat if exists
      if (activeChat?.id) {
        await fetchMessages(activeChat.id, true); // Pass true to skip loading state
      }
      
      setRefreshing(false);
    };

    // Set up interval for 12 seconds
    autoRefreshInterval.current = setInterval(refreshData, 12000);

    return () => {
      if (autoRefreshInterval.current) {
        clearInterval(autoRefreshInterval.current);
      }
    };
  }, [autoRefreshEnabled, activeChat?.id]);

  // Fetch all chats
  useEffect(() => {
    const initialFetch = async () => {
      setLoading(true);
      await fetchChats();
      initialLoadCompleted.current = true;
      setLoading(false);
    };
    
    initialFetch();
  }, []);

  // Handle chatId from URL and auto-scroll
  useEffect(() => {
    const chatId = searchParams.get('chatId');
    if (chatId && chats.length > 0) {
      const chat = chats.find(c => c.id === parseInt(chatId));
      if (chat) {
        handleChatSelect(chat);
        // Auto-scroll to selected chat in sidebar
        setTimeout(() => {
          const chatElement = document.querySelector(`[data-chat-id="${chatId}"]`);
          if (chatElement) {
            chatElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 100);
      }
    }
  }, [searchParams, chats]);

  // Handle chat selection
  const handleChatSelect = (chat) => {
    // Set active chat with cached messages if available
    const cachedMessages = messageCache.current.get(chat.id);
    setActiveChat({
      ...chat,
      messages: cachedMessages || null
    });
  };

  // Fetch messages when active chat changes (only if messages haven't been loaded)
  useEffect(() => {
    if (activeChat && activeChat.id && !activeChat.messages) {
      fetchMessages(activeChat.id);
    }
  }, [activeChat?.id]);

  
  const fetchChats = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/chats`);
      const data = await response.json();
      
      if (data.success) {
        // Transform API data to component format
        const transformedChats = data.data.map(chat => ({
          id: chat.id,
          name: chat.display_name || chat.user_email || 'Anonymous Student',
          email: chat.email || chat.user_email,
          faculty: chat.faculty,
          unread: chat.unread_count > 0,
          lastMessage: chat.last_message || 'No messages yet',
          timestamp: new Date(chat.last_message_at || chat.updated_at || chat.created_at),
          unreadCount: chat.unread_count || 0,
          status: chat.status || 'active'
        }));
        
        // Sort chats: unread chats first, then by most recent message
        transformedChats.sort((a, b) => {
          // Unread chats always come first
          if (a.unread && !b.unread) return -1;
          if (!a.unread && b.unread) return 1;
          
          // Then sort by timestamp (newest first)
          return b.timestamp.getTime() - a.timestamp.getTime();
        });
        
        // Optimized update: only update if chats actually changed
        setChats(prevChats => {
          // Quick check for changes
          if (prevChats.length !== transformedChats.length) {
            return transformedChats;
          }
          
          // Check for any differences and find the most recently updated chat
          let hasChanges = false;
          let latestUpdatedChatId = null;
          let latestUpdateTime = 0;
          
          transformedChats.forEach((chat, index) => {
            const prevChat = prevChats[index];
            
            if (!prevChat || 
                chat.unread !== prevChat.unread ||
                chat.lastMessage !== prevChat.lastMessage ||
                chat.timestamp.getTime() !== prevChat.timestamp.getTime()) {
              hasChanges = true;
              
              // Track the most recently updated chat
              if (chat.timestamp.getTime() > latestUpdateTime) {
                latestUpdateTime = chat.timestamp.getTime();
                latestUpdatedChatId = chat.id;
              }
            }
          });
          
          if (hasChanges) {
            // If we have a latest updated chat, ensure it's at the top
            if (latestUpdatedChatId) {
              const sortedChats = [...transformedChats].sort((a, b) => {
                // Latest updated chat always comes first
                if (a.id === latestUpdatedChatId) return -1;
                if (b.id === latestUpdatedChatId) return 1;
                
                // Then apply normal sorting (unread first, then by timestamp)
                if (a.unread && !b.unread) return -1;
                if (!a.unread && b.unread) return 1;
                return b.timestamp.getTime() - a.timestamp.getTime();
              });
              return sortedChats;
            }
            return transformedChats;
          }
          
          return prevChats;
        });
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  }, []);

  const fetchMessages = useCallback(async (chatId, skipLoading = false) => {
    if (loadingMessages && !skipLoading) return; // Prevent multiple calls
    
    // Check cache first
    if (messageCache.current.has(chatId) && !skipLoading) {
      const cachedMessages = messageCache.current.get(chatId);
      setActiveChat(prev => ({
        ...prev,
        messages: cachedMessages
      }));
      return;
    }
    
    try {
      if (!skipLoading) {
        setLoadingMessages(true);
      }
      const response = await fetch(`${API_BASE}/chats/${chatId}/messages`);
      const data = await response.json();
      
      if (data.success) {
        // Transform messages to component format and sort by timestamp (oldest first for correct order)
        const transformedMessages = data.data
          .map(msg => ({
            id: msg.id,
            text: msg.message_content,
            sender: msg.sender_type === 'ADMIN' ? 'admin' : 'user',
            timestamp: new Date(msg.sent_at || msg.created_at || msg.message_time),
            sentAt: msg.sent_at,
            createdAt: msg.created_at,
            messageTime: msg.message_time
          }))
          .sort((a, b) => {
            // Sort by timestamp ascending (oldest first)
            const timeA = a.timestamp ? a.timestamp.getTime() : 0;
            const timeB = b.timestamp ? b.timestamp.getTime() : 0;
            return timeA - timeB;
          });
        
        // Cache the messages
        messageCache.current.set(chatId, transformedMessages);
        
        setActiveChat(prev => ({
          ...prev,
          messages: transformedMessages
        }));
        
        // Update chat in list to mark as read
        setChats(prev => prev.map(chat => 
          chat.id === chatId ? { ...chat, unread: false } : chat
        ));
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      if (!skipLoading) {
        setLoadingMessages(false);
      }
    }
  }, [loadingMessages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !activeChat) return;

    try {
      const response = await fetch(`${API_BASE}/chats/${activeChat.id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Add new message to active chat with proper timestamp
        const newMessage = {
          id: data.data.id,
          text: data.data.message_content,
          sender: 'admin',
          timestamp: new Date(data.data.sent_at || data.data.created_at),
          sentAt: data.data.sent_at,
          createdAt: data.data.created_at
        };
        
        // Update cache with new message and sort by timestamp (oldest first)
        const currentMessages = messageCache.current.get(activeChat.id) || [];
        const updatedMessages = [...currentMessages, newMessage].sort((a, b) => {
          const timeA = a.timestamp ? a.timestamp.getTime() : 0;
          const timeB = b.timestamp ? b.timestamp.getTime() : 0;
          return timeA - timeB;
        });
        messageCache.current.set(activeChat.id, updatedMessages);
        
        setActiveChat(prev => ({
          ...prev,
          messages: updatedMessages
        }));
        
        // Move this chat to top of the list immediately
        setChats(prev => {
          const chatIndex = prev.findIndex(chat => chat.id === activeChat.id);
          if (chatIndex > -1) {
            const updatedChats = [...prev];
            const [movedChat] = updatedChats.splice(chatIndex, 1);
            // Update the timestamp to reflect the new message
            movedChat.timestamp = newMessage.timestamp;
            movedChat.lastMessage = newMessage.text;
            updatedChats.unshift(movedChat);
            return updatedChats;
          }
          return prev;
        });
        
        setMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  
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
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/92 via-slate-900/90 to-slate-950/96" />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img src="/img/logo white.png" alt="GrowED KDU" className="h-9 w-auto drop-shadow-xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-xl font-semibold text-white">Talk to admin</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center justify-center size-10 rounded-full border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
              title="Back to dashboard"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/50 bg-rose-500/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.28em] text-rose-300 hover:bg-rose-500/20 transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-8">
        <div className="grid h-[75vh] gap-4 rounded-[32px] border border-white/10 bg-white/10 p-4 backdrop-blur-xl lg:grid-cols-[0.92fr_1.4fr]">
          <aside className="flex flex-col rounded-[28px] border border-white/10 bg-black/30">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
                Inbox
              </h2>
              <div className="flex items-center gap-2">
                {refreshing && (
                  <div className="flex items-center gap-1 text-[0.6rem] text-green-400">
                    <div className="size-1.5 animate-pulse rounded-full bg-green-400"></div>
                    <span>Refreshing...</span>
                  </div>
                )}
                <button
                  onClick={async () => {
                    // Prevent manual refresh if auto-refresh is already running
                    if (refreshing) return;
                    
                    setRefreshing(true);
                    
                    // Refresh chat list
                    await fetchChats();
                    
                    // Refresh active chat messages if there's an active chat
                    if (activeChat?.id) {
                      await fetchMessages(activeChat.id, true); // Skip loading state for smooth UX
                    }
                    
                    // Optional: Add a subtle refresh animation to the page
                    const mainElement = document.querySelector('main');
                    if (mainElement) {
                      mainElement.style.opacity = '0.95';
                      setTimeout(() => {
                        mainElement.style.opacity = '1';
                      }, 200);
                    }
                    
                    setRefreshing(false);
                  }}
                  disabled={refreshing}
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[0.6rem] font-medium transition-all ${
                    refreshing
                      ? 'border-green-500/30 bg-green-500/10 text-green-400'
                      : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                  title="Refresh inbox and messages (manual)"
                >
                  <svg 
                    className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor" 
                    strokeWidth={2}
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                    />
                  </svg>
                  <span>Refresh</span>
                </button>
                <span className="rounded-full bg-orange-400/30 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-orange-200">
                  {chats.filter((chat) => chat.unread).length} new
                </span>
                <button
                  onClick={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
                  className={`text-[0.6rem] px-2 py-1 rounded transition ${
                    autoRefreshEnabled 
                      ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                      : 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30'
                  }`}
                  title={autoRefreshEnabled ? 'Disable auto-refresh' : 'Enable auto-refresh'}
                >
                  {autoRefreshEnabled ? 'Auto' : 'Manual'}
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto px-3 py-4 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent" 
                 style={{ maxHeight: 'calc(75vh - 120px)' }}>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-xs text-white/50">Loading conversations...</div>
                </div>
              ) : chats.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-xs text-white/50">No conversations yet</div>
                </div>
              ) : (
                chats.map((chat) => (
                <button
                  key={chat.id}
                  data-chat-id={chat.id}
                  onClick={() => handleChatSelect(chat)}
                  className={`group flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left transition ${
                    activeChat?.id === chat.id ? 'bg-white/15' : 'hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="inline-flex size-10 items-center justify-center rounded-full bg-indigo-500/30 text-sm font-semibold text-white">
                      {chat.name.slice(0, 1)}
                    </div>
                    <div className="text-xs text-white/80">
                      <p className="font-medium">{chat.name}</p>
                      <p className="text-[0.65rem] text-white/60">
                        {chat.lastMessage?.slice(0, 32)}…
                      </p>
                    </div>
                  </div>
                  {chat.unread && (
                    <span className="inline-flex size-2 rounded-full bg-orange-400 group-hover:bg-orange-300" />
                  )}
                </button>
              ))
              )}
            </div>
          </aside>

          <section className="flex flex-col rounded-[28px] border border-white/10 bg-black/25">
            {activeChat ? (
              <>
                <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex size-10 items-center justify-center rounded-full bg-indigo-500/30 text-sm font-semibold text-white">
                      {activeChat.name.slice(0, 1)}
                    </div>
                    <div className="text-xs text-white/80">
                      <p className="font-semibold">Student chat</p>
                      <p className="text-[0.65rem] text-white/60">Anonymous via GrowED portal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => fetchMessages(activeChat.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.28em] text-white/70 hover:bg-white/20 transition"
                      title="Refresh messages"
                    >
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Refresh
                    </button>
                    <button className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.28em] text-white/70 hover:bg-white/20">
                      Archive
                    </button>
                  </div>
                </header>

                <div 
                  ref={messagesContainerRef}
                  className="flex-1 space-y-4 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent" 
                  style={{ 
                    maxHeight: 'calc(75vh - 200px)',
                    scrollBehavior: 'smooth'
                  }}
                >
                  {console.log('Active Chat Messages:', activeChat?.messages)} {/* Debug log */}
                  {loadingMessages ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <div className="size-2 animate-pulse rounded-full bg-orange-400"></div>
                        <span>Loading messages...</span>
                      </div>
                    </div>
                  ) : !activeChat?.messages || activeChat.messages.length === 0 ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-xs text-white/50">No messages in this conversation yet</div>
                    </div>
                  ) : (
                    activeChat.messages.map((msg, index) => {
                      // Format timestamp for display
                      const formatTime = (timestamp) => {
                        if (!timestamp) return '';
                        try {
                          // Parse the timestamp and convert to local time
                          const utcTime = new Date(timestamp);
                          // Convert to local browser time
                          return utcTime.toLocaleTimeString(undefined, { 
                            hour: '2-digit', 
                            minute: '2-digit',
                            hour12: false 
                          });
                        } catch (e) {
                          console.error('Time formatting error:', e);
                          return '';
                        }
                      };
                      
                      return (
                        <div
                          key={msg.id}
                          className={`flex w-full ${
                            msg.sender === 'admin' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div className="flex flex-col max-w-[90%] min-w-[200px]">
                            <div
                              className={`message-bubble rounded-2xl px-4 py-3 text-sm leading-relaxed transition-all duration-200 whitespace-pre-wrap break-words ${
                                msg.sender === 'admin'
                                  ? 'bg-orange-500 text-white shadow-[0_12px_40px_rgba(255,106,45,0.25)]'
                                  : 'bg-indigo-500/30 text-white'
                              }`}
                            >
                              <p className="break-words">{msg.text || 'No text content'}</p>
                            </div>
                            <span className="text-[0.6rem] text-white/50 mt-1 px-1">
                              {formatTime(msg.timestamp)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <form onSubmit={sendMessage} className="border-t border-white/10 bg-black/40 px-5 py-4">
                  <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Type your message…"
                      className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!message.trim()}
                      className="inline-flex size-10 items-center justify-center rounded-full bg-orange-500 text-white shadow-[0_10px_30px_rgba(255,132,67,0.35)] transition hover:bg-orange-400 disabled:opacity-50"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 text-sm text-white/60">
                <img src="/img/admin-chat.svg" alt="" className="h-16 w-16 opacity-70" />
                <p>Select a student to start messaging.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}