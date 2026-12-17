-- Digital books are first-class shelf items in the GIIT Digital Library.
ALTER TABLE library_digital_resources ALTER COLUMN course_unit_id DROP NOT NULL;
ALTER TABLE library_digital_resources DROP CONSTRAINT IF EXISTS library_digital_resources_resource_type_check;
ALTER TABLE library_digital_resources ADD CONSTRAINT library_digital_resources_resource_type_check
 CHECK(resource_type IN ('ebook','lecture_notes','slides','reading','past_paper','assignment_guide','research','reference','other'));
ALTER TABLE library_digital_resources ADD COLUMN IF NOT EXISTS shelf_category TEXT;
ALTER TABLE library_digital_resources ADD COLUMN IF NOT EXISTS author TEXT;
ALTER TABLE library_digital_resources ADD COLUMN IF NOT EXISTS isbn TEXT;
ALTER TABLE library_digital_resources ADD COLUMN IF NOT EXISTS publisher TEXT;
ALTER TABLE library_digital_resources ADD COLUMN IF NOT EXISTS edition TEXT;
ALTER TABLE library_digital_resources ADD COLUMN IF NOT EXISTS publication_year SMALLINT CHECK(publication_year IS NULL OR publication_year BETWEEN 1400 AND 2200);
ALTER TABLE library_digital_resources ADD CONSTRAINT library_digital_resources_shelf_category_check CHECK(
 shelf_category IS NULL OR shelf_category IN (
 'Computing & IT','Business & Management','Accounting & Finance','Economics & Development',
 'Education & Teaching','Law & Governance','Engineering & Technology','Health & Biomedical',
 'Agriculture & Environment','Social Sciences','Communication & Media','Mathematics & Statistics',
 'Languages & Humanities','Hospitality & Tourism','TVET & Practical Skills','Research & Academic Skills'
 ));
CREATE INDEX IF NOT EXISTS library_digital_resources_shelf_idx
 ON library_digital_resources(shelf_category,status,resource_type,created_at DESC);
