import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../AuthContext';
import { LoadPalletModal } from '../components/LoadPalletModal';
import { WarehouseLocation, WarehouseMapResponse } from '../types';

export function WarehouseMapPage() {
  const { user } = useAuth();
  let canOperateStock = false;
  if (user && (user.role === 'technician' || user.role === 'admin')) {
    canOperateStock = true;
  }

  const [mapData, setMapData] = useState<WarehouseMapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [selectedLocation, setSelectedLocation] =
    useState<WarehouseLocation | null>(null);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [loadPresetLocation, setLoadPresetLocation] = useState<string | undefined>(
    undefined
  );
  const [unloading, setUnloading] = useState(false);

  // Highlight A1 and target cell briefly after a load/unload transfer
  const [highlightedCodes, setHighlightedCodes] = useState<string[]>([]);

  function highlightTransfer(targetCode: string) {
    setHighlightedCodes(['A1', targetCode]);
    setTimeout(() => {
      setHighlightedCodes([]);
    }, 1500);
  }

  async function fetchMap() {
    try {
      const data = await apiRequest<WarehouseMapResponse>('/api/warehouse/map/');
      setMapData(data);
      setError('');
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load warehouse map.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMap();

    // Poll every 3 seconds so changes from other sessions appear within 5 seconds
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchMap();
      }
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  async function handleUnload(locationCode: string) {
    setUnloading(true);
    setError('');
    setStatusMessage('');

    try {
      const res = await apiRequest<{ message: string }>(
        '/api/pallets/unload/',
        'POST',
        { location_code: locationCode }
      );
      setStatusMessage(res.message);
      setSelectedLocation(null);
      highlightTransfer(locationCode);
      await fetchMap();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to unload pallet.');
      }
    } finally {
      setUnloading(false);
    }
  }

  function handleCellClick(loc: WarehouseLocation) {
    if (loc.is_transfer_point) {
      setSelectedLocation(loc);
      return;
    }

    if (loc.is_occupied) {
      setSelectedLocation(loc);
      return;
    }

    if (canOperateStock) {
      setLoadPresetLocation(loc.code);
      setShowLoadModal(true);
    } else {
      setSelectedLocation(loc);
    }
  }

  if (loading) {
    return <div className="text-slate-600">Loading warehouse map...</div>;
  }

  let locations: WarehouseLocation[] = [];
  if (mapData) {
    locations = mapData.locations;
  }

  const freeLocations: WarehouseLocation[] = [];
  for (const loc of locations) {
    if (!loc.is_transfer_point && !loc.is_occupied) {
      freeLocations.push(loc);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Warehouse Management
          </h1>
          {mapData && (
            <p className="text-sm text-slate-600 mt-0.5">
              5×5 Floor Grid · Occupied: <strong>{mapData.summary.occupied}</strong> /{' '}
              {mapData.summary.total_storage} · Free:{' '}
              <strong>{mapData.summary.free}</strong>
            </p>
          )}
        </div>

        {canOperateStock && (
          <button
            type="button"
            onClick={() => {
              setLoadPresetLocation(undefined);
              setShowLoadModal(true);
            }}
            disabled={freeLocations.length === 0}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white text-sm font-medium rounded-lg shadow-sm cursor-pointer"
          >
            Load Pallet
          </button>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs text-sm">
        <span className="font-semibold text-slate-700">Legend:</span>
        <div className="flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded bg-blue-100 border-2 border-blue-500" />
          <span>Transfer Point (A1)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded bg-emerald-100 border-2 border-emerald-500" />
          <span>Free Storage (FREE)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded bg-rose-100 border-2 border-rose-500" />
          <span>Occupied Storage (OCCUPIED)</span>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm"
        >
          {statusMessage}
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

      {/* 5x5 Grid */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-3 w-full">
        {locations.map((loc) => {
          const isHighlighted = highlightedCodes.includes(loc.code);
          const highlightRing = isHighlighted
            ? 'ring-4 ring-blue-400 animate-pulse'
            : '';

          if (loc.is_transfer_point) {
            return (
              <button
                key={loc.code}
                type="button"
                data-testid={`cell-${loc.code}`}
                onClick={() => handleCellClick(loc)}
                className={`min-w-0 min-h-[72px] sm:min-h-[96px] p-1.5 sm:p-3 rounded-xl border-2 border-blue-500 bg-blue-50 hover:bg-blue-100 text-left flex flex-col justify-between transition cursor-pointer overflow-hidden ${highlightRing}`}
              >
                <span className="font-bold text-blue-900 text-xs sm:text-base">
                  {loc.code}
                </span>
                <span className="text-[9px] sm:text-xs font-semibold text-blue-800 uppercase truncate">
                  TRANSFER
                </span>
              </button>
            );
          }

          if (loc.is_occupied && loc.pallet) {
            return (
              <button
                key={loc.code}
                type="button"
                data-testid={`cell-${loc.code}`}
                onClick={() => handleCellClick(loc)}
                className={`min-w-0 min-h-[72px] sm:min-h-[96px] p-1.5 sm:p-3 rounded-xl border-2 border-rose-500 bg-rose-50 hover:bg-rose-100 text-left flex flex-col justify-between transition cursor-pointer overflow-hidden ${highlightRing}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                  <span className="font-bold text-rose-900 text-xs sm:text-base">
                    {loc.code}
                  </span>
                  <span className="text-[8px] sm:text-xs font-semibold px-1 sm:px-1.5 py-0.5 rounded bg-rose-200 text-rose-900 w-fit">
                    OCCUPIED
                  </span>
                </div>
                <div className="text-[10px] sm:text-xs text-rose-800 truncate">
                  {loc.pallet.pallet_number}
                </div>
              </button>
            );
          }

          return (
            <button
              key={loc.code}
              type="button"
              data-testid={`cell-${loc.code}`}
              onClick={() => handleCellClick(loc)}
              className={`min-w-0 min-h-[72px] sm:min-h-[96px] p-1.5 sm:p-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 hover:bg-emerald-100 text-left flex flex-col justify-between transition cursor-pointer overflow-hidden ${highlightRing}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                <span className="font-bold text-emerald-900 text-xs sm:text-base">
                  {loc.code}
                </span>
                <span className="text-[8px] sm:text-xs font-semibold px-1 sm:px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900 w-fit">
                  FREE
                </span>
              </div>
              <span className="hidden sm:inline text-xs text-emerald-700">
                Available
              </span>
            </button>
          );
        })}
      </div>

      {/* Location / Pallet Detail Modal */}
      {selectedLocation && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Location {selectedLocation.code} Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedLocation(null)}
                className="text-sm text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
              >
                Close
              </button>
            </div>

            {selectedLocation.is_transfer_point && (
              <p className="text-sm text-slate-600">
                <strong>A1</strong> is the warehouse transfer point where pallets
                enter and leave the floor via the shuttle. It does not store pallets.
              </p>
            )}

            {!selectedLocation.is_transfer_point &&
              selectedLocation.is_occupied &&
              selectedLocation.pallet && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-slate-500">Pallet Number:</span>{' '}
                      <strong className="text-slate-900 block">
                        {selectedLocation.pallet.pallet_number}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Barcode:</span>{' '}
                      <strong className="text-slate-900 block">
                        {selectedLocation.pallet.barcode}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Item / Product:</span>{' '}
                      <strong className="text-slate-900 block">
                        {selectedLocation.pallet.item_name}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Quantity:</span>{' '}
                      <strong className="text-slate-900 block">
                        {selectedLocation.pallet.quantity}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Loaded By:</span>{' '}
                      <strong className="text-slate-900 block">
                        {selectedLocation.pallet.loaded_by || 'System Seed'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Loaded At:</span>{' '}
                      <strong className="text-slate-900 block">
                        {new Date(selectedLocation.pallet.loaded_at).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedLocation(null)}
                      className="px-4 py-2 text-sm rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    {canOperateStock && (
                      <button
                        type="button"
                        disabled={unloading}
                        onClick={() => handleUnload(selectedLocation.code)}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white text-sm font-medium rounded-lg cursor-pointer"
                      >
                        {unloading ? 'Unloading...' : `Unload from ${selectedLocation.code}`}
                      </button>
                    )}
                  </div>
                </div>
              )}

            {!selectedLocation.is_transfer_point && !selectedLocation.is_occupied && (
              <p className="text-sm text-slate-600">
                Storage location <strong>{selectedLocation.code}</strong> is currently free.
              </p>
            )}
          </div>
        </div>
      )}

      {showLoadModal && (
        <LoadPalletModal
          freeLocations={freeLocations}
          initialLocationCode={loadPresetLocation}
          onClose={() => setShowLoadModal(false)}
          onSuccess={async (msg, targetCode) => {
            setShowLoadModal(false);
            setStatusMessage(msg);
            highlightTransfer(targetCode);
            await fetchMap();
          }}
        />
      )}
    </div>
  );
}
