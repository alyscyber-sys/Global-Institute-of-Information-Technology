# GIIT Dual Regulatory Pathways and Teaching & Learning Portal
**Implementation status:** working software foundation; not an institutional licence, programme accreditation, or regulator certification.

## 1. Separate legal and regulatory pathways
GIIT's platform models higher education and TVET separately. A programme records its delivery pathway, primary regulator and assessment authority. The intended regulatory distinctions are:
- Higher education: NCHE institutional licensing and programme accreditation, with any additional professional-body approval.
- TVET: TVET Council provider licensing and programme/course accreditation; the applicable assessment-centre and assessment authority must be documented separately.
- Dual pathway: both relevant regulatory approvals and evidence are required; one approval must not be treated as a substitute for the other.

**Legal caution requiring regulator/legal confirmation:** The Technical and Vocational Education and Training Act, 2025 contains restrictions on universities, other degree-awarding institutions and tertiary institutions offering TVET programmes leading to specified National Higher Diploma, degree and postgraduate awards. It also requires an institution established or licensed under the Universities and Other Tertiary Institutions Act that intends to offer TVET training to comply with the TVET Act. GIIT must obtain written advice from NCHE and the TVET Council on the lawful entity/provider structure and award levels before launching both pathways. A separate TVET legal/provider entity may be required; the portal does not assume that the same university legal entity can offer every TVET award.

## 2. Current official source check
- UVTAB's official Curricula & Training Packages page currently states **Published: 0**, **Categories: 0**, and **No curricula published**. Consequently, there is no public UVTAB curriculum list to bulk import at this time. The library is designed to ingest records when UVTAB publishes them and after checking each document's title, level, publication status and permissions.
- TVET Council is the national TVET regulator. Its official site publishes the TVET Act 2025, regulations, the Uganda TVET Qualification Framework and provider notices.
- NCHE's official register is the source to use for higher-education institutional and programme checks. GIIT must not rely on third-party lists as final accreditation evidence.

## 3. Platform modules implemented
### Regulatory and programme library
- Separate pathway fields on GIIT academic programme records: higher education, TVET or dual.
- Primary regulator and assessment authority fields.
- National programme register records for NCHE, TVET Council, UVTAB and professional bodies.
- Each external record is initially unverified; an authorised reviewer records the date checked and official source.
- Public national programme catalogue exposes only active records marked verified and checked against an official source.
- Learning resources have pathway, course code, academic year, semester, awarding body, source register, source URL, copyright status and licence evidence.
- Student access is limited to verified and published resources with a permissible rights status.
- Past papers must be open-licensed, public-domain, institution-owned or supported by permission; restricted assessment material is not published.

### Lecturer portal
- Course offerings must be explicitly allocated to a verified lecturer.
- Lecturer sees only their allocated courses.
- Lecturer can publish HTTPS learning-resource links.
- Lecturer can upload PDF, DOCX, PPTX, XLSX, TXT and ODT files (maximum 25 MB) into private storage.
- Files are not served as public static assets. Downloads are authenticated and checked against the lecturer's allocation or the student's approved course enrolment.
- Lecturer can create a time-limited QR attendance session and review the register.

### Student learning portal
- Student sees only approved course enrolments and published course materials.
- Student can scan a lecturer's QR code while signed in; the server uses the student's authenticated identity and registration number rather than trusting a number typed into the request.
- Student can view their attendance history.
- Student can browse verified national programme references and authorised academic/TVET learning resources.

### QR attendance controls
- Session tokens are random, stored as SHA-256 digests and expire.
- Only enrolled students can mark attendance.
- One attendance record per student per session.
- Duplicate scans are rejected.
- Session owner is the lecturer who created it.
- Attendance records and material downloads are audit logged.
- Attendance sessions can be closed by their lecturer.

## 4. Current limitations / next gates
- No live API integration or automated bulk synchronisation with NCHE, TVET Council or UVTAB has been established. Registry entries must be imported from official publications and independently checked.
- UVTAB currently publishes no curricula on its public curriculum page; populate the national TVET catalogue when the Board publishes packages or supplies authorised documents.
- The upload flow supports course materials; central-library file ingestion and virus scanning, file quarantine, content-disarm/reconstruction and storage backups still need production controls.
- Lecturer accounts and course allocations must be provisioned by Academic Affairs.
- No real lecturer/student end-to-end attendance test has yet been performed.
- QR attendance is not proof of physical presence by itself; a learner could share a QR token. For higher assurance, add classroom proximity controls, lecturer challenge checks or supervised roster confirmation, while preserving an accessible alternative.
- Institutional identity, provider licences, programme certificates, assessment-centre status and expiry must be entered from original documentary evidence before any programme is activated.
- Do not import copyrighted past papers or confidential live assessment material without explicit permission.

## 5. Official references
- TVET Council of Uganda: https://tvetcouncil.go.ug/
- TVET Council notices, regulations and TVET Act: https://tvetcouncil.go.ug/notices
- TVET Act 2025 (official TVET Council publication): https://tvetcouncil.go.ug/web/content/273?download=true&unique=fcea0bba128774858ae44e630d48523ffb2e4c3d
- UVTAB Curricula & Training Packages: https://www.uvtab.go.ug/curriculum
- UVTAB Accreditation Portal: https://accreditation.uvtab.go.ug/
- UVTAB Assessment Centres: https://www.uvtab.go.ug/assessment-centres

**Important:** GIIT's software can store evidence and enforce workflow gates. It cannot grant institutional recognition, accredit a programme, authorise an assessment centre, or confer a qualification.
