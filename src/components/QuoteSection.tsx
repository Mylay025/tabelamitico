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
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Send,
  Copy,
  Check,
  AlertCircle,
  PackageX,
  ArrowRight,
} from 'lucide-react';

interface QuoteSectionProps {
  quoteItems: QuoteItem[];
  onUpdateQuantity: (productId: string, newQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearAll: () => void;
  onOpenCustomerForm?: () => void;
}

export const QuoteSection: React.FC<QuoteSectionProps> = ({
  quoteItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearAll,
  onOpenCustomerForm,
}) => {
  const [copied, setCopied] = useState(false);
  const [showEmptyWarning, setShowEmptyWarning] = useState(false);

  const total = calculateTotal(quoteItems);
  const totalUnits = calculateTotalUnits(quoteItems);

  const handleSendWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    if (quoteItems.length === 0) {
      setShowEmptyWarning(true);
      setTimeout(() => setShowEmptyWarning(false), 3500);
      return;
    }
    if (onOpenCustomerForm) {
      onOpenCustomerForm();
    }
  };

  const handleCopyMessage = () => {
    if (quoteItems.length === 0) return;
    const msg = generateWhatsAppMessage(quoteItems);
    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="orcamento" className="relative py-16 sm:py-20 bg-black bg-lab-grid border-b border-neutral-900 scroll-mt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/40 border border-red-600/30 rounded text-xs font-mono uppercase tracking-widest text-red-400 mb-3">
            <ShoppingCart className="w-3.5 h-3.5 text-red-500" />
            <span>Lista de Pedido</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black uppercase text-metallic tracking-tight">
            Seu <span className="text-red-600">Orçamento</span>
          </h2>

          <p className="mt-2 text-sm sm:text-base text-neutral-400">
            Revise os produtos selecionados, ajuste as quantidades e envie direto para o WhatsApp.
          </p>
        </div>

        {/* Warning if trying to submit empty */}
        {showEmptyWarning && (
          <div className="mb-6 p-4 bg-red-950/80 border border-red-600/60 rounded-xl flex items-center gap-3 text-red-200 text-sm animate-shake">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <span>Por favor, selecione pelo menos um produto na tabela acima antes de enviar o orçamento.</span>
          </div>
        )}

        {/* Quote Container */}
        <div className="overflow-hidden rounded-xl bg-neutral-950 border border-neutral-800 shadow-[0_4px_30px_rgba(0,0,0,0.85)]">
          
          {/* Header of the Quote Box */}
          <div className="bg-gradient-to-r from-red-800 via-red-600 to-red-800 px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-red-500/40">
            <div className="flex items-center gap-2.5">
              <ShoppingCart className="w-5 h-5 text-white" />
              <span className="text-base sm:text-lg font-heading font-black tracking-wider uppercase text-white">
                PRODUTOS SELECIONADOS
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-red-100 bg-red-950/70 px-2.5 py-1 rounded border border-red-400/40">
                {quoteItems.length} {quoteItems.length === 1 ? 'PRODUTO' : 'PRODUTOS'} ({totalUnits} {totalUnits === 1 ? 'UNIDADE' : 'UNIDADES'})
              </span>
              {quoteItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs text-red-200 hover:text-white bg-red-900/40 hover:bg-red-900/80 px-2.5 py-1 rounded transition-colors flex items-center gap-1 border border-red-400/30"
                  title="Remover todos os itens da lista"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpar lista</span>
                </button>
              )}
            </div>
          </div>

