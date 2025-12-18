import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resourceApi } from '../utils/api';
import { getUserInfo } from '../utils/auth';
import './ResourcesUpload.css';

export default function ResourcesUpload() {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    sentences: '',
    visibility: 'public',
    studentId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchResources();
    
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

  const fetchResources = async () => {
    try {
      const response = await resourceApi.getResources({ is_active: true });
      if (response.ok) {
        const data = await response.json();
        setResources(data || []);
      } else {
        console.error('Failed to fetch resources:', response.status);
      }
    } catch (error) {
      console.error('Error fetching resources:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear messages when user starts typing
    if (error || success) {
      setError('');
      setSuccess('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Get user info for created_by field
      const userInfo = getUserInfo();
      
      // Prepare resource data
      const resourceData = {
        title: formData.title,
        description: formData.sentences, // Store sentences as description
        category: 'General', // Default category
        resource_type: 'DOCUMENT', // Default type
        tags: '', // No tags for simplified version
        is_public: formData.visibility === 'public',
        content: formData.sentences, // Store sentences as content
        assigned_student_id: formData.visibility === 'specific' ? formData.studentId : null
      };

      const response = await resourceApi.createResource(resourceData);
      
      if (response.ok) {
        const result = await response.json();
        setSuccess('Resource uploaded successfully!');
        
        // Reset form
        setFormData({
          title: '',
          sentences: '',
          visibility: 'public',
          studentId: '',
        });
        
        // Refresh resources list
        fetchResources();
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to upload resource');
      }
    } catch (error) {
      console.error('Error uploading resource:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) {
      return;
    }

    try {
      const response = await resourceApi.deleteResource(id);
      if (response.ok) {
        setSuccess('Resource deleted successfully!');
        fetchResources();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to delete resource');
      }
    } catch (error) {
      console.error('Error deleting resource:', error);
      setError('Network error. Please try again.');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <img
        src="/img/login-bg.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-900/50 to-slate-950/55" />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <img src="/img/logo white.png" alt="GrowED KDU" className="h-9 w-auto drop-shadow-xl" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/60">
                GrowED KDU
              </p>
              <h1 className="text-xl font-semibold text-white">Self-help Resources</h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/counsellor/dashboard')}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white/70 hover:bg-white/20 transition-colors"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
          {/* Upload Form */}
          <section className="relative overflow-hidden rounded-[20px] sm:rounded-[28px] border border-white/10 bg-white/10 p-4 sm:p-8 backdrop-blur-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/8" />
            <div className="relative z-10 space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-white">Upload New Resource</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Share helpful materials with students
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                    Resource Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Stress Management Guide"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="sentences" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                    Sentences (one per line)
                  </label>
                  <textarea
                    id="sentences"
                    name="sentences"
                    value={formData.sentences}
                    onChange={handleInputChange}
                    placeholder="Enter each sentence on a new line..."
                    rows="6"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                    Visibility
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="visibility"
                        value="public"
                        checked={formData.visibility === 'public'}
                        onChange={handleInputChange}
                        className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500/30"
                      />
                      <span className="text-sm text-slate-300">Public (All students can see)</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="visibility"
                        value="specific"
                        checked={formData.visibility === 'specific'}
                        onChange={handleInputChange}
                        className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500/30"
                      />
                      <span className="text-sm text-slate-300">Specific student</span>
                    </label>
                    {formData.visibility === 'specific' && (
                      <input
                        type="text"
                        name="studentId"
                        value={formData.studentId}
                        onChange={handleInputChange}
                        placeholder="Enter student ID"
                        className="ml-7 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      />
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !formData.title}
                  className="w-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Uploading...' : 'Upload Resource'}
                </button>

                {/* Messages */}
                {error && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">
                    {success}
                  </div>
                )}
              </form>
            </div>
          </section>

          {/* Resources List */}
          <section className="relative overflow-hidden rounded-[20px] sm:rounded-[28px] border border-white/10 bg-white/10 p-4 sm:p-8 backdrop-blur-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/8" />
            <div className="relative z-10">
              <h2 className="text-xl sm:text-2xl font-semibold text-white mb-4 sm:mb-6">Uploaded Resources</h2>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {resources.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-slate-400">No resources uploaded yet</div>
                    <div className="text-sm text-slate-500 mt-2">Upload your first resource to get started</div>
                  </div>
                ) : (
                  resources.map(resource => (
                    <div key={resource.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-2">{resource.title}</h3>
                          <div className="text-sm text-slate-300 whitespace-pre-line line-clamp-3">
                            {resource.description || resource.content}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              {resource.is_public ? '🌍 Public' : '👤 Private'}
                            </span>
                            <span>{new Date(resource.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDelete(resource.id)}
                          className="ml-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
