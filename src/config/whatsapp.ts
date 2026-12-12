/**
 * Configuração de contato via WhatsApp para a Genoma Labs
 * 
 * INSTRUÇÃO:
 * Para definir o número do vendedor, insira o telefone no formato internacional:
 * 55 + DDD + Número (apenas dígitos, sem espaços, traços ou parênteses).
 * Exemplo: '5511999998888'
 * 
 * Se deixado vazio (''), o botão permanecerá em estado de espera até a definição.
 */
export const WHATSAPP_NUMBER: string = '595993059460';

export const DEFAULT_WHATSAPP_MESSAGE: string = 
  'Olá! Acessei a página da Genoma Labs e gostaria de obter informações.';

/**
 * Função utilitária para gerar o link do WhatsApp
 */
export function getWhatsAppUrl(customNumber?: string, customMessage?: string): string | null {
  const phone = (customNumber || WHATSAPP_NUMBER).trim().replace(/\D/g, '');
  if (!phone) {
    return null;
  }
  const message = encodeURIComponent(customMessage || DEFAULT_WHATSAPP_MESSAGE);
  return `https://wa.me/${phone}?text=${message}`;
}
