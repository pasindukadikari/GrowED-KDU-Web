import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studyMaterialApi } from '../utils/api';
import { getUserInfo } from '../utils/auth';
import './LecturerResources.css';

const LecturerResources = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    material_type: 'PDF',
    resource_url: '',
    file_size: '',
    is_downloadable: true,
    is_active: true
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const materialTypes = ['PDF', 'DOC', 'PPT', 'VIDEO', 'LINK', 'TEXT'];

  useEffect(() => {
    fetchMaterials();
    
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

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const response = await studyMaterialApi.getMyStudyMaterials();
      if (response.ok) {
        const data = await response.json();
        setMaterials(data);
      } else {
        setError('Failed to fetch study materials');
      }
    } catch (error) {
      setError('Error fetching study materials');
    } finally {
      setLoading(false);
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
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = editingMaterial 
        ? await studyMaterialApi.updateStudyMaterial(editingMaterial.id, formData)
        : await studyMaterialApi.createStudyMaterial(formData);

      if (response.ok) {
        const result = await response.json();
        setSuccess(editingMaterial ? 'Study material updated successfully!' : 'Study material created successfully!');
        
        // Reset form
        setFormData({
          title: '',
          description: '',
          material_type: 'PDF',
          resource_url: '',
          file_size: '',
          is_downloadable: true,
          is_active: true
        });
        setEditingMaterial(null);
        setShowCreateForm(false);
        
        // Refresh materials list
        fetchMaterials();
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to save study material');
      }
    } catch (error) {
      setError('Error saving study material');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (material) => {
    setEditingMaterial(material);
    setFormData({
      title: material.title,
      description: material.description || '',
      material_type: material.material_type,
      resource_url: material.resource_url,
      file_size: material.file_size || '',
      is_downloadable: material.is_downloadable === 1,
      is_active: material.is_active === 1
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this study material?')) {
      return;
    }

    try {
      const response = await studyMaterialApi.deleteStudyMaterial(id);
      if (response.ok) {
        setSuccess('Study material deleted successfully!');
        fetchMaterials();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to delete study material');
      }
    } catch (error) {
      setError('Error deleting study material');
    }
  };

  const handleCancel = () => {
    setEditingMaterial(null);
    setShowCreateForm(false);
    setFormData({
      title: '',
      description: '',
      material_type: 'PDF',
      resource_url: '',
      file_size: '',
      is_downloadable: true,
      is_active: true
    });
    setError('');
    setSuccess('');
  };

  const getTypeIcon = (type) => {
    const icons = {
      PDF: '📄',
      DOC: '📝',
      PPT: '📊',
      VIDEO: '🎥',
      LINK: '🔗',
      TEXT: '📃'
    };
    return icons[type] || '📄';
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
              <h1 className="text-xl font-semibold text-white">Study Materials</h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/lecturer/dashboard')}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-white/70 hover:bg-white/20 transition-colors"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-8">
          {/* Create/Edit Form */}
          <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/10" />
            <div className="absolute -left-12 top-0 h-24 w-24 rounded-full bg-emerald-500/30 blur-3xl" />
            <div className="absolute -right-12 bottom-0 h-24 w-24 rounded-full bg-sky-500/30 blur-3xl" />
            <div className="relative z-10 space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-white">
                  {editingMaterial ? 'Edit Study Material' : 'Add New Study Material'}
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  {editingMaterial ? 'Update your study material details' : 'Share learning materials with students'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                    Material Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Introduction to React"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="description" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Brief description of the study material..."
                    rows="3"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="material_type" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                      Material Type
                    </label>
                    <select
                      id="material_type"
                      name="material_type"
                      value={formData.material_type}
                      onChange={handleInputChange}
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    >
                      {materialTypes.map(type => (
                        <option key={type} value={type} className="bg-slate-800">{type}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="file_size" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                      File Size
                    </label>
                    <input
                      id="file_size"
                      type="text"
                      name="file_size"
                      value={formData.file_size}
                      onChange={handleInputChange}
                      placeholder="e.g., 2.5 MB"
                      className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="resource_url" className="block text-xs font-semibold uppercase tracking-[0.28em] text-white/60 mb-2">
                    Resource URL
                  </label>
                  <input
                    id="resource_url"
                    type="url"
                    name="resource_url"
                    value={formData.resource_url}
                    onChange={handleInputChange}
                    placeholder="https://example.com/resource"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="is_downloadable"
                      checked={formData.is_downloadable}
                      onChange={handleInputChange}
                      className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500/30"
                    />
                    <span className="text-sm text-slate-300">Downloadable by students</span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                      className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500/30"
                    />
                    <span className="text-sm text-slate-300">Active (visible to students)</span>
                  </label>
                </div>

                <div className="flex gap-3">
                  {editingMaterial && (
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="flex-1 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting || !formData.title || !formData.resource_url}
                    className="flex-1 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (editingMaterial ? 'Updating...' : 'Creating...') : (editingMaterial ? 'Update Material' : 'Create Material')}
                  </button>
                </div>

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

          {/* Materials List */}
          <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-6 backdrop-blur-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/10" />
            <div className="absolute -left-12 top-0 h-24 w-24 rounded-full bg-emerald-500/30 blur-3xl" />
            <div className="absolute -right-12 bottom-0 h-24 w-24 rounded-full bg-sky-500/30 blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-xl sm:text-2xl font-semibold text-white mb-4 sm:mb-6">Your Study Materials</h2>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="text-center py-8">
                    <div className="text-slate-400">Loading study materials...</div>
                  </div>
                ) : materials.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-slate-400">No study materials uploaded yet</div>
                    <div className="text-sm text-slate-500 mt-2">Create your first study material to get started</div>
                  </div>
                ) : (
                  materials.map(material => (
                    <div key={material.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg">{getTypeIcon(material.material_type)}</span>
                            <h3 className="font-semibold text-white">{material.title}</h3>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              material.is_active 
                                ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}>
                              {material.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          {material.description && (
                            <p className="text-sm text-slate-300 mb-2 line-clamp-2">{material.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-slate-400">
                            <span className="flex items-center gap-1">
                              {material.material_type}
                            </span>
                            {material.file_size && <span>{material.file_size}</span>}
                            <span>{material.download_count} downloads</span>
                            <span>{new Date(material.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <a
                            href={material.resource_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                          >
                            View
                          </a>
                          <button
                            onClick={() => handleEdit(material)}
                            className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-300 hover:bg-blue-500/20 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(material.id)}
                            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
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
};

export default LecturerResources;
