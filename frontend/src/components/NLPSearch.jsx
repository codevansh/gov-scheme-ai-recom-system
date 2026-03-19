import { useState } from 'react';
import { API_BASE } from '../config/api';
import { useEffect } from 'react';

export default function NLPSearch({ onResults }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [justification, setJustification] = useState('');
  const token = localStorage.getItem('auth-token');

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const search = async () => {
    if (!query.trim()) {
      setError('Please enter your need');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/vtps/ai/nlp-recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': token,
        },
        body: JSON.stringify({ query: query.trim() }),
      });

      const data = await res.json();

      if (data.success) {
        onResults(data.results);
        setJustification(data.justification || '');
      } else {
        setError(data.message || 'Search failed');
      }
    } catch (err) {
      setError('Network error. Check if Python AI service is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      search();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="group relative bg-linear-to-r from-purple-500 to-indigo-600 p-1 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-300">
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6">
          <div className="flex gap-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe your need in natural language... (e.g., 'I need farming help for crops')"
              className="flex-1 px-5 py-4 text-lg bg-linear-to-r from-gray-50 to-white/50 border border-purple-200 rounded-xl focus:ring-4 ring-purple-100/50 focus:border-purple-300 outline-none transition-all duration-200 placeholder-gray-500 font-medium"
              disabled={loading}
            />
            <button
              onClick={search}
              disabled={loading || !query.trim()}
              className="px-6 py-3 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-base rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Searching...
                </>
              ) : (
                '🤖 Ask AI'
              )}
            </button>
          </div>

          {justification && (
            <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <p className="text-sm font-medium text-emerald-800">
                ✨ AI Reasoning: {justification}
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl animate-pulse">
              <p className="text-sm font-medium text-red-800">
                ⚠️ {error}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}