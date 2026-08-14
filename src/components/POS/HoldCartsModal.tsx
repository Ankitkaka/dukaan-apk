import React from 'react';
import { X, Play, Trash2, Clock, ShoppingCart, User } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { HeldCart } from '../../types';

interface HoldCartsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HoldCartsModal: React.FC<HoldCartsModalProps> = ({ isOpen, onClose }) => {
  const { heldCarts, restoreHeldCart, deleteHeldCart, formatCurrency, language } = useShop();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">
                {language === 'hi' ? 'रुके हुए बिल (Held / Parked Bills)' : 'Held / Parked Bills'}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? `${heldCarts.length} बिल सुरक्षित हैं` : `${heldCarts.length} bills in hold queue`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
          {heldCarts.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">
                {language === 'hi' ? 'कोई रुका हुआ बिल नहीं है।' : 'No held bills currently.'}
              </p>
            </div>
          ) : (
            heldCarts.map((held) => {
              const totalAmount = held.items.reduce(
                (sum, it) => sum + it.unitPrice * it.quantity,
                0
              );
              return (
                <div
                  key={held.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-amber-300 bg-slate-50 hover:bg-amber-50/40 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{held.name}</span>
                      <span className="text-[11px] text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {held.savedAt}
                      </span>
                    </div>

                    {held.customerName && (
                      <div className="flex items-center gap-1 text-xs text-slate-600 font-medium">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{held.customerName}</span>
                      </div>
                    )}

                    <div className="text-xs text-slate-500">
                      {held.items.length} items &bull; Total:{' '}
                      <span className="font-bold text-slate-900">{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        restoreHeldCart(held.id);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{language === 'hi' ? 'खोलें' : 'Resume'}</span>
                    </button>
                    <button
                      onClick={() => deleteHeldCart(held.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
