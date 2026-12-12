import React, { useState } from 'react';
import { Logo } from './Logo.tsx';
import { Menu, X, ArrowRight, ShoppingCart } from 'lucide-react';
import { WHATSAPP_NUMBER, DEFAULT_WHATSAPP_MESSAGE, getWhatsAppUrl } from '../config/whatsapp.ts';

interface HeaderProps {
  onOpenWhatsAppConfig?: () => void;
  quoteCount?: number;
  onOpenQuote?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenWhatsAppConfig,
  quoteCount = 0,
  onOpenQuote,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check WhatsApp status
  const currentNumber = WHATSAPP_NUMBER || (typeof window !== 'undefined' ? localStorage.getItem('genoma_whatsapp_number') || '' : '');
  const isWhatsAppConfigured = Boolean(currentNumber.trim().replace(/\D/g, ''));
  const whatsAppUrl = isWhatsAppConfigured ? getWhatsAppUrl(currentNumber, DEFAULT_WHATSAPP_MESSAGE) : null;

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    if (!isWhatsAppConfigured) {
      e.preventDefault();
      if (onOpenWhatsAppConfig) {
        onOpenWhatsAppConfig();
      }
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-black/90 backdrop-blur-md border-b border-neutral-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 md:gap-8 h-20">
          {/* Zone 1: Brand Wordmark */}
          <a href="#" className="flex items-center shrink-0 hover:opacity-90 transition-opacity">
            <Logo size="md" />
          </a>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold tracking-wider uppercase text-neutral-300">
            <a
              href="#produtos"
              className="hover:text-white hover:text-red-500 transition-colors whitespace-nowrap shrink-0 py-2 border-b-2 border-transparent hover:border-red-600"
            >
              Produtos
            </a>

            <a
              href="#orcamento"
              onClick={(e) => {
                if (onOpenQuote && quoteCount > 0) {
                  // If drawer exists or wants to jump
                }
              }}
              className="hover:text-white hover:text-red-500 transition-colors whitespace-nowrap shrink-0 py-2 border-b-2 border-transparent hover:border-red-600 flex items-center gap-1.5"
            >
              <span>Orçamento</span>
              {quoteCount > 0 && (
                <span className="bg-red-600 text-white text-[11px] font-mono px-1.5 py-0.2 rounded-full font-bold">
                  {quoteCount}
                </span>
              )}
            </a>

            <a
              href="#fretes"
              className="hover:text-white hover:text-red-500 transition-colors whitespace-nowrap shrink-0 py-2 border-b-2 border-transparent hover:border-red-600"
            >
              Fretes
            </a>

            <a
              href={isWhatsAppConfigured && whatsAppUrl ? whatsAppUrl : '#contato'}
              onClick={handleWhatsAppClick}
              target={isWhatsAppConfigured ? '_blank' : undefined}
              rel={isWhatsAppConfigured ? 'noopener noreferrer' : undefined}
              className="hover:text-white hover:text-red-500 transition-colors whitespace-nowrap shrink-0 py-2 border-b-2 border-transparent hover:border-red-600 flex items-center gap-1.5"
            >
              <span>Fale com o vendedor</span>
            </a>
          </nav>

          {/* Zone 3: Primary CTA Button & Quick Quote Cart */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            {quoteCount > 0 && onOpenQuote && (
              <button
                type="button"
                onClick={onOpenQuote}
                className="flex items-center gap-2 px-3.5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 hover:border-red-600 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
                title="Ver lista de orçamento"
              >
                <ShoppingCart className="w-4 h-4 text-red-500" />
                <span>Orçamento ({quoteCount})</span>
              </button>
            )}

            {isWhatsAppConfigured && whatsAppUrl ? (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 active:from-red-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg border border-red-500/30 shadow-md shadow-red-950/40 transition-all hover:scale-[1.02] whitespace-nowrap shrink-0"
              >
                <span>Falar com o vendedor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenWhatsAppConfig}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 active:from-red-800 text-white text-xs font-bold uppercase tracking-wider rounded-lg border border-red-500/30 shadow-md shadow-red-950/40 transition-all hover:scale-[1.02] whitespace-nowrap shrink-0"
                title="Configurar número de WhatsApp"
              >
                <span>Falar com o vendedor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile Menu Trigger & Cart button */}
          <div className="flex md:hidden items-center gap-2">
            {quoteCount > 0 && onOpenQuote && (
              <button
                type="button"
                onClick={onOpenQuote}
                className="relative p-2 text-neutral-200 bg-neutral-900 border border-neutral-800 rounded-lg"
                aria-label="Abrir orçamento"
              >
                <ShoppingCart className="w-5 h-5 text-red-500" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                  {quoteCount}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-300 hover:text-white rounded-lg border border-neutral-800 bg-neutral-900/60 transition-colors"
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-800 bg-neutral-950/98 px-6 py-6 space-y-4 animate-fadeIn">
          <nav className="flex flex-col space-y-3">
            <a
              href="#produtos"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-bold tracking-wider uppercase text-neutral-200 hover:text-red-500 py-2 border-b border-neutral-900 flex items-center justify-between"
            >
              <span>Produtos</span>
              <ArrowRight className="w-4 h-4 text-red-600" />
            </a>

            <a
              href="#orcamento"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-bold tracking-wider uppercase text-neutral-200 hover:text-red-500 py-2 border-b border-neutral-900 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span>Orçamento</span>
                {quoteCount > 0 && (
                  <span className="bg-red-600 text-white text-xs font-mono px-2 py-0.5 rounded-full font-bold">
                    {quoteCount}
                  </span>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-red-600" />
            </a>

            <a
              href="#fretes"
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-bold tracking-wider uppercase text-neutral-200 hover:text-red-500 py-2 border-b border-neutral-900 flex items-center justify-between"
            >
              <span>Fretes</span>
              <ArrowRight className="w-4 h-4 text-red-600" />
            </a>

            <a
              href={isWhatsAppConfigured && whatsAppUrl ? whatsAppUrl : '#contato'}
              onClick={(e) => {
                setMobileMenuOpen(false);
                handleWhatsAppClick(e);
              }}
              target={isWhatsAppConfigured ? '_blank' : undefined}
              rel={isWhatsAppConfigured ? 'noopener noreferrer' : undefined}
              className="text-base font-bold tracking-wider uppercase text-neutral-200 hover:text-red-500 py-2 border-b border-neutral-900 flex items-center justify-between"
            >
              <span>Fale com o vendedor</span>
              <ArrowRight className="w-4 h-4 text-red-600" />
            </a>
          </nav>

          <div className="pt-2">
            {isWhatsAppConfigured && whatsAppUrl ? (
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-center uppercase tracking-wider text-xs rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-red-950"
              >
                <span>Falar com o vendedor</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenWhatsAppConfig) onOpenWhatsAppConfig();
                }}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-center uppercase tracking-wider text-xs rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-red-950"
              >
                <span>Falar com o vendedor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
