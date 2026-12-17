# GIIT Lecturer Portal Access and Teaching Workflow

Updated: 16 December 2026
Project: D:\\Victoria

## Lecturer applies for portal access

1. Open http://localhost:5173/ and choose **Lecturer / staff portal access request**.
2. Submit legal name, email, phone, GIIT staff/appointment number, department, qualifications/experience and requested course units.
3. Submission is a request only. It does not create an account or grant access.
4. GIIT HR verifies the appointment and staff number. Academic Affairs verifies department and teaching responsibilities.

## Administrator reviews and provisions

1. Sign in as an authorised GIIT Administrator.
2. Open **Identity & Access Management**.
3. Select **Lecturer applications**.
4. Select **Start review** while HR and Academic Affairs checks are in progress.
5. Select **Approve request** only after the staff appointment and teaching eligibility are confirmed.
6. Select **Create lecturer account & issue token**.
7. Choose an institutional username. The system creates a disabled staff account with the lecturer role and a random unusable initial password.
8. Copy the one-time activation token and send it privately to the verified lecturer. The token is displayed only at issuance and expires after seven days.

## Lecturer activates and signs in

1. Lecturer opens http://localhost:5173/.
2. Select **Activate a new GIIT account**.
3. Enter the one-time activation token and create/confirm a personal password (minimum 8 characters).
4. Return to sign-in and use the institutional username or registered email with the new password.
5. Open **Staff Workspace**. The lecturer role opens the Lecturer Teaching Portal.
6. The account remains usable for subsequent sign-ins with its password; the activation token is not a permanent login token and cannot be reused.

## Allocate courses before teaching access

1. Administrator or Academic Affairs Officer signs in.
2. Open Staff Workspace → **Academic Operations & Learning Registry**.
3. In **Allocate course to lecturer**, choose the verified lecturer and the published course offering.
4. Save the teaching allocation.
5. The lecturer refreshes **My teaching courses**. Only allocated offerings appear.

A lecturer account with no allocation can sign in but sees an empty teaching course list. Course allocation is separate from account approval.

## Lecturer portal capabilities

- View allocated course offerings and approved student enrolment totals.
- Publish lecture notes, slides, readings, assignments, revision exercises and announcements.
- Upload permitted PDF, DOCX, PPTX, XLSX, TXT and ODT files (maximum 25 MB).
- Publish past examination papers only where the institution has publication rights, such as documented permission, open licence, institution ownership or public-domain status.
- Generate a time-limited QR attendance session.
- View attendance records for their own sessions and allocated offerings.
- Close attendance sessions.

## Student attendance verification

Students must sign in to their own student portal and scan the lecturer's session QR code. The server uses the authenticated student profile and checks approved enrolment. Students must not type another student's registration number. The same student cannot mark attendance twice for one session.

## Security details and limitations

- Lecturer access requests are public, rate-limited and stored as pending requests.
- Only authenticated users with the users:manage permission can view, approve, reject and provision lecturer access requests.
- Lecturer activation tokens are random, single-use, stored as SHA-256 digests, expire after seven days and are not reusable sign-in credentials.
- The raw activation token is shown only in the administrator's browser after provisioning. Copy it and deliver it through a private, approved channel; do not put it in a public message or shared document.
- The current implementation does not automatically email or SMS tokens.
- The activation form uses the shared account-activation endpoint. It activates the provisioned lecturer identity and leaves its assigned lecturer role intact.
- MFA, self-service password recovery, HR document upload/verification, and automated institutional notifications remain future security enhancements.
