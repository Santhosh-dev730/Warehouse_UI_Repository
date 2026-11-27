import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { DashboardResponse, PalletInfo } from '../types';

export function AuditorDashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await apiRequest<DashboardResponse>('/api/dashboard/');
        setData(res);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Failed to load dashboard.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <div className="text-slate-600">Loading auditor dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
        {error}
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const occupancyPct = Math.round(
    (data.current.occupied / data.current.total_storage) * 100
  );

  const query = search.trim().toLowerCase();
  const filteredPallets: PalletInfo[] = [];
  for (const p of data.pallets) {
    if (!query) {
      filteredPallets.push(p);
      continue;
    }
    const locText = (p.location_code || '').toLowerCase();
    const matches =
      p.pallet_number.toLowerCase().includes(query) ||
      p.item_name.toLowerCase().includes(query) ||
      p.barcode.toLowerCase().includes(query) ||
      locText.includes(query);

    if (matches) {
      filteredPallets.push(p);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Warehouse Management</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Auditor Dashboard &amp; 7-Day Occupancy
        </p>
      </div>

      {/* Current Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Occupied Locations</p>
          <p className="text-3xl font-bold text-rose-600 mt-1">
            {data.current.occupied} / {data.current.total_storage}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Free Capacity</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">
            {data.current.free} / {data.current.total_storage}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Utilization</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{occupancyPct}%</p>
        </div>
      </div>

      {/* 7-Day Historical Chart */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">
            7-Day Occupancy & Free Capacity
          </h2>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-rose-500" />
              Occupied
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-emerald-400" />
              Free
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {data.history.map((day) => {
            let total = day.occupied_count + day.free_count;
            if (total === 0) {
              total = 24;
            }
            const occWidth = (day.occupied_count / total) * 100;
            const freeWidth = (day.free_count / total) * 100;
            return (
              <div key={day.date} className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="font-medium">{day.date}</span>
                  <span>
                    {day.occupied_count} occupied · {day.free_count} free
                  </span>
                </div>
                <div className="w-full h-5 bg-slate-100 rounded-md overflow-hidden flex">
                  <div
                    className="bg-rose-500 h-full"
                    style={{ width: `${occWidth}%` }}
                  />
                  <div
                    className="bg-emerald-400 h-full"
                    style={{ width: `${freeWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-500">
          Past 6 days are seeded daily occupancy snapshots (out of 24 storage
          locations). Today&apos;s bar updates live whenever pallets are loaded or
          unloaded.
        </p>
      </div>

      {/* Stored Pallets Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">
            Currently Stored Pallets ({filteredPallets.length})
          </h2>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pallet, item, barcode, location..."
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm w-full sm:w-72"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-4">Location</th>
                <th className="py-2 pr-4">Pallet #</th>
                <th className="py-2 pr-4">Barcode</th>
                <th className="py-2 pr-4">Item</th>
                <th className="py-2 pr-4">Qty</th>
                <th className="py-2">Loaded At</th>
              </tr>
            </thead>
            <tbody>
              {filteredPallets.map((p) => (
                <tr key={p.id} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-semibold">{p.location_code}</td>
                  <td className="py-2 pr-4">{p.pallet_number}</td>
                  <td className="py-2 pr-4">{p.barcode}</td>
                  <td className="py-2 pr-4">{p.item_name}</td>
                  <td className="py-2 pr-4">{p.quantity}</td>
                  <td className="py-2 text-slate-500">
                    {new Date(p.loaded_at).toLocaleString()}
                  </td>
                </tr>
              ))}
              {filteredPallets.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-slate-500">
                    No matching pallets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
