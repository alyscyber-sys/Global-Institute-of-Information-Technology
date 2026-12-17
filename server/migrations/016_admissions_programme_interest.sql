-- Allow prospective applicants to submit an intended programme even when it is not yet in the approved catalogue.
-- This records interest only; account provisioning remains gated by approved programme accreditation.
ALTER TABLE admissions_applications ALTER COLUMN programme_code DROP NOT NULL;
ALTER TABLE admissions_applications ADD COLUMN IF NOT EXISTS intended_programme TEXT NOT NULL DEFAULT '';
UPDATE admissions_applications SET intended_programme=programme_code WHERE intended_programme='';
