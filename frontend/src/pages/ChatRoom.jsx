import React, { useState } from 'react';

const starterMessages = [
  {
    id: 1,
    from: 'admin',
    text: 'Hi there! How can we help you today?',
    time: '09:30',
  },
  {
    id: 2,
    from: 'student',
    text: 'I need to double-check my attendance status for Computing 2103.',
    time: '09:31',
  },
];

export default function ChatRoom() {
  const [messages, setMessages] = useState(starterMessages);
  const [input, setInput] = useState('');

  const sendMessage = (event) => {
    event.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), from: 'student', text: input.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setInput('');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/back2.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/92 via-slate-900/90 to-slate-950/96" />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-col gap-6 px-6 py-12">
        <header className="rounded-[32px] border border-white/10 bg-white/10 p-6 text-center backdrop-blur-xl">
          <img src="/img/logo white.png" alt="GrowED KDU" className="mx-auto h-12 w-auto" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
            GrowED KDU
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-white">Talk to admin</h1>
          <p className="mt-2 text-sm text-white/70">
            This lightweight chat mirrors the student-side view from the Figma talk-to-admin flow.
          </p>
        </header>

        <section className="flex h-[60vh] flex-col rounded-[32px] border border-white/10 bg-white/10 backdrop-blur-xl">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
            {messages.map((message) => (
              <div key={message.id} className={`flex w-full ${message.from === 'admin' ? 'justify-start' : 'justify-end'}`}>
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.from === 'admin'
                      ? 'bg-indigo-500/30 text-white'
                      : 'bg-orange-500 text-white shadow-[0_12px_40px_rgba(255,106,45,0.25)]'
                  }`}
                >
                  <p>{message.text}</p>
                  <p className="mt-2 text-[0.65rem] text-white/70">{message.time}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="border-t border-white/10 bg-black/40 px-5 py-4">
            <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type your message…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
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
        </section>
      </main>
    </div>
  );
}
