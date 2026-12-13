import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MailPlus, Shield, Trash2, Users } from 'lucide-react';
import { api } from '../services/api';

const Team = () => {
  const { workspaceId: paramWorkspaceId } = useParams();
  const [workspaceId, setWorkspaceId] = useState(paramWorkspaceId || '');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviting, setInviting] = useState(false);
  const [inviteMessage, setInviteMessage] = useState('');

  useEffect(() => {
    let active = true;
    const resolveAndLoad = async () => {
      setLoading(true);
      setError('');
      try {
        let targetId = paramWorkspaceId;
        if (!targetId) {
          const wsRes = await api.workspaces.list();
          const list = Array.isArray(wsRes?.data) ? wsRes.data : [];
          targetId = list[0]?._id || '';
        }
        if (!active) return;
        setWorkspaceId(targetId);
        if (!targetId) {
          setMembers([]);
          setLoading(false);
          return;
        }
        const memRes = await api.workspaces.members(targetId);
        if (!active) return;
        setMembers(Array.isArray(memRes?.data) ? memRes.data : []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load team members.');
      } finally {
        if (active) setLoading(false);
      }
    };
    resolveAndLoad();
    return () => {
      active = false;
    };
  }, [paramWorkspaceId]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!workspaceId || !inviteEmail.trim()) return;
    setInviting(true);
    setInviteMessage('');
    setError('');
    try {
      await api.workspaces.invite(workspaceId, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setInviteEmail('');
      setInviteMessage('Invitation sent successfully.');
    } catch (err) {
      setError(err.message || 'Could not send invitation.');
    } finally {
      setInviting(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.workspaces.updateMemberRole(workspaceId, userId, newRole);
      setMembers((prev) =>
        prev.map((m) =>
          (m.user?._id || m.user) === userId ? { ...m, role: newRole } : m
        )
      );
    } catch (err) {
      setError(err.message || 'Could not update member role.');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member from the workspace?')) return;
    try {
      await api.workspaces.removeMember(workspaceId, userId);
      setMembers((prev) =>
        prev.filter((m) => (m.user?._id || m.user) !== userId)
      );
    } catch (err) {
      setError(err.message || 'Could not remove member.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
          Team Members
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Invite collaborators and manage workspace roles.
        </p>
      </div>

      {workspaceId && (
        <form
          onSubmit={handleInvite}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="min-w-[220px] flex-1">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Invite by Email
            </label>
            <input
              type="email"
              required
              placeholder="teammate@example.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="w-36">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Role
            </label>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="member">Member</option>
              <option value="manager">Manager</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={inviting}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <MailPlus className="h-4 w-4" />
            {inviting ? 'Sending...' : 'Send Invite'}
          </button>
        </form>
      )}

      {inviteMessage && (
        <p className="text-sm text-emerald-600 dark:text-emerald-400">
          {inviteMessage}
        </p>
      )}
      {error && (
        <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <Users className="h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-medium text-slate-900 dark:text-slate-100">
            No team members found
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create or select a workspace to manage its team.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {members.map((member) => {
            const u = member.user || {};
            const uid = u._id || member.user;
            return (
              <div
                key={member._id || uid}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {(u.name || u.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {u.name || 'Unnamed User'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {u.email || ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-slate-400" />
                    <select
                      value={member.role || 'member'}
                      disabled={member.role === 'owner'}
                      onChange={(e) => handleRoleChange(uid, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    >
                      {member.role === 'owner' && (
                        <option value="owner">Owner</option>
                      )}
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="member">Member</option>
                    </select>
                  </div>
                  {member.role !== 'owner' && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(uid)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                      aria-label="Remove member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Team;
