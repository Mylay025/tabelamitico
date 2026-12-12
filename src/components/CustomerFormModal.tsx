import React, { useState } from 'react';
import { QuoteItem, CustomerFormData, INITIAL_CUSTOMER_FORM } from '../types/quote.ts';
import {
  calculateItemSubtotal,
  calculateTotal,
  calculateTotalUnits,
  formatCurrency,
  getWhatsAppQuoteUrl,
  generateWhatsAppMessage,
  maskPhone,
  maskCpf,
  maskCep,
} from '../utils/quote.ts';
import { calculateShippingByState, identifyState } from '../utils/shipping.ts';
import {
  X,
  Send,
  User,
  Phone,
  CreditCard,
  MapPin,
  Home,
  Building,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ArrowLeft,
  ShoppingCart,
  Truck,
} from 'lucide-react';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  quoteItems: QuoteItem[];
}

export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  quoteItems,
}) => {
  const [formData, setFormData] = useState<CustomerFormData>(() => {
    try {
      const saved = localStorage.getItem('genoma_customer_data');
      return saved ? JSON.parse(saved) : INITIAL_CUSTOMER_FORM;
    } catch {
      return INITIAL_CUSTOMER_FORM;
    }
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});
  const [copied, setCopied] = useState(false);
  const [isReadyToSend, setIsReadyToSend] = useState(false);

  if (!isOpen) return null;

  const totalProducts = calculateTotal(quoteItems);
  const totalUnits = calculateTotalUnits(quoteItems);

  // Cálculo automático do frete com base no campo Estado/UF preenchido
  const shippingInfo = formData.state ? calculateShippingByState(formData.state) : null;
  const shippingAmount = (shippingInfo && shippingInfo.hasRate && shippingInfo.priceNumber !== undefined)
    ? shippingInfo.priceNumber
    : 0;
  const finalTotal = totalProducts + shippingAmount;

  const handleChange = (field: keyof CustomerFormData, value: string) => {
    let formatted = value;
    if (field === 'phone') formatted = maskPhone(value);
    else if (field === 'cpf') formatted = maskCpf(value);
    else if (field === 'cep') formatted = maskCep(value);

    const updated = { ...formData, [field]: formatted };
    setFormData(updated);

    // Salva no storage para conveniência do usuário
    try {
      localStorage.setItem('genoma_customer_data', JSON.stringify(updated));
    } catch {
      // ignore
    }

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof CustomerFormData, string>> = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Informe o nome completo';
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Telefone/WhatsApp inválido';
    }
    if (!formData.cpf.trim() || formData.cpf.replace(/\D/g, '').length < 11) {
      newErrors.cpf = 'CPF incompleto (11 dígitos)';
    }
    if (!formData.address.trim()) newErrors.address = 'Informe o endereço (rua/av)';
    if (!formData.number.trim()) newErrors.number = 'Informe o número';
    if (!formData.neighborhood.trim()) newErrors.neighborhood = 'Informe o bairro';
    if (!formData.cep.trim() || formData.cep.replace(/\D/g, '').length < 8) {
      newErrors.cep = 'CEP incompleto';
    }
    if (!formData.city.trim()) newErrors.city = 'Informe a cidade';
    if (!formData.state.trim() || !identifyState(formData.state)) {
      newErrors.state = 'Informe um estado (UF) válido (ex: SP ou São Paulo)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirmForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsReadyToSend(true);
    }
  };

  const handleCopyMessage = () => {
    const msg = generateWhatsAppMessage(quoteItems, formData);
    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsAppUrl = getWhatsAppQuoteUrl(quoteItems, formData);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Accent Top Border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-700 via-red-500 to-red-700 z-10" />

        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-neutral-800/90 flex items-center justify-between shrink-0 bg-neutral-950">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              <h3 className="text-base sm:text-lg font-heading font-black text-white uppercase tracking-wider">
                {isReadyToSend ? 'Orçamento Pronto para Envio' : 'Dados para Envio do Orçamento'}
              </h3>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              {isReadyToSend
                ? 'Confira seus dados e clique no botão abaixo para encaminhar no WhatsApp'
                : 'Preencha os dados abaixo para liberar o botão de envio no WhatsApp'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-900 transition-colors"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Order Preview Strip */}
        <div className="px-5 py-2.5 bg-neutral-900/60 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-300 font-mono shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-3.5 h-3.5 text-red-500" />
            <span>
              {quoteItems.length} {quoteItems.length === 1 ? 'item' : 'itens'} ({totalUnits} unid.)
            </span>
          </div>
          <div className="flex items-center gap-3">
            {shippingInfo && shippingInfo.hasRate ? (
              <span className="text-neutral-400">
                Produtos: {formatCurrency(totalProducts)} + Frete ({shippingInfo.stateCode}): {shippingInfo.priceFormatted}
              </span>
            ) : null}
            <div>
              Total:{' '}
              <span className="text-red-500 font-bold text-sm font-heading tabular-nums">
                {formatCurrency(finalTotal)}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Body / Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {!isReadyToSend ? (
            /* STEP 1: FORMULÁRIO COMPLETO */
            <form id="customer-form" onSubmit={handleConfirmForm} className="space-y-4">
              <div className="p-3 bg-red-950/20 border border-red-600/30 rounded-xl text-xs text-neutral-300 flex items-center justify-between gap-3">
                <span>Preencha as informações para cadastro e cálculo automático do frete por estado.</span>
                {shippingInfo && shippingInfo.hasRate && (
                  <span className="text-emerald-400 font-mono font-bold shrink-0">
                    {shippingInfo.label}: {shippingInfo.priceFormatted}
                  </span>
                )}
              </div>

              {/* NOME COMPLETO & TELEFONE */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-red-500" />
                    <span>Nome Completo *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Silva"
                    value={formData.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.fullName
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.fullName && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.fullName}</span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-red-500" />
                    <span>Telefone / WhatsApp *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(95) 99999-9999"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white font-mono placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.phone
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.phone && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.phone}</span>
                  )}
                </div>
              </div>

              {/* CPF & CEP */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-red-500" />
                    <span>CPF *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="000.000.000-00"
                    value={formData.cpf}
                    onChange={(e) => handleChange('cpf', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white font-mono placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.cpf
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.cpf && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.cpf}</span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    <span>CEP *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="00000-000"
                    value={formData.cep}
                    onChange={(e) => handleChange('cep', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white font-mono placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.cep
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.cep && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.cep}</span>
                  )}
                </div>
              </div>

              {/* ENDEREÇO & NÚMERO */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-red-500" />
                    <span>Endereço (Rua / Avenida) *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Rua das Flores"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.address
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.address && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.address}</span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Número *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="123"
                    value={formData.number}
                    onChange={(e) => handleChange('number', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.number
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.number && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.number}</span>
                  )}
                </div>
              </div>

              {/* COMPLEMENTO & BAIRRO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Complemento <span className="text-neutral-500 lowercase">(opcional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Apto 42, Bloco B..."
                    value={formData.complement}
                    onChange={(e) => handleChange('complement', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-neutral-900 border border-neutral-800 focus:border-red-600 focus:ring-1 focus:ring-red-600 rounded-lg text-xs sm:text-sm text-white placeholder:text-neutral-600 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-red-500" />
                    <span>Bairro *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Centro"
                    value={formData.neighborhood}
                    onChange={(e) => handleChange('neighborhood', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.neighborhood
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.neighborhood && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.neighborhood}</span>
                  )}
                </div>
              </div>

              {/* CIDADE & ESTADO (UF) COM IDENTIFICAÇÃO AUTOMÁTICA */}
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3.5">
                <div className="col-span-2 sm:col-span-3">
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: São Paulo"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.city
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.city && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.city}</span>
                  )}
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Estado (UF) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: SP ou São Paulo"
                    value={formData.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                    className={`w-full px-3.5 py-2.5 bg-neutral-900 border rounded-lg text-xs sm:text-sm text-white font-mono uppercase text-center placeholder:text-neutral-600 focus:outline-none focus:ring-1 transition-colors ${
                      errors.state
                        ? 'border-red-600 focus:border-red-600 focus:ring-red-600'
                        : 'border-neutral-800 focus:border-red-600 focus:ring-red-600'
                    }`}
                  />
                  {errors.state && (
                    <span className="text-[11px] text-red-400 mt-1 block">{errors.state}</span>
                  )}
                </div>
              </div>

              {/* Feedback dinâmico do Frete calculado */}
              {formData.state && (
                <div className={`p-3 rounded-lg border text-xs font-mono flex items-center justify-between ${
                  shippingInfo && shippingInfo.hasRate
                    ? 'bg-neutral-900/80 border-emerald-500/40 text-emerald-300'
                    : 'bg-neutral-900/80 border-amber-500/40 text-amber-300'
                }`}>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 shrink-0 text-red-500" />
                    <span>
                      {shippingInfo && shippingInfo.hasRate
                        ? `${shippingInfo.label} (${shippingInfo.regionName}):`
                        : (shippingInfo?.message || 'Frete a consultar com o vendedor')}
                    </span>
                  </div>
                  {shippingInfo && shippingInfo.hasRate && (
                    <span className="font-bold text-sm text-emerald-400">{shippingInfo.priceFormatted}</span>
                  )}
                </div>
              )}
            </form>
          ) : (
            /* STEP 2: DADOS CONFIRMADOS & BOTÃO LIBERADO */
            <div className="space-y-4">
              <div className="p-4 bg-emerald-950/40 border border-emerald-500/50 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-neutral-200">
                  <p className="font-bold text-white text-sm">Formulário validado com sucesso!</p>
                  <p className="text-neutral-300 mt-0.5">
                    O botão de envio direto pelo WhatsApp está liberado com os produtos, o frete automático calculado e o resumo do orçamento.
                  </p>
                </div>
              </div>

              {/* Resumo unificado conforme mensagem enviada */}
              <div className="p-4 bg-neutral-900/90 rounded-xl border border-neutral-800 text-xs font-mono space-y-2 text-neutral-300">
                <div className="text-neutral-400 font-bold border-b border-neutral-800 pb-1.5 mb-2 uppercase flex items-center justify-between">
                  <span>PRÉVIA DA MENSAGEM DO WHATSAPP</span>
                  <span className="text-red-500 font-bold">{formatCurrency(finalTotal)}</span>
                </div>

                <div className="text-neutral-400 italic mb-3">
                  Olá! Gostaria de solicitar um orçamento para os seguintes produtos.
                </div>

                <div className="space-y-1 border-b border-neutral-800/80 pb-2.5">
                  <div><span className="text-neutral-500 font-semibold">NOME COMPLETO:</span> {formData.fullName}</div>
                  <div><span className="text-neutral-500 font-semibold">TELEFONE:</span> {formData.phone}</div>
                  <div><span className="text-neutral-500 font-semibold">CPF:</span> {formData.cpf}</div>
                  <div><span className="text-neutral-500 font-semibold">ENDEREÇO:</span> {formData.address}</div>
                  <div><span className="text-neutral-500 font-semibold">NÚMERO:</span> {formData.number}</div>
                  <div><span className="text-neutral-500 font-semibold">COMPLEMENTO:</span> {formData.complement || 'Não informado'}</div>
                  <div><span className="text-neutral-500 font-semibold">BAIRRO:</span> {formData.neighborhood}</div>
                  <div><span className="text-neutral-500 font-semibold">CEP:</span> {formData.cep}</div>
                  <div><span className="text-neutral-500 font-semibold">CIDADE:</span> {formData.city}</div>
                  <div><span className="text-neutral-500 font-semibold">ESTADO:</span> {formData.state}</div>
                  <div>
                    <span className="text-neutral-500 font-semibold">FRETE:</span>{' '}
                    {shippingInfo && shippingInfo.hasRate ? shippingInfo.priceFormatted : ''}
                  </div>
                </div>

                <div className="pt-1 space-y-2 border-b border-neutral-800/80 pb-2.5">
                  <div className="text-white font-bold tracking-wider">PEDIDO:</div>
                  {quoteItems.map((item, index) => {
                    const subtotal = calculateItemSubtotal(item);
                    return (
                      <div key={item.product.id} className="pl-2 border-l-2 border-red-600/60 text-[11px] space-y-0.5">
                        <div className="text-white font-semibold">{index + 1}. {item.product.name}</div>
                        <div className="text-neutral-400">Descrição: {item.product.concentration}</div>
                        <div className="text-neutral-400">Valor unitário: {item.product.price}</div>
                        <div className="text-neutral-400">Quantidade: {item.quantity}</div>
                        <div className="text-red-400 font-bold">Subtotal: {formatCurrency(subtotal)}</div>
                      </div>
                    );
                  })}
                </div>

                {/* RESUMO DO ORÇAMENTO */}
                <div className="pt-1 space-y-1 text-xs">
                  <div className="text-white font-bold tracking-wider mb-1">RESUMO DO ORÇAMENTO:</div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Subtotal dos produtos:</span>
                    <span>{formatCurrency(totalProducts)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>
                      {shippingInfo && shippingInfo.hasRate
                        ? `Frete (${shippingInfo.stateName || shippingInfo.regionName} - ${shippingInfo.stateCode}):`
                        : 'Frete:'}
                    </span>
                    <span>
                      {shippingInfo && shippingInfo.hasRate
                        ? shippingInfo.priceFormatted
                        : 'A consultar com o vendedor'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-neutral-800 font-bold text-sm text-red-500 flex justify-between">
                    <span>{shippingInfo && shippingInfo.hasRate ? 'VALOR TOTAL:' : 'Total dos produtos:'}</span>
                    <span>{formatCurrency(finalTotal)}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsReadyToSend(false)}
                className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Editar dados preenchidos</span>
              </button>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 bg-neutral-900/90 border-t border-neutral-800 flex flex-col-reverse sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
          >
            Cancelar
          </button>

          <div className="w-full sm:w-auto flex items-center gap-2">
            {!isReadyToSend ? (
              <button
                type="submit"
                form="customer-form"
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-lg shadow-lg shadow-red-950 text-xs font-heading font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <span>Validar e Liberar WhatsApp</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="px-3.5 py-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-700 rounded-lg text-xs font-bold uppercase text-neutral-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
                  title="Copiar texto completo"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>

                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-none px-6 py-3 bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white rounded-lg shadow-[0_4px_25px_rgba(16,185,129,0.5)] text-xs font-heading font-black uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all duration-150 active:scale-95"
                >
                  <Send className="w-4 h-4 text-white" />
                  <span>ENCAMINHAR NO WHATSAPP</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
