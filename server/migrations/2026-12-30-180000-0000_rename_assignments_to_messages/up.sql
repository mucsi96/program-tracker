-- The owner sends any kind of message now, not only something to program. What
-- was sent is kept.
ALTER TABLE assignments RENAME TO messages;
ALTER TABLE messages RENAME CONSTRAINT assignments_pkey TO messages_pkey;
ALTER TABLE messages RENAME CONSTRAINT assignments_title_check TO messages_title_check;
ALTER TABLE messages RENAME CONSTRAINT assignments_text_check TO messages_text_check;
