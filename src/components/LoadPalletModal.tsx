import { useState } from 'react';
import { apiRequest } from '../api';
import { WarehouseLocation } from '../types';

interface LoadPalletModalProps {
  freeLocations: WarehouseLocation[];
  initialLocationCode?: string;
  onClose: () => void;
  onSuccess: (message: string, targetCode: string) => void;
}

export function LoadPalletModal({
  freeLocations,
  initialLocationCode,
  onClose,
  onSuccess,
}: LoadPalletModalProps) {
  let defaultLoc = '';
  if (initialLocationCode) {
    defaultLoc = initialLocationCode;
  } else if (freeLocations.length > 0) {
    defaultLoc = freeLocations[0].code;
  }

  
  const [palletNumber, setPalletNumber] = useState('');
  const [barcode, setBarcode] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [locationCode, setLocationCode] = useState(defaultLoc);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await apiRequest<{ message: string }>(
        '/api/pallets/load/',
        'POST',
        {
          pallet_number: palletNumber,
          barcode: barcode,
          item_name: itemName,
          quantity: Number(quantity),
          location_code: locationCode,
        }
      );
      onSuccess(res.message, locationCode);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to load pallet.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Load Pallet via A1</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 text-sm font-medium cursor-pointer"
          >
            Close
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="pallet-number" className="block text-sm font-medium text-slate-700 mb-1">
              Pallet Number
            </label>
            <input
              id="pallet-number"
              type="text"
              required
              value={palletNumber}
              onChange={(e) => setPalletNumber(e.target.value)}
              placeholder="e.g. PLT-2001"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label htmlFor="barcode" className="block text-sm font-medium text-slate-700 mb-1">
              Barcode
            </label>
            <input
              id="barcode"
              type="text"
              required
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="e.g. BC-990011"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label htmlFor="item-name" className="block text-sm font-medium text-slate-700 mb-1">
              Item / Product Name
            </label>
            <input
              id="item-name"
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="e.g. Industrial Bolts"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 mb-1">
                Quantity
              </label>
              <input
                id="quantity"
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label htmlFor="destination" className="block text-sm font-medium text-slate-700 mb-1">
                Destination Location
              </label>
              <select
                id="destination"
                value={locationCode}
                onChange={(e) => setLocationCode(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {freeLocations.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || freeLocations.length === 0}
              className="px-4 py-2 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium cursor-pointer"
            >
              {submitting ? 'Loading...' : 'Submit Load'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
