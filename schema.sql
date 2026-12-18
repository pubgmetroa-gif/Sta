CREATE TABLE IF NOT EXISTS messages (
  update_id INTEGER PRIMARY KEY,
  chat_id TEXT NOT NULL,
  message_id INTEGER,
  date INTEGER NOT NULL,
  edited INTEGER NOT NULL DEFAULT 0,
  business_connection_id TEXT,
  sender_id TEXT,
  text TEXT NOT NULL DEFAULT '',
  message_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_chat_date ON messages(chat_id, date);
CREATE INDEX IF NOT EXISTS idx_messages_text ON messages(text);
