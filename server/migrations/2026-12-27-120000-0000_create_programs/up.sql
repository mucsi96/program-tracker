-- Tables live in the program_tracker schema, which the connection's search_path selects.

-- Credentials of the devices that submit programs. Only the SHA-256 of a token
-- is stored, and a token is looked up by it. Revoking a token deletes its row.
CREATE TABLE device_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (btrim(name) <> ''),
    token_hash bytea NOT NULL UNIQUE CHECK (octet_length(token_hash) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    last_used_at timestamptz
);

-- A program is known by its name within its language. A submission locks its
-- row, so two submissions of one program cannot take the same version number.
CREATE TABLE programs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (name = btrim(name) AND name <> ''),
    language text NOT NULL CHECK (language IN ('sinclair-basic')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (language, name)
);

-- What was submitted: the listing, and optionally a tape (TAP) that runs it and
-- a screenshot (PNG). Both are a few KB, so they are stored here.
CREATE TABLE program_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id uuid NOT NULL REFERENCES programs (id) ON DELETE CASCADE,
    number integer NOT NULL CHECK (number > 0),
    listing text NOT NULL CHECK (listing <> ''),
    tape bytea,
    screenshot bytea,
    submitted_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (program_id, number)
);
