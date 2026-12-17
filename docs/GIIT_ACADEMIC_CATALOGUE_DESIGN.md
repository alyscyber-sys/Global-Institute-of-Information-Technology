# GIIT Academic Catalogue and Registry Design
**Status:** Working proposal — not an approval, accreditation decision, or authority to admit students.

## 1. Design principles
GIIT's public website takes inspiration from the breadth and information architecture of established universities, including Makerere University: clear academic-unit navigation, study discovery, admissions guidance, research, news, events and campus services. GIIT uses its own identity, copy, visual system, page hierarchy and programme portfolio.

The Registry separates:
- Proposed academic schools and subject areas.
- Draft programme proposals.
- Programmes undergoing internal review.
- Programmes with documentary regulatory evidence recorded.
- Programmes that are approved, currently valid and published for admissions.

Only the last category is returned by the public admissions catalogue. A draft or submitted programme cannot be selected by applicants, used for student provisioning, or published as an active qualification.

## 2. Proposed academic schools
These five school groupings are planning structures and remain proposed:
1. Computing & Information Technology
2. Engineering & Technology
3. Business & Management
4. Digital Media & Innovation
5. Applied Sciences & Research

## 3. Initial proposed undergraduate portfolio
The following 21 programme proposals are represented in the Academic Registry: 20 were seeded as **draft and inactive** records, while an existing Accounting record remains **submitted but inactive**. The durations are planning estimates, not regulatory determinations.

| School | Proposed programme | Proposed duration |
|---|---|---:|
| Computing & IT | Computer Science | 3 years |
| Computing & IT | Software Engineering | 4 years |
| Computing & IT | Information Systems | 3 years |
| Computing & IT | Cybersecurity | 3 years |
| Computing & IT | Data Science | 3 years |
| Engineering & Technology | Computer Engineering | 4 years |
| Engineering & Technology | Telecommunications Engineering | 4 years |
| Engineering & Technology | Electrical Engineering | 4 years |
| Engineering & Technology | Network Engineering | 4 years |
| Business & Management | Business Administration | 3 years |
| Business & Management | Accounting | 3 years |
| Business & Management | Finance | 3 years |
| Business & Management | Entrepreneurship | 3 years |
| Business & Management | Project Management | 3 years |
| Digital Media & Innovation | Multimedia and Digital Production | 3 years |
| Digital Media & Innovation | User Experience and Interaction Design | 3 years |
| Digital Media & Innovation | Digital Marketing | 3 years |
| Digital Media & Innovation | Creative Technology | 3 years |
| Applied Sciences & Research | Artificial Intelligence | 3 years |
| Applied Sciences & Research | Applied Mathematics | 3 years |
| Applied Sciences & Research | Scientific Computing | 3 years |

Each draft has a provisional award title, school association, programme summary, programme learning outcomes, draft entry-requirement notice, teaching-and-learning approach and industry-linkage plan. Programme-specific UACE subject combinations, diploma-entry routes, cut-off points, professional requirements and award titles still require academic and regulatory review.

## 4. Mandatory CBET design gates
NCHE's *Minimum Standards for Implementing Competence-Based Education and Training in Higher Education Institutions in Uganda* (February 2026) informs the Registry's curriculum checks.

The standards include:
- Clearly defined, measurable Programme Learning Outcomes and Course Learning Outcomes.
- Learning outcomes organised across cognitive, psychomotor and affective domains.
- Backward design: programme outcomes inform course outcomes, which inform content and learning activities.
- One credit unit corresponds to 10 notional hours of total learner effort.
- At least two internships in each programme: one lasting at least 8 weeks and another at least 15 weeks.
- A project component in every programme.
- Assessment methods recorded for each course; formative assessment contributes at least 50% of the final score.
- Active, learner-centred and experiential learning, with industry and community linkages.

The approval workflow checks for programme outcomes, teaching strategy, industry-linkage plan, course-level outcomes and competency domains, at least two internship curriculum components meeting the stated duration thresholds, and a project component. The database derives notional hours as 10 times the course credit units.

These software checks are quality gates; they do not certify that the curriculum is compliant or that NCHE has accredited the programme.

## 5. Registry workflow
1. Academic Affairs creates or updates a draft programme and assigns it to a proposed school.
2. Academic Affairs enters course units by year and semester, including credits, learning outcomes, competency domains, teaching strategy, assessment methods, prerequisites and component type.
3. Internship records must include their duration; project records are identified as programme components.
4. The programme is submitted for internal review.
5. An authorised administrator records the reference and dates from documentary NCHE accreditation evidence only after checking the source document and the institution's authority to offer the award.
6. The programme is published only when the required CBET fields, curriculum components and accreditation evidence have been recorded.
7. Expired or suspended programmes are removed from the public admissions catalogue.

The application form and student provisioning process query only active, approved, accredited, in-date programmes.

## 6. Current implementation state
- Five proposed academic school records exist.
- Twenty proposed undergraduate programme records have been seeded as draft and inactive.
- A previous programme record remains submitted but inactive.
- No programme is active or publicly available for admission.
- A proposed BSc Computer Science curriculum has been seeded as a draft: 32 course units across six semesters, 147 provisional credit units, two internships (8 and 15 weeks), one capstone project and prerequisite relationships.
- Its credit totals and semester distribution remain subject to academic workload, staffing, laboratory, employer and NCHE review; it is not an approved curriculum.
- The Registry stores programme outcomes, teaching strategy, industry linkage, course outcomes, competency domains, assessment methods, internship duration, project components, prerequisites and derived notional hours.
- Public programme pages can display approved programme details, entry requirements and curriculum once a programme is published.
- Frontend and backend production builds passed after the Registry changes.
- Database migrations through 012_bsc_computer_science_draft_curriculum.sql have been applied.

## 7. Next academic development sequence
1. Convene programme design for Computing & IT, beginning with Computer Science.
2. Validate labour-market needs with employers, professional bodies and academic stakeholders.
3. Define graduate attributes and measurable programme learning outcomes.
4. Design a semester-by-semester curriculum and course outcomes, using ACM/IEEE CS2023 as a reference for Computer Science knowledge coverage.
5. Allocate credit units using the NCHE 2026 notional-hours rule; plan the two internships and project component.
6. Review entry routes, staffing, laboratories, library holdings, software, placements and other delivery resources.
7. Obtain internal academic governance decisions and the relevant NCHE/professional approvals before any programme is activated.

## 8. Reference material
- NCHE, *Minimum Standards for Implementing Competence-Based Education and Training in Higher Education Institutions in Uganda*, February 2026: https://unche.or.ug/wp-content/uploads/2026/03/Minimum-Standards-for-Implementing-Competence-Based-Education-and-Training.pdf
- ACM / IEEE Computer Society / AAAI, *Computer Science Curricula 2023*: https://csed.acm.org/
- Makerere University public university website used as an information-architecture reference: https://www.mak.ac.ug/welcome

**Important:** This document and the Registry seed data are internal planning materials. They do not represent programme accreditation, institutional licensing, professional recognition, or an admission offer.
