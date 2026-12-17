-- Seed GIIT editorial taxonomy; administrators can extend it without a fixed limit.
INSERT INTO news_categories(name,slug,description) VALUES
 ('Institute News','institute-news','Official GIIT institutional news and announcements.'),
 ('Academic News','academic-news','Teaching, learning, academic quality and academic updates.'),
 ('Admissions','admissions','Admissions notices, application guidance and entry updates.'),
 ('Research','research','Research activity, publications and scholarly projects.'),
 ('Innovation','innovation','Innovation, entrepreneurship and technology development.'),
 ('Student Life','student-life','Student activities, wellbeing and campus life.'),
 ('Sports','sports','Sports, recreation and student competitions.'),
 ('Technology','technology','Information technology, digital transformation and ICT updates.'),
 ('Scholarships','scholarships','Scholarships, bursaries and financial aid notices.'),
 ('Graduation','graduation','Graduation ceremonies and graduate achievements.'),
 ('Conferences','conferences','Conferences, workshops, seminars and academic events.'),
 ('Competitions','competitions','Hackathons, contests and academic competitions.'),
 ('Partnerships','partnerships','Institutional partnerships and collaboration.'),
 ('Achievements','achievements','Institutional, staff and student achievements.'),
 ('Press Releases','press-releases','Official GIIT statements and media releases.'),
 ('Emergency Notices','emergency-notices','Urgent safety, service disruption and emergency notices.'),
 ('ICT Updates','ict-updates','Digital campus, network and IT service notices.'),
 ('Alumni','alumni','Alumni stories, engagement and achievements.'),
 ('Career Opportunities','career-opportunities','Employment, internships and career development.'),
 ('Community Outreach','community-outreach','Community engagement and outreach programmes.')
ON CONFLICT(slug) DO NOTHING;
INSERT INTO news_tags(name,slug) VALUES
 ('Artificial Intelligence','artificial-intelligence'),
 ('Cyber Security','cyber-security'),
 ('Graduation','graduation'),
 ('Admissions','admissions'),
 ('Scholarships','scholarships'),
 ('Innovation','innovation'),
 ('Research','research'),
 ('Workshop','workshop'),
 ('Seminar','seminar'),
 ('Hackathon','hackathon'),
 ('UICT','uict'),
 ('GIIT','giit')
ON CONFLICT(slug) DO NOTHING;
