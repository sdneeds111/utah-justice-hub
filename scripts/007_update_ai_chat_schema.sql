-- Add missing columns to ai_chat_history table
ALTER TABLE ai_chat_history 
ADD COLUMN IF NOT EXISTS legal_area TEXT,
ADD COLUMN IF NOT EXISTS helpful_rating INTEGER CHECK (helpful_rating >= 1 AND helpful_rating <= 5),
ADD COLUMN IF NOT EXISTS follow_up_needed BOOLEAN DEFAULT FALSE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_legal_area ON ai_chat_history(legal_area);
CREATE INDEX IF NOT EXISTS idx_ai_chat_history_user_created ON ai_chat_history(user_id, created_at DESC);

-- Update existing records to have a default legal_area if null
UPDATE ai_chat_history 
SET legal_area = 'General Legal' 
WHERE legal_area IS NULL;
