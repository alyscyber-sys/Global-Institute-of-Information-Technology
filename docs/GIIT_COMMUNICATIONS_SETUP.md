# GIIT Communications Setup

GIIT uses one backend communications service. Keep all provider credentials in `server/.env`; never place them in frontend code or commit them.

## Channels

- Gmail SMTP: transactional email and account activation OTPs.
- Infobip Messages API: SMS.
- Infobip WhatsApp Business template API: approved WhatsApp templates.

## Gmail setup (temporary SMTP method)

1. Use a dedicated GIIT Gmail account.
2. Enable Google 2-Step Verification.
3. Create an App Password for the GIIT API.
4. Set these local values in `server/.env`:
   - `SMTP_HOST=smtp.gmail.com`
   - `SMTP_PORT=587`
   - `SMTP_SECURE=false`
   - `SMTP_USER=full Gmail address`
   - `SMTP_PASS=Google App Password`
   - `SMTP_FROM=GIIT Notifications <full Gmail address>`
   - `GIIT_ADMISSIONS_NOTIFY_EMAIL=full Gmail address`

Google recommends Sign in with Google/OAuth where supported; app passwords are a compatibility option and require 2-Step Verification. Do not use the normal Gmail password.

## Infobip setup

1. Create a GIIT business account at Infobip and verify the account.
2. Copy the account Base URL from the Infobip dashboard (for example, `https://xxxx.api.infobip.com`).
3. Create an API key with only the scopes required for SMS and WhatsApp message sending; keep the key private.
4. Enable Messages API and the SMS channel.
5. Register a GIIT SMS sender ID and complete any Uganda-specific carrier approval.
6. Complete WhatsApp Business onboarding with a GIIT-owned number and Meta Business verification as required.
7. Create and obtain approval for a WhatsApp Utility template for institutional notifications and an Authentication template for OTPs.
8. Set local values in `server/.env`:
   - `INFOBIP_BASE_URL=your account Base URL`
   - `INFOBIP_API_KEY=your API key`
   - `INFOBIP_SMS_SENDER=approved GIIT SMS sender`
   - `INFOBIP_WHATSAPP_SENDER=registered WhatsApp sender number`
   - `INFOBIP_WHATSAPP_TEST_TEMPLATE=approved test template name`
   - `INFOBIP_WHATSAPP_OTP_TEMPLATE=approved Authentication template name with one OTP body placeholder`
   - `INFOBIP_WHATSAPP_TEMPLATE_LANGUAGE=en`

WhatsApp template sends must match the approved template name, language, and placeholder order. Free-form WhatsApp messages are restricted to the customer-service messaging window after a user initiates contact.

## Verification

Restart the API after editing `server/.env`.

An administrator with `users:manage` permission can check configuration:
- `GET /api/admin/communications/status`

The same administrator can send a one-recipient test:
- `POST /api/admin/communications/test`
- Email/SMS JSON: `{"channel":"email","to":"recipient@example.com","text":"GIIT communications test"}`
- SMS JSON: `{"channel":"sms","to":"+2567XXXXXXXX","text":"GIIT SMS test"}`
- WhatsApp JSON: `{"channel":"whatsapp","to":"+2567XXXXXXXX","text":"GIIT WhatsApp test","templateName":"approved_template","placeholders":["Test"]}`

Use only your own verified test email/phone number. An HTTP success means the provider accepted the request; check its delivery report and the recipient device before treating it as delivered.

## Current implementation boundary

The API includes a central Infobip adapter, Gmail SMTP support, administrator-only configuration status and test endpoints, delivery-log support for email, SMS, and WhatsApp, and a student activation channel selector. Student OTP delivery uses the registered application phone for SMS/WhatsApp; WhatsApp requires the approved Authentication template with two placeholders in this order: student name, OTP. Live sending remains disabled until provider credentials, registered senders, and approved templates are supplied.