          {/* List Content */}
          {quoteItems.length === 0 ? (
            /* Empty State */
            <div className="py-16 px-6 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-500 mb-4">
                <PackageX className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-neutral-300 uppercase tracking-wider mb-2">
                Nenhum produto selecionado no momento
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 max-w-md mb-6">
                Navegue pelas tabelas de produtos acima e clique diretamente sobre qualquer item para adicioná-lo ao seu orçamento.
              </p>
              <a
                href="#produtos"
                className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-red-600 text-xs font-bold uppercase tracking-wider text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <span>Explorar Tabela de Produtos</span>
                <ArrowRight className="w-3.5 h-3.5 text-red-500" />
              </a>
            </div>
          ) : (
            <div>
              {/* Desktop Table View */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-neutral-900/90 text-neutral-300 text-xs font-mono font-bold tracking-wider uppercase border-b border-neutral-800">
                      <th scope="col" className="py-3.5 px-5 text-left text-white">PRODUTO</th>
                      <th scope="col" className="py-3.5 px-3 text-center text-white">CONCENTRAÇÃO</th>
                      <th scope="col" className="py-3.5 px-3 text-right text-white">VALOR UNIT.</th>
                      <th scope="col" className="py-3.5 px-4 text-center text-white">QUANTIDADE</th>
                      <th scope="col" className="py-3.5 px-4 text-right text-white">SUBTOTAL</th>
                      <th scope="col" className="py-3.5 px-4 text-center text-white">AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quoteItems.map((item, index) => {
                      const isAlternate = index % 2 === 1;
                      const subtotal = calculateItemSubtotal(item);
                      return (
                        <tr
                          key={item.product.id}
                          className={`border-b border-neutral-800/60 transition-colors ${
                            isAlternate ? 'bg-neutral-900/30' : 'bg-black'
                          }`}
                        >
                          {/* Nome */}
                          <td className="py-3.5 px-5 font-semibold text-sm text-neutral-100">
                            {item.product.name}
                          </td>

                          {/* Concentração */}
                          <td className="py-3.5 px-3 text-center text-xs font-mono text-neutral-300">
                            {item.product.concentration}
                          </td>

                          {/* Preço Unitário */}
                          <td className="py-3.5 px-3 text-right text-xs font-mono text-neutral-400">
                            {item.product.price}
                          </td>

                          {/* Quantidade: Botões (-) e (+) com input */}
                          <td className="py-3.5 px-4 text-center">
                            <div className="inline-flex items-center rounded-lg border border-neutral-700 bg-neutral-900/90 p-0.5 shadow-inner">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                className="w-7 h-7 flex items-center justify-center rounded text-neutral-300 hover:text-white hover:bg-neutral-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                title="Diminuir uma unidade"
                                aria-label="Diminuir quantidade"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  if (!isNaN(val) && val >= 1) {
                                    onUpdateQuantity(item.product.id, val);
                                  }
                                }}
                                className="w-10 text-center font-mono font-bold text-xs bg-transparent text-white focus:outline-none focus:ring-1 focus:ring-red-500 rounded"
                                aria-label="Quantidade"
                              />

                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center rounded text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors"
                                title="Aumentar uma unidade"
                                aria-label="Aumentar quantidade"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                          {/* Subtotal */}
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-sm text-red-500 tabular-nums">
                            {formatCurrency(subtotal)}
                          </td>

                          {/* Botão Remover */}
                          <td className="py-3.5 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.product.id)}
                              className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-neutral-900 rounded-lg transition-colors"
                              title="Remover produto da lista"
                              aria-label={`Remover ${item.product.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards View */}
              <div className="sm:hidden divide-y divide-neutral-800/80">
                {quoteItems.map((item) => {
                  const subtotal = calculateItemSubtotal(item);
                  return (
                    <div key={item.product.id} className="p-4 space-y-3 bg-neutral-950">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-sm text-neutral-100">{item.product.name}</h4>
                          <span className="text-xs font-mono text-neutral-400 block mt-0.5">
                            {item.product.concentration}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-1 text-neutral-500 hover:text-red-400"
                          aria-label={`Remover ${item.product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="text-xs text-neutral-400 font-mono">
                          Unit: <span className="text-neutral-200">{item.product.price}</span>
                        </div>

                        {/* Quantity Control */}
                        <div className="inline-flex items-center rounded-lg border border-neutral-700 bg-neutral-900 p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-7 h-7 flex items-center justify-center text-neutral-300 disabled:opacity-30"
                            aria-label="Diminuir quantidade"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono font-bold text-xs text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-neutral-300"
                            aria-label="Aumentar quantidade"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-neutral-400 block">Subtotal</span>
                          <span className="font-mono font-bold text-sm text-red-500">
                            {formatCurrency(subtotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Summary & WhatsApp Action Footer */}
              <div className="p-5 sm:p-6 bg-neutral-900/90 border-t border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Total breakdown */}
                <div className="w-full md:w-auto flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8">
                  <div>
                    <span className="text-xs text-neutral-400 uppercase font-mono tracking-wider block">
                      Total de Itens
                    </span>
                    <span className="text-sm sm:text-base font-bold text-neutral-200">
                      {quoteItems.length} {quoteItems.length === 1 ? 'item' : 'itens'} ({totalUnits} unid.)
                    </span>
                  </div>

                  <div className="border-t sm:border-t-0 sm:border-l border-neutral-800 pt-2 sm:pt-0 sm:pl-8">
                    <span className="text-xs text-neutral-400 uppercase font-mono tracking-wider block">
                      Total Estimado
                    </span>
                    <span className="text-2xl sm:text-3xl font-heading font-black text-red-500 tabular-nums">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                {/* Actions: Send WhatsApp & Copy */}
                <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="w-full sm:w-auto px-4 py-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-lg border border-neutral-700 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                    title="Copiar texto do orçamento para a área de transferência"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendWhatsApp}
                    className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-red-600 via-red-500 to-red-600 hover:from-red-500 hover:to-red-500 text-white rounded-lg shadow-[0_4px_25px_rgba(220,38,38,0.45)] text-xs sm:text-sm font-heading font-black uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-150 active:scale-95"
                  >
                    <Send className="w-4 h-4 text-white" />
                    <span>ENVIAR ORÇAMENTO PELO WHATSAPP</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </section>
  );
};
