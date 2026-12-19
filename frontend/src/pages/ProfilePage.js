import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import HeaderPage from '../components/HeaderPage';
import FooterPage from '../components/FooterPage';
import useAuth from '../hooks/useAuth';

function ProfilePage() {
  const { user, refreshProfile, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refreshProfile().catch(() => {});
  }, [refreshProfile]);

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name };
      if (password.trim()) payload.password = password.trim();
      await updateProfile(payload);
      toast.success('Profile updated!');
      setPassword('');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      <HeaderPage />

      <main className="flex-grow container mx-auto px-4 py-12 max-w-3xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Profile</h1>

        <div className="bg-white shadow-xl rounded-2xl overflow-hidden p-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white text-3xl font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>

            <div className="flex-grow w-full">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
                {user?.isAdmin && (
                  <span className="text-xs font-semibold bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-gray-600 mb-5">{user?.email}</p>

              <ul className="space-y-2 text-gray-700 text-sm mb-6">
                <li>
                  <span className="font-semibold">Member since:</span>{' '}
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </li>
                <li>
                  <span className="font-semibold">Last login:</span>{' '}
                  {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'N/A'}
                </li>
                <li>
                  <span className="font-semibold">Exams taken:</span> {user?.examsTaken ?? 0}
                </li>
              </ul>

              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-6 rounded-full"
                >
                  Edit Profile
                </button>
              ) : (
                <form onSubmit={handleSave} className="space-y-4 border-t pt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      New Password (leave blank to keep current)
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Min 6 characters"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-5 rounded-full disabled:opacity-60"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setPassword('');
                        setName(user?.name || '');
                      }}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-5 rounded-full"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <FooterPage />
    </div>
  );
}

export default ProfilePage;
