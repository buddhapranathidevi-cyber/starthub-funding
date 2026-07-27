import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const Profile = () => {
  const { id } = useParams();
  const { user: me, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const isOwnProfile = me && me._id === id;

  const load = async () => {
    setLoading(true);
    const { data } = await api.get(`/users/${id}`);
    setProfile(data.user);
    setForm({
      headline: data.user.headline || '',
      location: data.user.location || '',
      bio: data.user.bio || '',
      website: data.user.website || '',
      linkedIn: data.user.linkedIn || '',
    });
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/me', form);
      setProfile(data.user);
      updateUser(data.user);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-center py-24 text-muted">Loading…</p>;
  if (!profile) return <p className="text-center py-24 text-muted">Profile not found.</p>;

  return (
    <div className="max-w-2xl mx-auto px-5 py-14">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-card bg-surface flex items-center justify-center font-display text-2xl text-gold card-hairline">
          {profile.name?.[0]}
        </div>
        <div>
          <h1 className="font-display text-3xl">{profile.name}</h1>
          <p className="text-muted capitalize">{profile.role}</p>
        </div>
        {isOwnProfile && !editing && (
          <button
            onClick={() => setEditing(true)}
            className="ml-auto px-4 py-2 rounded-card card-hairline bg-surface hover:border-gold text-sm"
          >
            Edit profile
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="flex flex-col gap-4 mt-8">
          <div>
            <label className="text-sm text-muted block mb-1">Headline</label>
            <input
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Bio</label>
            <textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input" />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">LinkedIn</label>
            <input
              value={form.linkedIn}
              onChange={(e) => setForm({ ...form, linkedIn: e.target.value })}
              className="input"
            />
          </div>
          <div className="flex gap-3">
            <button
              disabled={saving}
              className="px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-6 py-3 rounded-card card-hairline hover:border-gold"
            >
              Cancel
            </button>
          </div>
          <style>{`.input { width: 100%; background: #16211C; border: 1px solid rgba(147,163,153,0.18); border-radius: 10px; padding: 0.75rem 1rem; outline: none; color: #EDEAE0; } .input:focus { border-color: #C9A227; }`}</style>
        </form>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {profile.headline && <p className="text-paper/90">{profile.headline}</p>}
          {profile.location && <p className="text-muted text-sm">{profile.location}</p>}
          {profile.bio && <p className="text-paper/80 leading-relaxed mt-2">{profile.bio}</p>}
          <div className="flex gap-4 text-sm mt-2">
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="text-gold hover:text-gold2">
                Website
              </a>
            )}
            {profile.linkedIn && (
              <a href={profile.linkedIn} target="_blank" rel="noreferrer" className="text-gold hover:text-gold2">
                LinkedIn
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
