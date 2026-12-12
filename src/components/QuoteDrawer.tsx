import React, { useState } from 'react';
import { QuoteItem } from '../types/quote.ts';
import {
  calculateItemSubtotal,
  calculateTotal,
  calculateTotalUnits,
  formatCurrency,
  generateWhatsAppMessage,
} from '../utils/quote.ts';
import {
  X,
  Trash2,
  Plus,
  Minus,
  Send,
  Copy,
  Check,
  ShoppingCart,
  PackageX,
  AlertCircle,
} from 'lucide-react';

interface QuoteDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  quoteItems: QuoteItem[];
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearAll: () => void;
  onOpenCustomerForm?: () => void;
}

export const QuoteDrawer: React.FC<QuoteDrawerProps> = ({
  isOpen,
  onClose,
  quoteItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearAll,
  onOpenCustomerForm,
}) => {
  const [copied, setCopied] = useState(false);
  const [warning, setWarning] = useState(false);

  if (!isOpen) return null;

  const total = calculateTotal(quoteItems);
  const totalUnits = calculateTotalUnits(quoteItems);

  const handleCopy = () => {
    if (quoteItems.length === 0) return;
    const msg = generateWhatsAppMessage(quoteItems);
    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = (e: React.MouseEvent) => {
    e.preventDefault();
    if (quoteItems.length === 0) {
      setWarning(true);
      setTimeout(() => setWarning(false), 3000);
      return;
    }
    onClose();
    if (onOpenCustomerForm) {
      onOpenCustomerForm();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm animate-fadeIn">
      {/* Click outside to close */}
      <div className="flex-1" onClick={onClose} />

      {/* Drawer Container */}
      <div className="relative w-full max-w-lg bg-neutral-950 border-l border-neutral-800 shadow-2xl flex flex-col h-full max-h-screen">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-800 via-red-600 to-red-800 px-5 py-4 flex items-center justify-between border-b border-red-500/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5 text-white" />
            <h3 className="font-heading font-black text-white text-base tracking-wider uppercase">
              SEU ORÇAMENTO
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-red-100 bg-red-950/70 px-2 py-0.5 rounded border border-red-400/40">
              {quoteItems.length} {quoteItems.length === 1 ? 'item' : 'itens'} ({totalUnits} unid.)
            </span>
            <button
              onClick={onClose}
              className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Warning Alert */}
        {warning && (
          <div className="m-3 p-3 bg-red-950 border border-red-600 text-xs text-red-200 rounded-lg flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>Adicione ao menos um produto para enviar o orçamento.</span>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {quoteItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-neutral-400">
              <PackageX className="w-12 h-12 text-neutral-600 mb-3" />
              <p className="font-bold text-sm text-neutral-300 uppercase mb-1">
                Nenhum produto selecionado
              </p>
              <p className="text-xs text-neutral-500 max-w-xs mb-4">
                Clique nos produtos das tabelas para adicioná-los automaticamente a este orçamento.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-neutral-900 border border-neutral-700 hover:border-red-600 text-xs font-bold text-white uppercase rounded-lg transition-colors"
              >
                Voltar às tabelas
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800 text-xs text-neutral-400 font-mono">
                <span>ITENS DO ORÇAMENTO</span>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-red-400 hover:text-red-300 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Limpar tudo</span>
                </button>
              </div>

              {quoteItems.map((item) => {
                const subtotal = calculateItemSubtotal(item);
                return (
                  <div
                    key={item.product.id}
                    className="p-3 bg-neutral-900/60 rounded-xl border border-neutral-800 space-y-2 hover:border-neutral-700 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-neutral-100">{item.product.name}</h4>
                        <span className="text-xs font-mono text-neutral-400 block">
                          {item.product.concentration}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.id)}
                        className="text-neutral-500 hover:text-red-400 p-1 transition-colors"
                        title="Remover item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="text-xs font-mono text-neutral-400">
                        {item.product.price}
                      </div>

                      {/* Quantity Controls */}
                      <div className="inline-flex items-center rounded-lg border border-neutral-700 bg-neutral-950 p-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="w-6 h-6 flex items-center justify-center text-neutral-300 hover:text-white disabled:opacity-30"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono font-bold text-xs text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 flex items-center justify-center text-neutral-300 hover:text-white"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-bold text-red-500">
                          {formatCurrency(subtotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        {quoteItems.length > 0 && (
          <div className="p-4 bg-neutral-900 border-t border-neutral-800 space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-neutral-400 block font-mono">TOTAL ESTIMADO</span>
                <span className="text-xs text-neutral-500">
                  {quoteItems.length} {quoteItems.length === 1 ? 'item' : 'itens'} ({totalUnits} unid.)
                </span>
              </div>
              <span className="text-2xl font-heading font-black text-red-500 tabular-nums">
                {formatCurrency(total)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="col-span-1 px-3 py-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 rounded-lg text-xs font-bold uppercase text-neutral-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                title="Copiar texto"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>

              <button
                type="button"
                onClick={handleSend}
                className="col-span-1 sm:col-span-3 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-lg shadow-lg shadow-red-950 text-xs font-heading font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>ENVIAR ORÇAMENTO PELO WHATSAPP</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
