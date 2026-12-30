-- Whether the child has opened the message on the Spectrum. What was sent before
-- this existed counts as unread.
ALTER TABLE messages ADD COLUMN read boolean NOT NULL DEFAULT false;
