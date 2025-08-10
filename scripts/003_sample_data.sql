-- Insert sample legal forms
INSERT INTO legal_forms (title, description, category, difficulty_level, estimated_time, form_fields, instructions) VALUES
('Petition for Divorce', 'File for divorce in Utah', 'family', 'intermediate', 45, 
 '[{"name": "petitioner_name", "type": "text", "required": true, "label": "Your Full Name"}, 
   {"name": "respondent_name", "type": "text", "required": true, "label": "Spouse Full Name"},
   {"name": "marriage_date", "type": "date", "required": true, "label": "Date of Marriage"},
   {"name": "grounds", "type": "select", "required": true, "label": "Grounds for Divorce", "options": ["Irreconcilable differences", "Adultery", "Abandonment"]}]',
 'Complete all sections. File with district court in your county. Serve papers on spouse within 120 days.'),

('Small Claims Complaint', 'File a small claims case', 'civil', 'beginner', 30,
 '[{"name": "plaintiff_name", "type": "text", "required": true, "label": "Your Name"},
   {"name": "defendant_name", "type": "text", "required": true, "label": "Defendant Name"},
   {"name": "amount_claimed", "type": "number", "required": true, "label": "Amount Claimed ($)"},
   {"name": "description", "type": "textarea", "required": true, "label": "Description of Claim"}]',
 'Claims must be $11,000 or less. File in justice court. Defendant has 21 days to respond.'),

('Name Change Petition', 'Petition to change your legal name', 'civil', 'beginner', 20,
 '[{"name": "current_name", "type": "text", "required": true, "label": "Current Legal Name"},
   {"name": "desired_name", "type": "text", "required": true, "label": "Desired New Name"},
   {"name": "reason", "type": "textarea", "required": true, "label": "Reason for Name Change"}]',
 'Must publish notice in newspaper. Background check required. Court hearing may be necessary.');

-- Insert sample legal cases for search functionality
INSERT INTO legal_cases (user_id, title, case_type, status, description, next_court_date, priority) VALUES
(gen_random_uuid(), 'Smith v. Jones Property Dispute', 'civil', 'active', 'Boundary line dispute between neighbors', '2024-03-15', 'high'),
(gen_random_uuid(), 'State v. Johnson DUI', 'criminal', 'pending', 'DUI charge with BAC 0.12', '2024-02-28', 'high'),
(gen_random_uuid(), 'Brown Divorce Case', 'family', 'active', 'Contested divorce with child custody issues', '2024-03-22', 'medium');
