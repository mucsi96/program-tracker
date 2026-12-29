-- Whether the child lets the owner see the program, with all its versions.
-- Everything stored so far was sent on purpose, so it is a favorite. What is
-- stored from now on is none until it is marked.
ALTER TABLE programs ADD COLUMN favorite boolean NOT NULL DEFAULT true;
ALTER TABLE programs ALTER COLUMN favorite SET DEFAULT false;
