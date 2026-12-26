-- Images uploaded in the admin. They are resized in the browser first, so each is small.
CREATE TABLE media (
  key        text PRIMARY KEY,
  type       text NOT NULL,
  data       bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
