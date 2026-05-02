/** Business WhatsApp (E.164, with country code). */
export const CONTACT_WHATSAPP_E164 = "+8801798455344"

export function contactWhatsAppChatUrl(): string {
  const digits = CONTACT_WHATSAPP_E164.replace(/\D/g, "")
  return `https://wa.me/${digits}`
}
