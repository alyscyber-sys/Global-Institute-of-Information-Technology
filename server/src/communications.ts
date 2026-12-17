const baseUrl = (process.env.INFOBIP_BASE_URL || '').replace(/\/+$/, '')
const apiKey = process.env.INFOBIP_API_KEY || ''
const smsSender = process.env.INFOBIP_SMS_SENDER || ''
const whatsappSender = process.env.INFOBIP_WHATSAPP_SENDER || ''

export function getInfobipStatus() {
  return {
    provider: 'Infobip',
    apiConfigured: Boolean(baseUrl && apiKey),
    smsConfigured: Boolean(baseUrl && apiKey && smsSender),
    whatsappConfigured: Boolean(baseUrl && apiKey && whatsappSender),
    whatsappTemplateConfigured: Boolean(process.env.INFOBIP_WHATSAPP_TEST_TEMPLATE),
    whatsappOtpTemplateConfigured: Boolean(process.env.INFOBIP_WHATSAPP_OTP_TEMPLATE),
  }
}

function normalizePhone(value: string) {
  const phone = value.replace(/[\s()-]/g, '')
  if (!/^\+?[1-9]\d{7,14}$/.test(phone)) {
    throw new Error('Enter a valid phone number in international format, for example +2567XXXXXXXX.')
  }
  return phone.replace(/^\+/, '')
}

async function postInfobip(path: string, payload: unknown) {
  if (!baseUrl || !apiKey) {
    throw new Error('Infobip is not configured. Set INFOBIP_BASE_URL and INFOBIP_API_KEY in server/.env.')
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `App ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  })
  const body = await response.json().catch(() => ({})) as { requestError?: { serviceException?: { text?: string } }; messages?: Array<{ messageId?: string; status?: { name?: string } }> }
  if (!response.ok) {
    const detail = body.requestError?.serviceException?.text
    throw new Error(detail ? `Infobip rejected the request: ${detail}` : `Infobip request failed with HTTP ${response.status}.`)
  }
  return body
}

export async function sendInfobipSms(to: string, text: string) {
  if (!smsSender) throw new Error('Set INFOBIP_SMS_SENDER after registering the GIIT SMS sender.')
  const body = await postInfobip('/messages-api/1/messages', {
    messages: [{
      channel: 'SMS',
      sender: smsSender,
      destinations: [{ to: normalizePhone(to) }],
      content: { body: { text, type: 'TEXT' } },
    }],
  })
  return body.messages?.[0] || body
}

export async function sendInfobipWhatsAppTemplate(to: string, placeholders: string[], templateName?: string) {
  if (!whatsappSender) throw new Error('Set INFOBIP_WHATSAPP_SENDER after registering the GIIT WhatsApp Business number.')
  const name = templateName || process.env.INFOBIP_WHATSAPP_TEST_TEMPLATE || ''
  if (!name) throw new Error('Set INFOBIP_WHATSAPP_TEST_TEMPLATE to an approved WhatsApp template name.')
  const language = process.env.INFOBIP_WHATSAPP_TEMPLATE_LANGUAGE || 'en'
  const body = await postInfobip('/whatsapp/1/message/template', {
    messages: [{
      from: whatsappSender,
      to: normalizePhone(to),
      content: {
        templateName: name,
        templateData: { body: { placeholders } },
        language,
      },
    }],
  })
  return body.messages?.[0] || body
}
