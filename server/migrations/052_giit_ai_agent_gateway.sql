CREATE TABLE IF NOT EXISTS giit_ai_agent_jobs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), batch_id UUID NOT NULL,
 requested_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 agent TEXT NOT NULL CHECK (agent IN ('claude','codex','opencode')),
 prompt TEXT NOT NULL CHECK (length(prompt) BETWEEN 1 AND 8000),
 status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed','expired')),
 result TEXT, error_message TEXT, worker_id TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 started_at TIMESTAMPTZ, completed_at TIMESTAMPTZ, UNIQUE(batch_id,agent)
);
CREATE INDEX IF NOT EXISTS giit_ai_agent_jobs_queue_idx ON giit_ai_agent_jobs(status,created_at) WHERE status='pending';
CREATE INDEX IF NOT EXISTS giit_ai_agent_jobs_owner_idx ON giit_ai_agent_jobs(requested_by,created_at DESC);
