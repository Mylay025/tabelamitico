import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { ProductsSection } from './components/ProductsSection.tsx';
import { QuoteSection } from './components/QuoteSection.tsx';
import { QuoteDrawer } from './components/QuoteDrawer.tsx';
import { CustomerFormModal } from './components/CustomerFormModal.tsx';
import { FloatingQuoteBar } from './components/FloatingQuoteBar.tsx';
import { ShippingSection } from './components/ShippingSection.tsx';
import { WhatsAppButton } from './components/WhatsAppButton.tsx';
import { WhatsAppConfigModal } from './components/WhatsAppConfigModal.tsx';
import { Footer } from './components/Footer.tsx';
import { ProductItem } from './data/products.ts';
import { QuoteItem } from './types/quote.ts';

export default function App() {
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  // Quote items state persisted in localStorage for seamless experience
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>(() => {
    try {
      const saved = localStorage.getItem('genoma_quote_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('genoma_quote_items', JSON.stringify(quoteItems));
    } catch {
      // ignore
    }
  }, [quoteItems]);

  // Toggle product selection: adds with qty 1 or removes if already in list
  const handleToggleProduct = (product: ProductItem) => {
    setQuoteItems((prev) => {
      const exists = prev.some((item) => item.product.id === product.id);
      if (exists) {
        return prev.filter((item) => item.product.id !== product.id);
      } else {
        return [...prev, { product, quantity: 1 }];
      }
    });
  };

  // Update item quantity (minimum 1, no zeros or negatives)
  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    const validQty = Math.max(1, Math.floor(newQuantity));
    setQuoteItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: validQty } : item
      )
    );
  };

  // Remove individual item
  const handleRemoveItem = (productId: string) => {
    setQuoteItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  // Clear all items from quote
  const handleClearAll = () => {
    setQuoteItems([]);
  };

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col selection:bg-red-600 selection:text-white">
      {/* Top Navigation */}
      <Header
        onOpenWhatsAppConfig={() => setConfigModalOpen(true)}
        quoteCount={quoteItems.length}
        onOpenQuote={() => setIsDrawerOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero onOpenWhatsAppConfig={() => setConfigModalOpen(true)} />

        {/* Products Section with direct row-selection */}
        <ProductsSection
          quoteItems={quoteItems}
          onToggleProduct={handleToggleProduct}
          onOpenQuote={() => setIsDrawerOpen(true)}
        />

        {/* Dedicated Budget / Quote Review Section */}
        <QuoteSection
          quoteItems={quoteItems}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearAll={handleClearAll}
          onOpenCustomerForm={() => setIsCustomerModalOpen(true)}
        />

        {/* Shipping & Assurance Section */}
        <ShippingSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Quick Access Floating Quote Bar (shows when items are selected) */}
      <FloatingQuoteBar
        quoteItems={quoteItems}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenCustomerForm={() => setIsCustomerModalOpen(true)}
      />

      {/* Slide-over Quote Drawer */}
      <QuoteDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        quoteItems={quoteItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearAll={handleClearAll}
        onOpenCustomerForm={() => setIsCustomerModalOpen(true)}
      />

      {/* Customer Registration & Delivery Form Modal */}
      <CustomerFormModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        quoteItems={quoteItems}
      />

      {/* Floating WhatsApp Action Button */}
      <WhatsAppButton
        onOpenConfig={() => setConfigModalOpen(true)}
        hasActiveQuote={quoteItems.length > 0}
      />

      {/* Admin WhatsApp Configuration Modal */}
      <WhatsAppConfigModal
        isOpen={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
      />
    </div>
  );
}
