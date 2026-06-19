'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function Home() {
  const [input, setInput] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sidebarHistory, setSidebarHistory] = useState<any[]>([]);
  const [examDate, setExamDate] = useState(''); 
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    fetchHistoricalPlans();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const fetchHistoricalPlans = async () => {
    const { data, error } = await supabase
      .from('study_plans')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data) {
      setSidebarHistory(data);
    }
  };

  const handleClearHistory = async () => {
    const confirmDelete = confirm("Permanently clear all saved historical plans?");
    if (!confirmDelete) return;

    try {
      setLoading(true);
      
      const { error } = await supabase
        .from('study_plans')
        .delete()
        .neq('subject', 'WIPE_ALL_DATA_PERMANENTLY');
        
      if (error) throw error;
      
      setMessages([]);
      setSidebarHistory([]);
      alert("Database history cleared successfully!");
    } catch (err: any) {
      alert(`Database Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !subject.trim() || !examDate || loading) return;

    const userMessageContent = input;
    setInput('');
    setLoading(true);

    setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: userMessageContent }]);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, topics: userMessageContent, examDate }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setMessages((prev) => [...prev, { id: (Date.now() + 1).toString(), role: 'assistant', content: data.plan }]);

      await supabase.from('study_plans').insert([
        {
          subject: subject,
          topics: userMessageContent,
          exam_date: examDate,
          plan_content: data.plan,
        },
      ]);
      
      const { data: updatedData } = await supabase.from('study_plans').select('*').order('created_at', { ascending: true });
      if (updatedData) setSidebarHistory(updatedData);

    } catch (err: any) {
      alert(err.message || 'Error executing generation thread.');
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setInput('');
    setSubject('');
    setExamDate('');
  };

  return (
    <div className="w-screen h-screen flex bg-[#1a1a1a] text-[#d4d4d4] font-sans antialiased overflow-hidden">
      
      <aside className="w-60 bg-[#121212] h-full flex flex-col shrink-0 select-none border-r border-neutral-900/50">
        <div className="p-4 flex flex-col space-y-2">
          <span className="text-xs font-semibold text-neutral-400 tracking-widest uppercase mb-1">Workspace</span>
          
          <button
            onClick={startNewChat}
            className="w-full bg-[#222222] hover:bg-[#2a2a2a] border border-neutral-800 text-white text-xs font-medium py-2 px-3 rounded-xl transition text-center shadow-sm"
          >
            + New Chat
          </button>

          <button 
            onClick={handleClearHistory}
            className="w-full text-left text-neutral-500 hover:text-red-400 text-[11px] pt-1 transition text-center"
          >
            Clear History
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1 custom-scrollbar">
          <div className="text-[10px] font-bold text-neutral-600 uppercase tracking-wider mb-2 select-none">Recents</div>
          {sidebarHistory.slice().reverse().map((plan) => (
            <button 
              key={plan.id}
              onClick={() => {
                setMessages([
                  { id: `u-${plan.id}`, role: 'user', content: `Plan for ${plan.subject}. Topics: ${plan.topics}` },
                  { id: `a-${plan.id}`, role: 'assistant', content: plan.plan_content }
                ]);
              }}
              className="w-full text-left text-neutral-400 hover:text-white transition truncate text-xs block py-1.5 px-2 rounded-lg hover:bg-[#1a1a1a]"
            >
              • {plan.subject || 'Untitled'}
            </button>
          ))}
        </div>
      </aside>

      <div className="flex-1 h-full flex flex-col min-w-0 bg-[#1a1a1a]">
        
        <header className="px-8 py-4 flex items-center justify-between shrink-0 border-b border-neutral-900/30 bg-[#1a1a1a]">
          <span className="text-xs font-medium text-neutral-500 tracking-wide select-none">
            Research Workspace Panel
          </span>
        </header>

        {messages.length === 0 && !loading ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 pb-16">
            <div className="max-w-xl w-full space-y-4 text-center">
              <h1 className="text-2xl font-light text-white tracking-tight mb-2">PrepWise AI</h1>
              
              <form onSubmit={handleSendMessage} className="w-full flex flex-col space-y-3">
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter subject (e.g., Mathematics, Accounts...)"
                  className="w-full bg-[#222222] text-white rounded-xl px-5 py-2.5 text-xs border border-neutral-800 placeholder-neutral-600 focus:outline-none focus:border-neutral-700 transition"
                />

                <div className="w-full flex items-center space-x-2 bg-[#222222] rounded-xl px-5 py-2.5 border border-neutral-800">
                  <span className="text-[10px] uppercase tracking-wider text-neutral-500 font-semibold shrink-0 select-none">Exam Date:</span>
                  <input
                    type={examDate ? "date" : "text"}
                    placeholder="Select date..."
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    className="bg-transparent text-white text-xs w-full focus:outline-none cursor-pointer scheme-dark placeholder-neutral-600"
                  />
                </div>

                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Enter study topics..."
                    className="w-full bg-[#222222] text-white rounded-xl pl-5 pr-12 py-3.5 text-sm border border-neutral-800 placeholder-neutral-600 focus:outline-none focus:border-neutral-700 transition"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || !subject.trim() || !examDate}
                    className="absolute right-3 text-neutral-400 hover:text-white disabled:text-neutral-700 transition focus:outline-none"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-8 py-4 custom-scrollbar pb-36">
              <div className="max-w-2xl mx-auto w-full space-y-8">
                {messages.map((msg) => (
                  <div key={msg.id} className="w-full flex flex-col space-y-1">
                    <span className="text-[10px] font-medium tracking-wider text-neutral-500 uppercase select-none">
                      {msg.role === 'user' ? 'You' : 'Curriculum Spec'}
                    </span>
                    
                    <div className={`text-sm leading-relaxed ${msg.role === 'user' ? 'text-white font-medium' : 'text-neutral-300'}`}>
                      {msg.role === 'user' ? (
                        msg.content
                      ) : (
                        <div className="space-y-4">
                          <ReactMarkdown 
                            components={{
                              h1: ({node, ...props}) => <h1 className="text-base font-bold text-white mt-6 mb-1 tracking-tight" {...props} />,
                              h2: ({node, ...props}) => <h2 className="text-sm font-bold text-white mt-5 mb-1" {...props} />,
                              h3: ({node, ...props}) => <h3 className="text-xs font-bold text-white mt-4 mb-0.5" {...props} />,
                              p: ({node, ...props}) => <p className="text-neutral-300 leading-6 my-2" {...props} />,
                              ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1 my-2 text-neutral-400" {...props} />,
                              ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1.5 my-2 text-neutral-400" {...props} />,
                              li: ({node, ...props}) => <li className="pl-0.5" {...props} />,
                              strong: ({node, ...props}) => <strong className="font-semibold text-white" {...props} />,
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="text-xs text-neutral-500 italic animate-pulse">
                    Generating curriculum timeline checklist...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="p-4 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a] to-transparent shrink-0">
              <form onSubmit={handleSendMessage} className="max-w-2xl mx-auto relative flex items-center mb-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a follow up query regarding this setup..."
                  disabled={loading}
                  className="w-full bg-[#222222] text-white rounded-xl pl-5 pr-12 py-3 text-sm border border-neutral-800 placeholder-neutral-600 focus:outline-none focus:border-neutral-700 transition disabled:opacity-40"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="absolute right-3 text-neutral-400 hover:text-white disabled:text-neutral-700 transition focus:outline-none"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
                  </svg>
                </button>
              </form>
            </div>
          </>
        )}

      </div>
    </div>
  );
}