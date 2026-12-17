# GIIT account activation and email delivery

## Student onboarding sequence

1. Applicant submits the public admissions form and receives an application reference such as `GIIT-APP-2026-XXXXXXXX`. This is not a student registration number and does not create a login account.
2. Admissions reviews the application and records an admission offer.
3. Admissions provisions the student identity. This step requires a currently active, approved and accredited programme. GIIT then generates a student number such as `GIIT/2026/000001` and creates a pending account.
4. The student activates using either:
   - **Administrator code:** the 22-character one-time code issued during provisioning; expires after seven days.
   - **Student number/application reference:** enter the generated student number (or application reference), the email recorded on the application, request a six-digit email code, enter that code and create a password. The email code expires after ten minutes and allows up to five attempts.
5. Student signs in using the GIIT student registration number and the password they created.

## Configure SMTP for email verification

Set these variables in `server/.env` using credentials for a verified institutional mail account/provider:

```env
SMTP_HOST=smtp.your-provider.example
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password-or-app-password
SMTP_FROM=GIIT Admissions <admissions@your-verified-domain.example>
GIIT_ADMISSIONS_NOTIFY_EMAIL=admissions@your-verified-domain.example
```

Use port 465 with `SMTP_SECURE=true` if required by the provider. Keep credentials private and never commit `server/.env`.

Restart the API after adding configuration. Without SMTP configuration, the student-number email-code option returns a clear service-not-configured response; the administrator-issued code remains available.

## Notification records

Migration `017_activation_otp_notifications.sql` creates hashed OTP storage and an email/SMS delivery log. OTP values are never stored in plaintext. Delivery status and provider message identifiers/errors are recorded. When SMTP is configured, new applications trigger a confirmation email to the applicant and an alert to `GIIT_ADMISSIONS_NOTIFY_EMAIL`. SMS delivery is not yet connected to a provider.

## Troubleshooting

- `GIIT-APP-...` is an application reference, not proof that a student account has been created. Admissions must provision the account first.
- `GIIT/YYYY/NNNNNN` is the student registration number generated during provisioning.
- If no student number exists, check that the application has an offer and that its programme is active, approved, accredited and within its accreditation validity period.
- If email OTP cannot be sent, check SMTP variables and provider logs; use the private admin code meanwhile.
