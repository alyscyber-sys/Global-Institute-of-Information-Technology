-- GIIT Academic Registry: align programme and course records to NCHE February 2026 CBET minimum standards.
ALTER TABLE academic_programmes
 ADD COLUMN IF NOT EXISTS programme_learning_outcomes TEXT,
 ADD COLUMN IF NOT EXISTS teaching_learning_strategy TEXT,
 ADD COLUMN IF NOT EXISTS industry_linkage_plan TEXT,
 ADD COLUMN IF NOT EXISTS cbet_alignment_status TEXT NOT NULL DEFAULT 'draft'
   CHECK (cbet_alignment_status IN ('draft','under_review','aligned','needs_revision'));

ALTER TABLE course_units
 ADD COLUMN IF NOT EXISTS component_type TEXT NOT NULL DEFAULT 'course'
   CHECK (component_type IN ('course','internship','project','capstone')),
 ADD COLUMN IF NOT EXISTS internship_weeks SMALLINT
   CHECK (internship_weeks IS NULL OR internship_weeks BETWEEN 1 AND 52),
 ADD COLUMN IF NOT EXISTS formative_assessment_percent SMALLINT NOT NULL DEFAULT 50
   CHECK (formative_assessment_percent BETWEEN 50 AND 100),
 ADD COLUMN IF NOT EXISTS competency_domains TEXT,
 ADD COLUMN IF NOT EXISTS learning_strategy TEXT,
 ADD COLUMN IF NOT EXISTS notional_hours INTEGER GENERATED ALWAYS AS (credits * 10) STORED;

ALTER TABLE programme_curriculum
 ADD COLUMN IF NOT EXISTS component_type TEXT NOT NULL DEFAULT 'course'
   CHECK (component_type IN ('course','internship','project','capstone')),
 ADD COLUMN IF NOT EXISTS internship_weeks SMALLINT
   CHECK (internship_weeks IS NULL OR internship_weeks BETWEEN 1 AND 52);

-- Keep curriculum component classification in sync with the course unit record.
UPDATE programme_curriculum pc
   SET component_type=cu.component_type, internship_weeks=cu.internship_weeks
  FROM course_units cu
 WHERE cu.id=pc.course_unit_id;

CREATE INDEX IF NOT EXISTS programme_curriculum_component_idx
 ON programme_curriculum(programme_code,component_type,internship_weeks);
