import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';

const InvitationPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await api.invitations.validate(token);
        if (active) {
          setInvitation(res?.data || res);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Invalid or expired invitation.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAccept = async () => {
    setActionLoading(true);
    setError('');
    try {
      const res = await api.invitations.accept(token);
      const workspaceId = res?.data?.workspace?._id || res?.data?.workspaceId;
      navigate(workspaceId ? `/app/${workspaceId}` : '/app/workspaces', {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
      setActionLoading(false);
    }
  };

  const handleDecline = async () => {
    setActionLoading(true);
    setError('');
    try {
      await api.invitations.decline(token);
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message);
      setActionLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Workspace Invitation
        </h1>

        {loading && (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            Validating invitation...
          </p>
        )}

        {error && (
          <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        {!loading && invitation && (
          <div className="mt-4 space-y-6">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You have been invited to join{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {invitation?.workspace?.name || 'a workspace'}
              </span>
              {invitation?.role ? ` as ${invitation.role}` : ''}.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleAccept}
                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                Accept
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleDecline}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Decline
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvitationPage;
