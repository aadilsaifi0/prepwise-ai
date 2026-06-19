'use client';

import { useState } from 'react';

interface StudyFormProps {
  onGenerate: (data: { subject: string; topics: string; examDate: string }) => void;
  loading: boolean;
}

export default function StudyForm({ onGenerate, loading }: StudyFormProps) {
  const [subject, setSubject] = useState('');
  const [topics, setTopics] = useState('');
  const [examDate, setExamDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !topics || !examDate) return alert('Please fill out all fields.');
    onGenerate({ subject, topics, examDate });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-md border border-gray-100 max-w-md mx-auto">
      <div>
        <label className="block text-sm font-medium text-gray-700">Subject</label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g., Data Structures, Physics"
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Topics to Cover</label>
        <textarea
          value={topics}
          onChange={(e) => setTopics(e.target.value)}
          placeholder="e.g., Trees, Graphs, Sorting algorithms"
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 h-24 text-black"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Exam Date</label>
        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-black"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white p-2 rounded-md font-medium hover:bg-blue-700 transition disabled:bg-gray-400"
      >
        {loading ? 'Generating Smart Plan...' : 'Generate AI Study Plan'}
      </button>
    </form>
  );
}