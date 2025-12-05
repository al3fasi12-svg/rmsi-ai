import React, { useState } from 'react';
import { X, Code, Terminal, Database, Cpu, Layers } from 'lucide-react';

interface Snippet {
  id: string;
  title: string;
  description: string;
  language: string;
  prompt: string;
}

const CATEGORIES = [
  { id: 'web', name: 'Web / React', icon: <Layers size={18} /> },
  { id: 'python', name: 'Python & Data', icon: <Terminal size={18} /> },
  { id: 'database', name: 'SQL & Backend', icon: <Database size={18} /> },
  { id: 'algo', name: 'Algorithms', icon: <Cpu size={18} /> },
];

const SNIPPETS: Record<string, Snippet[]> = {
  web: [
    { id: 'react-hook-fetch', title: 'Custom Fetch Hook', description: 'React hook for API data fetching with loading state', language: 'Typescript', prompt: 'Write a custom React hook named "useFetch" that handles GET requests, loading states, and errors using TypeScript.' },
    { id: 'tw-navbar', title: 'Responsive Navbar', description: 'Tailwind CSS navbar with mobile menu', language: 'HTML/React', prompt: 'Create a responsive navigation bar component using React and Tailwind CSS. It should have a logo, desktop links, and a mobile hamburger menu.' },
    { id: 'tw-grid', title: 'Bento Grid Layout', description: 'Modern CSS Grid layout for dashboard widgets', language: 'HTML/CSS', prompt: 'Create a "Bento Grid" style layout using Tailwind CSS grid. It should have cards of different sizes spanning columns and rows.' },
    { id: 'js-utils', title: 'Date Formatter', description: 'Utility function to format dates relative to now', language: 'JavaScript', prompt: 'Write a JavaScript utility function that formats a Date object into a relative string like "2 hours ago" or "Just now".' },
  ],
  python: [
    { id: 'py-pandas', title: 'Pandas CSV Analysis', description: 'Load CSV and show basic stats', language: 'Python', prompt: 'Write a Python script using Pandas to load a CSV file named "data.csv", clean missing values, and print summary statistics (mean, median) for numeric columns.' },
    { id: 'py-fastapi', title: 'FastAPI Starter', description: 'Basic API setup with one endpoint', language: 'Python', prompt: 'Write a basic boilerplate for a FastAPI application in Python. Include one GET endpoint that returns a JSON greeting and Swagger UI setup.' },
    { id: 'py-scrape', title: 'BeautifulSoup Scraper', description: 'Script to scrape titles from a webpage', language: 'Python', prompt: 'Write a Python script using requests and BeautifulSoup to fetch a webpage and extract all <h2> tag texts.' },
  ],
  database: [
    { id: 'sql-users', title: 'Users Table Schema', description: 'Standard user table with auth fields', language: 'SQL', prompt: 'Write a SQL CREATE TABLE statement for a "users" table. Include id (UUID), email (unique), password_hash, created_at, and last_login columns.' },
    { id: 'sql-join', title: 'Complex Join Query', description: 'Join 3 tables with aggregation', language: 'SQL', prompt: 'Write a SQL query to select customer names and their total order amount. Join "customers", "orders", and "order_items" tables.' },
    { id: 'mongo-schema', title: 'Mongoose Schema', description: 'MongoDB schema for a Blog Post', language: 'JavaScript', prompt: 'Define a Mongoose schema for a "BlogPost" in Node.js. Include title, body, author reference, tags array, and timestamps.' },
  ],
  algo: [
    { id: 'algo-binary', title: 'Binary Search', description: 'Efficient search in sorted array', language: 'Python', prompt: 'Implement the Binary Search algorithm in Python to find a target value in a sorted list. Explain the time complexity.' },
    { id: 'algo-sort', title: 'QuickSort', description: 'Divide and conquer sorting', language: 'JavaScript', prompt: 'Implement the QuickSort algorithm in JavaScript using recursion.' },
  ]
};

interface CodeSnippetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSnippet: (prompt: string) => void;
}

export const CodeSnippetsModal: React.FC<CodeSnippetsModalProps> = ({ isOpen, onClose, onSelectSnippet }) => {
  const [activeCategory, setActiveCategory] = useState('web');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <Code className="text-indigo-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">المقتطفات البرمجية</h2>
              <p className="text-sm text-gray-400">أكواد جاهزة ونماذج برمجية للاستخدام السريع</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Categories */}
          <div className="w-64 border-l border-gray-800 bg-gray-900/50 p-4 flex flex-col gap-2 overflow-y-auto">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-right ${
                  activeCategory === cat.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Content Grid */}
          <div className="flex-1 bg-black/20 p-6 overflow-y-auto custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SNIPPETS[activeCategory]?.map((snippet) => (
                <button
                  key={snippet.id}
                  onClick={() => onSelectSnippet(snippet.prompt)}
                  className="group flex flex-col items-start text-right p-5 bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50 hover:border-indigo-500/50 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="px-2 py-1 text-[10px] font-mono bg-indigo-500/10 text-indigo-300 rounded border border-indigo-500/20">
                      {snippet.language}
                    </span>
                    <Code size={16} className="text-gray-600 group-hover:text-indigo-400 transition-colors" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-indigo-200 transition-colors">
                    {snippet.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {snippet.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};