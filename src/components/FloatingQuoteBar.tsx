import React from 'react';
import { QuoteItem } from '../types/quote.ts';
import { calculateTotal, calculateTotalUnits, formatCurrency } from '../utils/quote.ts';
import { ShoppingCart, Send } from 'lucide-react';

interface FloatingQuoteBarProps {
  quoteItems: QuoteItem[];
  onOpenDrawer: () => void;
  onOpenCustomerForm?: () => void;
}

export const FloatingQuoteBar: React.FC<FloatingQuoteBarProps> = ({
  quoteItems,
  onOpenDrawer,
  onOpenCustomerForm,
}) => {
  if (quoteItems.length === 0) return null;

  const total = calculateTotal(quoteItems);
  const totalUnits = calculateTotalUnits(quoteItems);

  const handleSend = () => {
    if (onOpenCustomerForm) {
      onOpenCustomerForm();
    } else {
      onOpenDrawer();
    }
  };

  return (
    <div className="fixed bottom-5 left-4 right-4 sm:left-6 sm:right-auto z-40 max-w-md animate-slideUp">
      <div className="bg-neutral-950/95 backdrop-blur-md border border-red-600/40 rounded-2xl p-2.5 sm:p-3 shadow-[0_8px_30px_rgba(0,0,0,0.9)] flex items-center justify-between gap-3">
        {/* Info & Click to open drawer */}
        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex items-center gap-3 text-left hover:opacity-90 transition-opacity flex-1 min-w-0"
        >
          <div className="relative w-10 h-10 rounded-xl bg-red-950 border border-red-600/50 flex items-center justify-center text-red-500 shrink-0">
            <ShoppingCart className="w-5 h-5 text-red-400" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white font-mono font-bold text-[10px] flex items-center justify-center border-2 border-black">
              {totalUnits}
            </span>
          </div>

          <div className="min-w-0">
            <div className="text-[11px] font-mono text-neutral-400 truncate uppercase tracking-wider">
              {quoteItems.length} {quoteItems.length === 1 ? 'item' : 'itens'} no orçamento
            </div>
            <div className="text-sm sm:text-base font-heading font-black text-red-500 tabular-nums truncate">
              {formatCurrency(total)}
            </div>
          </div>
        </button>

        {/* Action Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-bold uppercase rounded-lg border border-neutral-700 transition-colors"
          >
            Ver Lista
          </button>

          <button
            type="button"
            onClick={handleSend}
            className="px-3 sm:px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-heading font-black uppercase rounded-lg flex items-center gap-1.5 shadow-md shadow-red-950 transition-transform active:scale-95"
            title="Enviar orçamento"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};
