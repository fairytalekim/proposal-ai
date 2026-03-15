CREATE TABLE IF NOT EXISTS proposals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT,
  content_snippet TEXT,
  proposal_markdown TEXT NOT NULL,
  custom_prompt TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all" ON proposals FOR ALL USING (true) WITH CHECK (true);
