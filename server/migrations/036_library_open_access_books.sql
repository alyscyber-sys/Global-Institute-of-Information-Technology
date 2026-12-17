-- Curated, link-only open-access books. GIIT does not mirror third-party copyrighted files.
CREATE TABLE IF NOT EXISTS library_open_access_books (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 shelf_category TEXT NOT NULL CHECK(shelf_category IN (
 'Computing & IT','Business & Management','Accounting & Finance','Economics & Development',
 'Education & Teaching','Law & Governance','Engineering & Technology','Health & Biomedical',
 'Agriculture & Environment','Social Sciences','Communication & Media','Mathematics & Statistics',
 'Languages & Humanities','Hospitality & Tourism','TVET & Practical Skills','Research & Academic Skills')),
 title TEXT NOT NULL CHECK(length(title) BETWEEN 3 AND 240),
 author TEXT,
 description TEXT NOT NULL DEFAULT '',
 publisher TEXT NOT NULL DEFAULT '',
 publication_year SMALLINT,
 source_url TEXT NOT NULL UNIQUE,
 license TEXT NOT NULL DEFAULT 'See publisher page for applicable open license',
 access_note TEXT NOT NULL DEFAULT 'Free online access; publisher terms apply',
 status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','archived')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS library_open_access_books_shelf_idx ON library_open_access_books(shelf_category,status,title);
INSERT INTO library_open_access_books(shelf_category,title,author,publisher,source_url,license,description) VALUES
('Computing & IT','Introduction to Computer Science','OpenStax contributors','OpenStax','https://openstax.org/subjects/computer-science','OpenStax subject collection; check each title license','Free computer science textbooks and learning resources.'),
('Computing & IT','Open Textbook Library: Computer Science & Information Systems','Multiple authors','Open Education Network','https://open.umn.edu/opentextbooks/subjects/computer-science','Individual book licenses shown on each title','Browse openly licensed computing and information systems textbooks.'),
('Business & Management','Introduction to Business','Lawrence J. Gitman and colleagues','OpenStax','https://openstax.org/details/books/introduction-business','Creative Commons; see book page','Foundations of business, entrepreneurship, management and markets.'),
('Business & Management','Principles of Management','David S. Bright and colleagues','OpenStax','https://openstax.org/details/books/principles-management','Creative Commons; see book page','Management principles, planning, leadership and organizations.'),
('Accounting & Finance','Principles of Accounting, Volume 1: Financial Accounting','Mitchell Franklin, Patty Graybeal and Dixon Cooper','OpenStax','https://openstax.org/details/books/principles-financial-accounting','CC BY-NC-SA; see book page','Introductory financial accounting textbook.'),
('Accounting & Finance','Principles of Accounting, Volume 2: Managerial Accounting','Mitchell Franklin, Patty Graybeal and Dixon Cooper','OpenStax','https://openstax.org/details/books/principles-managerial-accounting','CC BY-NC-SA; see book page','Managerial accounting concepts and applications.'),
('Economics & Development','Principles of Economics 3e','OpenStax contributors','OpenStax','https://openstax.org/details/books/principles-economics-3e','Creative Commons; see book page','Microeconomics, macroeconomics and economic policy foundations.'),
('Education & Teaching','College Success','Amy Baldwin','OpenStax','https://openstax.org/details/books/college-success','Creative Commons; see book page','Study strategies, academic success and lifelong learning.'),
('Law & Governance','Business Law I Essentials','Valbrune and colleagues','OpenStax','https://openstax.org/details/books/business-law-i-essentials','CC BY-NC-SA; see book page','Introductory business law, contracts and legal environment.'),
('Engineering & Technology','Open Textbook Library: Engineering','Multiple authors','Open Education Network','https://open.umn.edu/opentextbooks/subjects/engineering','Individual book licenses shown on each title','Openly licensed engineering textbooks and technical references.'),
('Health & Biomedical','Anatomy and Physiology 2e','J. Gordon Betts and colleagues','OpenStax','https://openstax.org/details/books/anatomy-and-physiology-2e','Creative Commons; see book page','Human anatomy and physiology for health-related studies.'),
('Agriculture & Environment','Open Textbook Library: Natural Science','Multiple authors','Open Education Network','https://open.umn.edu/opentextbooks/subjects/natural-science','Individual book licenses shown on each title','Open textbooks in biology, environmental and natural sciences.'),
('Social Sciences','Introduction to Sociology 3e','OpenStax contributors','OpenStax','https://openstax.org/details/books/introduction-sociology-3e','Creative Commons; see book page','Sociological concepts, institutions and social change.'),
('Communication & Media','Open Textbook Library: Journalism, Media Studies & Communications','Multiple authors','Open Education Network','https://open.umn.edu/opentextbooks/subjects/journalism-media-studies-communications','Individual book licenses shown on each title','Open textbooks for journalism, communication and media studies.'),
('Mathematics & Statistics','Introductory Statistics 2e','Barbara Illowsky and Susan Dean','OpenStax','https://openstax.org/details/books/introductory-statistics-2e','Creative Commons; see book page','Statistics concepts, data analysis and practical applications.'),
('Mathematics & Statistics','Calculus Volume 1','Gilbert Strang and Edwin Herman','OpenStax','https://openstax.org/details/books/calculus-volume-1','Creative Commons; see book page','Differential and integral calculus foundations.'),
('Languages & Humanities','Open Textbook Library: Humanities','Multiple authors','Open Education Network','https://open.umn.edu/opentextbooks/subjects/humanities','Individual book licenses shown on each title','Open textbooks across humanities, history, language and philosophy.'),
('Hospitality & Tourism','Open Textbook Library: Business','Multiple authors','Open Education Network','https://open.umn.edu/opentextbooks/subjects/business','Individual book licenses shown on each title','Open business resources relevant to hospitality and tourism management.'),
('TVET & Practical Skills','Introduction to Welding','Multiple authors','Open Textbook Library','https://open.umn.edu/opentextbooks','Check individual title license','Open textbook directory; includes practical and technical skills titles.'),
('Research & Academic Skills','Writing Guide with Handbook','OpenStax contributors','OpenStax','https://openstax.org/subjects/college-success','OpenStax subject collection; check each title license','Academic writing, research, study and college success resources.')
ON CONFLICT(source_url) DO NOTHING;
