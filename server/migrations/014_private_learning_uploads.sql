ALTER TABLE course_materials ALTER COLUMN resource_url DROP NOT NULL;
ALTER TABLE course_materials ADD COLUMN IF NOT EXISTS storage_key TEXT;
ALTER TABLE course_materials ADD COLUMN IF NOT EXISTS original_filename TEXT;
ALTER TABLE course_materials ADD COLUMN IF NOT EXISTS mime_type TEXT;
ALTER TABLE course_materials ADD COLUMN IF NOT EXISTS file_size_bytes BIGINT;
ALTER TABLE course_materials ADD CONSTRAINT course_materials_resource_or_file CHECK(resource_url IS NOT NULL OR storage_key IS NOT NULL);
