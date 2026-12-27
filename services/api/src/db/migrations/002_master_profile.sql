CREATE TABLE profile_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_type text NOT NULL CHECK (source_type IN ('manual', 'resume_upload', 'natural_language')),
  original_filename text,
  media_type text,
  content_sha256 text,
  original_file bytea,
  extracted_text text,
  retained_original boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (retained_original = false OR original_file IS NOT NULL)
);

CREATE INDEX profile_sources_owner_created_idx
  ON profile_sources(user_id, created_at DESC);

CREATE TABLE profile_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section text NOT NULL CHECK (section IN (
    'skills', 'experiences', 'internships', 'projects', 'education',
    'achievements', 'certifications', 'additional'
  )),
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  source_id uuid REFERENCES profile_sources(id) ON DELETE SET NULL,
  verification_state text NOT NULL CHECK (verification_state IN (
    'extracted', 'user_confirmed', 'evidence_supported'
  )),
  supporting_record_id uuid REFERENCES profile_records(id) ON DELETE SET NULL,
  created_profile_version integer NOT NULL,
  updated_profile_version integer NOT NULL,
  deleted_profile_version integer,
  used_in_resume_versions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (verification_state <> 'evidence_supported' OR supporting_record_id IS NOT NULL)
);

CREATE INDEX profile_records_owner_section_idx
  ON profile_records(user_id, section) WHERE deleted_profile_version IS NULL;

CREATE TABLE profile_versions (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  version integer NOT NULL CHECK (version > 0),
  snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  change_summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, version)
);

CREATE TABLE profile_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_id uuid REFERENCES profile_sources(id) ON DELETE SET NULL,
  source_type text NOT NULL CHECK (source_type IN ('manual', 'resume_upload', 'natural_language')),
  request_text text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'needs_clarification', 'partially_approved', 'approved', 'rejected'
  )),
  clarification text,
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE INDEX profile_proposals_owner_status_idx
  ON profile_proposals(user_id, status, created_at DESC);

CREATE TABLE profile_proposal_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES profile_proposals(id) ON DELETE CASCADE,
  section text NOT NULL CHECK (section IN (
    'skills', 'experiences', 'internships', 'projects', 'education',
    'achievements', 'certifications', 'additional'
  )),
  action text NOT NULL CHECK (action IN ('add', 'update', 'delete')),
  record_id uuid REFERENCES profile_records(id) ON DELETE SET NULL,
  original_data jsonb,
  proposed_data jsonb CHECK (proposed_data IS NULL OR jsonb_typeof(proposed_data) = 'object'),
  verification_state text NOT NULL CHECK (verification_state IN (
    'extracted', 'user_confirmed', 'evidence_supported'
  )),
  supporting_record_id uuid REFERENCES profile_records(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  clarification text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profile_proposal_items_batch_idx ON profile_proposal_items(proposal_id, status);

CREATE TABLE profile_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  proposal_id uuid REFERENCES profile_proposals(id) ON DELETE SET NULL,
  profile_version integer,
  event_type text NOT NULL CHECK (event_type IN (
    'proposal_created', 'proposal_item_approved', 'proposal_item_rejected',
    'proposal_batch_approved', 'proposal_batch_rejected', 'profile_imported'
  )),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX profile_audit_owner_created_idx ON profile_audit_events(user_id, created_at DESC);
