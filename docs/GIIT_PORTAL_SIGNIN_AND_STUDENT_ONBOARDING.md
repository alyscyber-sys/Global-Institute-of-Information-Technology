# GIIT Digital Campus: administrator sign-in and student onboarding

Updated: 16 December 2026
Project: D:\Victoria

## Administrator sign-in

1. Start PostgreSQL and the GIIT API if they are not already running:
   - PostgreSQL Docker service: `docker compose up -d` from the project root.
   - API: `cd server; npm run dev`.
   - Frontend: `cd D:\Victoria; npm run dev`.
2. Open `http://localhost:5173/` and choose **Portal sign in**.
3. Sign in with administrator username `giit.charl` and the password established during the initial administrator bootstrap.
4. On successful authentication, choose **Open Staff Workspace**.
5. The Administrator workspace provides the Admissions application queue, Academic Registry, and Identity & Access Management.

If the administrator password is unavailable, use an authorised password-reset procedure. Do not guess passwords, expose database hashes, or share administrator credentials.

## Approving a student applicant

1. The applicant submits the public Admissions form. The application is stored in the admissions queue with a reference number.
2. An Admissions Officer or Administrator opens **Staff Workspace → Admissions application queue**.
3. Review identity, academic evidence, selected programme, entry requirements and the applicable higher-education or TVET approval pathway.
4. For a new submission, choose **Start review**.
5. After all checks pass, choose **Record admission offer**.
6. For an application in **Offer Made**, enter an institutional username and select the study mode.
7. Choose **Generate registration number & issue activation token**.
8. Record the generated registration number and share it with the admitted student. Share the activation token separately through an approved private channel. The token is displayed only at provisioning time.

Do not provision a student solely because an account or email exists. Student identities must originate from a reviewed, offered admissions application and an approved programme record.

## Student account activation and later sign-in

1. Student opens the GIIT Digital Campus sign-in page.
2. Choose **Activate a newly admitted student account**.
3. Enter the 64-character one-time activation token supplied by Admissions.
4. Create and confirm a password (minimum 8 characters).
5. After activation succeeds, return to the normal sign-in form.
6. Sign in using the GIIT username, registered email, or automatically generated student registration number and the new password.
7. The student portal shows only the student's registered and approved course offerings, curriculum, materials, attendance and student records.

## Token lifetime

The current token is a single-use activation credential, valid for seven days. It is not a permanent sign-in token. Once consumed, it cannot be reused. The student's account remains available until it is suspended or otherwise disabled; the student signs in with their own password. A permanent reusable activation token would be unsafe because anyone who obtained it could claim the account.

If a token expires or is lost before activation, an authorised reissue workflow is required; do not reuse or manually alter the token hash.

## Lecturer access

1. Administrator creates a staff account and assigns the lecturer role.
2. Academic Affairs assigns course offerings to the lecturer.
3. Lecturer signs in with their institutional username/email and password.
4. Lecturer opens **Staff Workspace → Lecturer Teaching Portal**.
5. Only allocated course offerings should appear. The lecturer can publish course materials and generate time-limited QR attendance sessions for those offerings.

Students must authenticate before scanning attendance QR codes. The server derives the student's registration number from the authenticated student profile and checks approved enrolment against the exact course offering. Do not ask students to type another person's registration number.

## Current verified state (16 December 2026)

- Administrator username `giit.charl`: active and verified.
- The database currently has zero admissions applications.
- The programme catalogue has no active programmes; admissions submission remains disabled until approved programmes are published.
- A separate legacy/test student login `charl` exists, but it has no provisioned student profile or registration number. Do not use it as a production student account or manually grant it course access.
- No passwords or activation tokens are recorded in this document.

## Regulatory and public-information controls

- Higher-education awards must use the applicable NCHE and professional-body evidence.
- TVET provider/programme approval and assessment-centre accreditation are recorded separately; UVTAB is an assessment/verification authority, not a substitute for the TVET Council provider/programme approval route.
- The current GIIT public website lists programme names, campuses, delivery modes and admissions descriptions. These are presented as public-reference information, not proof that every programme is currently approved, open, or available at every campus.
- Public programme pages and admissions choices must use only active, verified GIIT Academic Registry records.
- Official website pages show inconsistent phone numbers and some time-sensitive claims. Conflicting details are not reproduced as confirmed facts until GIIT verifies them.

## Current public website reference

- Home: https://giit.ac.ug/
- About: https://giit.ac.ug/about-us
- Academic programmes: https://giit.ac.ug/academic-programs
- Career courses: https://giit.ac.ug/career-courses
- Admissions: https://giit.ac.ug/our-admissions
- Application form: https://giit.ac.ug/application-form
- Departments: https://giit.ac.ug/departments
- Contact: https://giit.ac.ug/contact
- Campus: https://giit.ac.ug/campus

These references should be reviewed periodically; public website content can change.
