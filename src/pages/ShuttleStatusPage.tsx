import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { ShuttleInfo } from '../types';

export function ShuttleStatusPage() {
  const [shuttle, setShuttle] = useState<ShuttleInfo | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShuttle() {
      try {
        const data = await apiRequest<ShuttleInfo>('/api/warehouse/shuttle/');
        setShuttle(data);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Failed to load shuttle status.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadShuttle();
  }, []);

  if (loading) {
    return <div className="text-slate-600">Loading shuttle status...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
        {error}
      </div>
    );
  }

  if (!shuttle) {
    return null;
  }

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Shuttle Status</h1>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-slate-500 font-semibold">
              Shuttle Identifier
            </p>
            <p className="text-xl font-bold text-slate-900">
              {shuttle.identifier}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-sm font-semibold bg-emerald-100 text-emerald-800">
            {shuttle.status}
          </span>
        </div>

        <div>
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-slate-600 font-medium">Battery Level</span>
            <span className="font-bold text-slate-900">
              {shuttle.battery_percentage}%
            </span>
          </div>
          <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${shuttle.battery_percentage}%` }}
            />
          </div>
        </div>

        {shuttle.updated_at && (
          <p className="text-xs text-slate-500">
            Last updated: {new Date(shuttle.updated_at).toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
}
