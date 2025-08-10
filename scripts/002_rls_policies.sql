-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE legal_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_form_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tasks ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Legal cases policies
CREATE POLICY "Users can view own cases" ON legal_cases
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own cases" ON legal_cases
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cases" ON legal_cases
    FOR UPDATE USING (auth.uid() = user_id);

-- Case documents policies
CREATE POLICY "Users can view own case documents" ON case_documents
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM legal_cases 
            WHERE legal_cases.id = case_documents.case_id 
            AND legal_cases.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create own case documents" ON case_documents
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM legal_cases 
            WHERE legal_cases.id = case_documents.case_id 
            AND legal_cases.user_id = auth.uid()
        )
    );

-- AI chat sessions policies
CREATE POLICY "Users can view own chat sessions" ON ai_chat_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own chat sessions" ON ai_chat_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- AI chat messages policies
CREATE POLICY "Users can view own chat messages" ON ai_chat_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM ai_chat_sessions 
            WHERE ai_chat_sessions.id = ai_chat_messages.session_id 
            AND ai_chat_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create own chat messages" ON ai_chat_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM ai_chat_sessions 
            WHERE ai_chat_sessions.id = ai_chat_messages.session_id 
            AND ai_chat_sessions.user_id = auth.uid()
        )
    );

-- Legal forms policies (public read)
CREATE POLICY "Anyone can view legal forms" ON legal_forms
    FOR SELECT USING (true);

-- User form submissions policies
CREATE POLICY "Users can view own form submissions" ON user_form_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own form submissions" ON user_form_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own form submissions" ON user_form_submissions
    FOR UPDATE USING (auth.uid() = user_id);

-- User tasks policies
CREATE POLICY "Users can view own tasks" ON user_tasks
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own tasks" ON user_tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks" ON user_tasks
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks" ON user_tasks
    FOR DELETE USING (auth.uid() = user_id);
