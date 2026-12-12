import React from 'react';
import { Logo } from './Logo.tsx';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-black border-t border-neutral-900 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-2">
            <Logo size="sm" />
            <p className="text-xs text-neutral-500 font-mono tracking-wider">
              QUALIDADE | SEGURANÇA | RESULTADOS
            </p>
          </div>

          {/* Quick anchor links */}
          <div className="flex items-center gap-6 text-xs uppercase font-bold tracking-wider text-neutral-400">
            <a href="#produtos" className="hover:text-red-500 transition-colors">
              Produtos
            </a>
            <a href="#orcamento" className="hover:text-red-500 transition-colors">
              Orçamento
            </a>
            <a href="#fretes" className="hover:text-red-500 transition-colors">
              Fretes
            </a>
          </div>

          {/* Copyright notice */}
          <div className="text-center md:text-right text-xs text-neutral-600 font-mono">
            <span>&copy; {new Date().getFullYear()} GENOMA LABS. Todos os direitos reservados.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
