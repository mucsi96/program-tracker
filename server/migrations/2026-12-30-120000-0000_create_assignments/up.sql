-- What the owner asks the child to program. The text is Markdown, and what is
-- shown or printed is always made from it.
CREATE TABLE assignments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL CHECK (title = btrim(title) AND title <> ''),
    text text NOT NULL CHECK (text <> ''),
    sent_at timestamptz NOT NULL DEFAULT now()
);
