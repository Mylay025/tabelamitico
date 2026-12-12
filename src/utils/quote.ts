import { QuoteItem, CustomerFormData } from '../types/quote.ts';
import { calculateShippingByState } from './shipping.ts';

export const WHATSAPP_QUOTE_BASE_URL = 'https://wa.me/595993059460';

/**
 * Converte uma string de valor monetário (ex: "R$ 140,00" ou "R$ 1.250,50") para número float.
 */
export function parsePrice(priceStr: string): number {
  if (!priceStr) return 0;
  // Remove R$, espaços, e pontos de milhar, troca vírgula por ponto
  const clean = priceStr
    .replace(/R\$/gi, '')
    .trim()
    .replace(/\./g, '')
    .replace(',', '.');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
}

/**
 * Formata um número em formato monetário Real brasileiro (ex: "R$ 140,00").
 */
export function formatCurrency(amount: number): string {
  return amount.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

/**
 * Calcula o subtotal de um item do orçamento.
 */
export function calculateItemSubtotal(item: QuoteItem): number {
  const unitPrice = parsePrice(item.product.price);
  return unitPrice * item.quantity;
}

/**
 * Calcula o total geral de todos os itens do orçamento.
 */
export function calculateTotal(items: QuoteItem[]): number {
  return items.reduce((acc, item) => acc + calculateItemSubtotal(item), 0);
}

/**
 * Calcula a quantidade total de unidades selecionadas.
 */
export function calculateTotalUnits(items: QuoteItem[]): number {
  return items.reduce((acc, item) => acc + item.quantity, 0);
}

/**
 * Formata máscara de telefone brasileiro: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
 */
export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

/**
 * Formata máscara de CPF: XXX.XXX.XXX-XX
 */
export function maskCpf(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

/**
 * Formata máscara de CEP: XXXXX-XXX
 */
export function maskCep(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`;
}

/**
 * Gera o texto formatado para envio no WhatsApp com produtos, dados cadastrais e RESUMO DO ORÇAMENTO.
 */
export function generateWhatsAppMessage(items: QuoteItem[], customer?: CustomerFormData): string {
  if (items.length === 0) return '';

  const header = 'Olá! Gostaria de solicitar um orçamento para os seguintes produtos.\n\n';

  // Informações do cliente
  let customerInfo = '';
  let shippingCalc = customer?.state ? calculateShippingByState(customer.state) : null;

  if (customer && customer.fullName.trim()) {
    const freteDisplay = shippingCalc && shippingCalc.hasRate && shippingCalc.priceFormatted
      ? shippingCalc.priceFormatted
      : '';

    customerInfo =
      `NOME COMPLETO: ${customer.fullName.trim()}\n` +
      `TELEFONE: ${customer.phone.trim()}\n` +
      `CPF: ${customer.cpf.trim()}\n` +
      `ENDEREÇO: ${customer.address.trim()}\n` +
      `NÚMERO: ${customer.number.trim()}\n` +
      `COMPLEMENTO: ${customer.complement.trim() || 'Não informado'}\n` +
      `BAIRRO: ${customer.neighborhood.trim()}\n` +
      `CEP: ${customer.cep.trim()}\n` +
      `CIDADE: ${customer.city.trim()}\n` +
      `ESTADO: ${customer.state.trim()}\n` +
      `FRETE: ${freteDisplay}\n`;
  }

  // Lista dos produtos
  const productLines = items
    .map((item, index) => {
      const num = index + 1;
      const name = item.product.name;
      const desc = item.product.concentration || 'Padrão';
      const unit = item.product.price;
      const qty = item.quantity;
      const subtotal = formatCurrency(calculateItemSubtotal(item));

      return (
        `${num}. ${name}\n` +
        `   Descrição: ${desc}\n` +
        `   Valor unitário: ${unit}\n` +
        `   Quantidade: ${qty}\n` +
        `   Subtotal: ${subtotal}`
      );
    })
    .join('\n\n');

  // Cálculos financeiros
  const subtotalProducts = calculateTotal(items);

  let summarySection = '';
  if (shippingCalc && shippingCalc.hasRate && shippingCalc.priceNumber !== undefined) {
    const finalTotal = subtotalProducts + shippingCalc.priceNumber;
    const freteDesc = `${shippingCalc.stateName || shippingCalc.regionName} - ${shippingCalc.stateCode}`;

    summarySection =
      `\n\nRESUMO DO ORÇAMENTO:\n\n` +
      `Subtotal dos produtos: ${formatCurrency(subtotalProducts)}\n` +
      `Frete (${freteDesc}): ${shippingCalc.priceFormatted}\n\n` +
      `VALOR TOTAL: ${formatCurrency(finalTotal)}`;
  } else if (customer && customer.state.trim()) {
    summarySection =
      `\n\nRESUMO DO ORÇAMENTO:\n\n` +
      `Subtotal dos produtos: ${formatCurrency(subtotalProducts)}\n` +
      `Frete: A consultar com o vendedor\n\n` +
      `Total dos produtos: ${formatCurrency(subtotalProducts)} (frete sob consulta)`;
  } else {
    summarySection = `\n\nTotal estimado: ${formatCurrency(subtotalProducts)}`;
  }

  return `${header}${customerInfo}PEDIDO:\n${productLines}${summarySection}`;
}

/**
 * Gera o link completo para o WhatsApp com a mensagem codificada em URL.
 */
export function getWhatsAppQuoteUrl(items: QuoteItem[], customer?: CustomerFormData): string {
  const message = generateWhatsAppMessage(items, customer);
  if (!message) {
    return WHATSAPP_QUOTE_BASE_URL;
  }
  const separator = WHATSAPP_QUOTE_BASE_URL.includes('?') ? '&' : '?';
  return `${WHATSAPP_QUOTE_BASE_URL}${separator}text=${encodeURIComponent(message)}`;
}
