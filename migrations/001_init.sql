-- The whole site is one document with a draft copy and a published copy.
CREATE TABLE site_content (
  stage      text PRIMARY KEY CHECK (stage IN ('draft', 'published')),
  data       jsonb NOT NULL,
  version    integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Every published version, so an earlier one can be recovered.
CREATE TABLE content_history (
  id           serial PRIMARY KEY,
  data         jsonb NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE admin_sessions (
  token_hash text PRIMARY KEY,
  expires_at timestamptz NOT NULL
);

CREATE TABLE login_attempts (
  id  serial PRIMARY KEY,
  ip  text NOT NULL,
  at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_attempts_ip_at ON login_attempts (ip, at);
