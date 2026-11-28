import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { User, UserRole } from '../types';

export function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('technician');
  const [creating, setCreating] = useState(false);

  const [resetUser, setResetUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadUsers() {
    try {
      const list = await apiRequest<User[]>('/api/users/');
      setUsers(list);
      setError('');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load users.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setCreating(true);

    try {
      await apiRequest<User>('/api/users/', 'POST', {
        username,
        password,
        role,
      });
      setMessage(`Created user ${username}.`);
      setUsername('');
      setPassword('');
      setRole('technician');
      await loadUsers();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to create user.');
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(userId: number, newRole: UserRole) {
    setError('');
    setMessage('');
    try {
      await apiRequest<User>(`/api/users/${userId}/`, 'PATCH', {
        role: newRole,
      });
      setMessage('User role updated.');
      await loadUsers();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  function openResetModal(targetUser: User) {
    setResetUser(targetUser);
    setNewPassword('');
    setError('');
    setMessage('');
  }

  async function handleResetPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resetUser) return;

    setError('');
    setMessage('');
    setResetting(true);

    try {
      await apiRequest<User>(`/api/users/${resetUser.id}/`, 'PATCH', {
        password: newPassword,
      });
      setMessage(`Password reset for ${resetUser.username}.`);
      setResetUser(null);
      setNewPassword('');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to reset password.');
      }
    } finally {
      setResetting(false);
    }
  }

  async function handleToggleActive(user: User) {
    setError('');
    setMessage('');
    try {
      await apiRequest<User>(`/api/users/${user.id}/`, 'PATCH', {
        is_active: !user.is_active,
      });
      setMessage(`Updated access for ${user.username}.`);
      await loadUsers();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  function openDeleteModal(targetUser: User) {
    setDeleteUser(targetUser);
    setError('');
    setMessage('');
  }

  async function handleConfirmDelete() {
    if (!deleteUser) return;

    setError('');
    setMessage('');
    setDeleting(true);
    try {
      await apiRequest(`/api/users/${deleteUser.id}/`, 'DELETE');
      setMessage(`Deleted user ${deleteUser.username}.`);
      setDeleteUser(null);
      await loadUsers();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to delete user.');
      }
      setDeleteUser(null);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <div className="text-slate-600">Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">User Management</h1>

      {message && (
        <div
          role="status"
          className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm"
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
        >
          {error}
        </div>
      )}

      {/* Create User Form */}
      <form
        onSubmit={handleCreateUser}
        className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4"
      >
        <h2 className="text-lg font-bold text-slate-900">Create New User</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 chars)"
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="technician">Technician</option>
            <option value="auditor">Auditor</option>
            <option value="admin">Admin</option>
          </select>
          <button
            type="submit"
            disabled={creating}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer"
          >
            {creating ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </form>

      {/* Users Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-600">
              <th className="py-2 pr-4">Username</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100">
                <td className="py-2.5 pr-4 font-medium">{u.username}</td>
                <td className="py-2.5 pr-4">
                  <select
                    aria-label={`Role for ${u.username}`}
                    value={u.role}
                    onChange={(e) =>
                      handleRoleChange(u.id, e.target.value as UserRole)
                    }
                    className="px-2 py-1 border border-slate-300 rounded bg-white text-sm"
                  >
                    <option value="technician">technician</option>
                    <option value="auditor">auditor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="py-2.5 pr-4">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      u.is_active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {u.is_active ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openResetModal(u)}
                    className="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-50 text-xs cursor-pointer"
                  >
                    Reset Password
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(u)}
                    className="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-50 text-xs cursor-pointer"
                  >
                    {u.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openDeleteModal(u)}
                    className="px-2.5 py-1 rounded border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {resetUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Reset Password
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Enter a new password for <strong>{resetUser.username}</strong>
            </p>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-new-password"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  New Password (min 6 chars)
                </label>
                <input
                  id="reset-new-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetUser(null)}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="px-4 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium cursor-pointer"
                >
                  {resetting ? 'Saving...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-1">
              Delete User
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              Are you sure you want to delete{' '}
              <strong>{deleteUser.username}</strong>? This action cannot be
              undone.
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteUser(null)}
                className="px-4 py-2 text-sm rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm rounded-lg bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white font-medium cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
