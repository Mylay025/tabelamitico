import React from 'react';
import { SHIPPING_RATES } from '../data/products.ts';
import { Truck, ShieldCheck, Package } from 'lucide-react';

export const ShippingSection: React.FC = () => {
  return (
    <section id="fretes" className="relative py-16 sm:py-24 bg-black bg-lab-grid border-b border-neutral-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/40 border border-red-600/30 rounded text-xs font-mono uppercase tracking-widest text-red-400 mb-3">
            <Truck className="w-3.5 h-3.5 text-red-500" />
            <span>Envio Nacional</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black uppercase text-metallic tracking-tight">
            TABELA DE <span className="text-red-600">FRETES</span>
          </h2>

          <p className="mt-2 text-sm sm:text-base font-bold uppercase tracking-widest text-neutral-300">
            ENTREGA PARA TODO O BRASIL
          </p>
        </div>

        {/* Shipping Table */}
        <div className="max-w-3xl mx-auto overflow-hidden rounded-xl bg-neutral-950 border border-neutral-800 shadow-[0_4px_30px_rgba(0,0,0,0.8)] mb-16">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-800 via-red-600 to-red-800 px-5 py-3.5 flex items-center justify-between border-b border-red-500/40">
            <div className="flex items-center gap-2.5">
              <Truck className="w-5 h-5 text-white" />
              <span className="text-base sm:text-lg font-heading font-black tracking-wider uppercase text-white">
                FRETES POR REGIÃO
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-red-100 bg-red-950/60 px-2 py-0.5 rounded border border-red-400/30">
              {SHIPPING_RATES.length} REGIÕES
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-900/90 text-neutral-300 text-[11px] sm:text-xs font-mono font-bold tracking-wider uppercase border-b border-neutral-800">
                  <th scope="col" className="py-3 px-5 sm:px-6 text-left font-bold text-white">
                    REGIÃO
                  </th>
                  <th scope="col" className="py-3 px-5 sm:px-6 text-right font-bold text-white">
                    VALOR DO FRETE
                  </th>
                </tr>
              </thead>
              <tbody>
                {SHIPPING_RATES.map((item, index) => {
                  const isAlternate = index % 2 === 1;
                  return (
                    <tr
                      key={item.id}
                      className={`border-b border-neutral-800/60 transition-colors hover:bg-neutral-800/40 ${
                        isAlternate ? 'bg-neutral-900/40' : 'bg-black'
                      }`}
                    >
                      {/* Região com ícone discreto de caminhão em vermelho */}
                      <td className="py-3.5 sm:py-4 px-5 sm:px-6 text-left">
                        <div className="flex items-center gap-3">
                          <Truck className="w-4 h-4 text-red-500 shrink-0" />
                          <span className="text-sm sm:text-base font-semibold text-neutral-100">
                            {item.region}
                          </span>
                        </div>
                      </td>

                      {/* Valor do Frete */}
                      <td className="py-3.5 sm:py-4 px-5 sm:px-6 text-right font-mono text-sm sm:text-base font-bold text-red-500 whitespace-nowrap tabular-nums">
                        {item.price}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 6. ÁREA INFORMATIVA INFERIOR (3 Elementos) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
          {/* Elemento 1: Caminhão */}
          <div className="flex flex-col items-center text-center p-6 bg-neutral-950/80 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-neutral-900 border border-red-600/40 flex items-center justify-center text-red-500 mb-4 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
              <Truck className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-xs sm:text-sm font-heading font-black tracking-widest uppercase text-neutral-100">
              ENVIO SEGURO E RÁPIDO
            </h3>
          </div>

          {/* Elemento 2: Escudo */}
          <div className="flex flex-col items-center text-center p-6 bg-neutral-950/80 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-neutral-900 border border-red-600/40 flex items-center justify-center text-red-500 mb-4 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
              <ShieldCheck className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-xs sm:text-sm font-heading font-black tracking-widest uppercase text-neutral-100">
              CÓDIGO DE RASTREIO APÓS O ENVIO
            </h3>
          </div>

          {/* Elemento 3: Caixa */}
          <div className="flex flex-col items-center text-center p-6 bg-neutral-950/80 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors">
            <div className="w-12 h-12 rounded-lg bg-neutral-900 border border-red-600/40 flex items-center justify-center text-red-500 mb-4 shadow-[0_0_15px_rgba(220,38,38,0.2)]">
              <Package className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-xs sm:text-sm font-heading font-black tracking-widest uppercase text-neutral-100">
              EMBALAGEM DISCRETA
            </h3>
          </div>
        </div>

        {/* Closing Slogan Banner */}
        <div className="text-center py-6 border-t border-b border-neutral-900">
          <p className="text-sm sm:text-base font-heading font-black tracking-[0.2em] uppercase text-metallic mb-1">
            QUALIDADE GENOMA LABS
          </p>
          <p className="text-lg sm:text-2xl md:text-3xl font-heading font-black tracking-wider uppercase text-red-500 drop-shadow-[0_0_15px_rgba(220,38,38,0.3)]">
            DO SEU PEDIDO ATÉ VOCÊ!
          </p>
        </div>

      </div>
    </section>
  );
};
