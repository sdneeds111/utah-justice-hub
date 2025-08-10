-- Additional sample data for comprehensive legal database

-- Insert more case law entries
INSERT INTO caselaw (id, title, citation, court, date_decided, summary, full_text, legal_area, keywords) VALUES
('case-016', 'State v. Martinez', '2023 UT 45', 'Utah Supreme Court', '2023-08-15', 'Defendant''s Fourth Amendment rights were violated when police conducted a warrantless search of his vehicle without probable cause. The court held that the smell of marijuana alone is insufficient to establish probable cause for a vehicle search under Utah law.', 'Full text of State v. Martinez case...', 'Criminal Law', ARRAY['fourth amendment', 'search and seizure', 'probable cause', 'vehicle search', 'marijuana']),

('case-017', 'Johnson v. Utah Department of Workforce Services', '2023 UT App 78', 'Utah Court of Appeals', '2023-09-22', 'Employee was wrongfully terminated for filing a workers'' compensation claim. The court found that terminating an employee for exercising their right to file a workers'' compensation claim constitutes wrongful termination in violation of Utah''s public policy.', 'Full text of Johnson v. Utah Department of Workforce Services...', 'Employment Law', ARRAY['wrongful termination', 'workers compensation', 'public policy', 'employment rights']),

('case-018', 'Miller v. ABC Property Management', '2023 UT App 92', 'Utah Court of Appeals', '2023-10-10', 'Landlord failed to return security deposit within 30 days as required by Utah Code § 57-17-3. Tenant is entitled to treble damages plus attorney fees. Court emphasized landlords must strictly comply with statutory requirements for security deposit returns.', 'Full text of Miller v. ABC Property Management...', 'Landlord-Tenant', ARRAY['security deposit', 'landlord tenant', 'treble damages', 'utah code 57-17-3']),

('case-019', 'In re Estate of Thompson', '2023 UT 67', 'Utah Supreme Court', '2023-11-05', 'Will contest involving allegations of undue influence. Court established factors for determining undue influence including: opportunity to influence, disposition to influence, susceptibility to influence, and evidence of actual influence. Burden of proof remains on contestant.', 'Full text of In re Estate of Thompson...', 'Probate Law', ARRAY['will contest', 'undue influence', 'probate', 'estate planning']),

('case-020', 'Davis v. Mountain View Hospital', '2023 UT App 105', 'Utah Court of Appeals', '2023-12-01', 'Medical malpractice case involving failure to diagnose. Court held that expert testimony is required to establish standard of care in medical malpractice cases. Plaintiff must show: duty, breach, causation, and damages through qualified medical expert testimony.', 'Full text of Davis v. Mountain View Hospital...', 'Medical Malpractice', ARRAY['medical malpractice', 'standard of care', 'expert testimony', 'failure to diagnose']);

-- Insert more legal forms
INSERT INTO legal_forms (id, title, form_number, category, description, file_url, instructions_url, legal_area, required_fields, estimated_time) VALUES
('form-019', 'Motion for Summary Judgment', 'CIVIL-019', 'Civil Litigation', 'Motion requesting court to rule in your favor without trial based on undisputed facts', '/forms/motion-summary-judgment.pdf', '/instructions/motion-summary-judgment.pdf', 'Civil Law', ARRAY['case_number', 'parties', 'statement_of_facts', 'legal_argument'], 45),

('form-020', 'Petition for Expungement', 'CRIM-020', 'Criminal Law', 'Petition to seal or expunge criminal records under Utah Code § 77-40a', '/forms/petition-expungement.pdf', '/instructions/petition-expungement.pdf', 'Criminal Law', ARRAY['personal_info', 'case_details', 'conviction_info', 'reason_for_expungement'], 30),

('form-021', 'Workers Compensation Claim', 'WC-021', 'Employment', 'Form to file workers compensation claim for workplace injury', '/forms/workers-comp-claim.pdf', '/instructions/workers-comp-claim.pdf', 'Employment Law', ARRAY['employee_info', 'employer_info', 'injury_details', 'medical_treatment'], 25),

('form-022', 'Landlord Notice to Quit', 'LT-022', 'Landlord-Tenant', 'Notice to tenant to cure lease violation or vacate premises', '/forms/notice-to-quit.pdf', '/instructions/notice-to-quit.pdf', 'Landlord-Tenant', ARRAY['tenant_info', 'property_address', 'violation_details', 'cure_period'], 15),

('form-023', 'Small Claims Complaint', 'SC-023', 'Small Claims', 'Complaint form for small claims court cases under $11,000', '/forms/small-claims-complaint.pdf', '/instructions/small-claims-complaint.pdf', 'Small Claims', ARRAY['plaintiff_info', 'defendant_info', 'claim_amount', 'facts_of_case'], 20);

-- Add search tracking table for analytics
CREATE TABLE IF NOT EXISTS search_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    search_term TEXT NOT NULL,
    search_type TEXT NOT NULL, -- 'caselaw', 'forms', 'ai_chat'
    results_count INTEGER,
    user_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_caselaw_keywords ON caselaw USING GIN(keywords);
CREATE INDEX IF NOT EXISTS idx_caselaw_legal_area ON caselaw(legal_area);
CREATE INDEX IF NOT EXISTS idx_legal_forms_legal_area ON legal_forms(legal_area);
CREATE INDEX IF NOT EXISTS idx_search_analytics_term ON search_analytics(search_term);
CREATE INDEX IF NOT EXISTS idx_search_analytics_created_at ON search_analytics(created_at);

-- Insert sample AI chat history for popular questions
INSERT INTO ai_chat_history (id, user_id, question, response, legal_area, helpful_rating, follow_up_needed) VALUES
('chat-001', NULL, 'How do I file for divorce in Utah?', 'To file for divorce in Utah, you need to meet residency requirements and file a Petition for Divorce. Here are the key steps...', 'Family Law', 5, false),
('chat-002', NULL, 'What are my rights as a tenant in Utah?', 'As a tenant in Utah, you have several important rights under the Utah Fit Premises Act...', 'Landlord-Tenant', 4, false),
('chat-003', NULL, 'How do I respond to a lawsuit?', 'When you receive a lawsuit (summons and complaint), you typically have 21 days to respond...', 'Civil Law', 5, true),
('chat-004', NULL, 'What is the small claims court limit in Utah?', 'The small claims court limit in Utah is $11,000 as of 2023...', 'Small Claims', 5, false),
('chat-005', NULL, 'Can I get my criminal record expunged?', 'Utah allows expungement of certain criminal records under specific conditions...', 'Criminal Law', 4, false);
