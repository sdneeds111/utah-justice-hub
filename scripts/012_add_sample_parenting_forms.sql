-- Add sample parenting plan forms and cases
INSERT INTO legal_forms (title, description, category, difficulty_level, estimated_time, keywords, form_fields, instructions) VALUES
('Petition to Modify Parenting Plan', 'Form to request changes to an existing parenting plan in Utah', 'Family Law', 'Intermediate', '45 minutes', 'parenting plan, modification, custody, visitation', 
'[{"name": "petitioner_name", "type": "text", "required": true}, {"name": "respondent_name", "type": "text", "required": true}, {"name": "case_number", "type": "text", "required": true}, {"name": "reason_for_modification", "type": "textarea", "required": true}]',
'Complete all sections. File with the district court where the original order was entered. Serve the other parent according to Utah Rules of Civil Procedure.'),

('Parenting Plan Template', 'Comprehensive parenting plan template for Utah courts', 'Family Law', 'Advanced', '90 minutes', 'parenting plan, custody, visitation schedule, holidays',
'[{"name": "child_names", "type": "text", "required": true}, {"name": "regular_schedule", "type": "textarea", "required": true}, {"name": "holiday_schedule", "type": "textarea", "required": true}, {"name": "transportation", "type": "textarea", "required": true}]',
'This template helps create a detailed parenting plan. Include specific times, dates, and arrangements. Both parents must sign the agreement.'),

('Motion for Temporary Orders', 'Request temporary custody or support orders during divorce proceedings', 'Family Law', 'Intermediate', '60 minutes', 'temporary orders, custody, support, motion',
'[{"name": "moving_party", "type": "text", "required": true}, {"name": "relief_requested", "type": "textarea", "required": true}, {"name": "supporting_facts", "type": "textarea", "required": true}]',
'File this motion when you need immediate court orders. Include supporting affidavit. Schedule hearing within 14 days of filing.');

-- Add sample cases
INSERT INTO cases (title, citation, court, year, summary, keywords, outcome, legal_principles) VALUES
('Johnson v. Johnson', '2023 UT App 45', 'Utah Court of Appeals', 2023, 
'Court approved parenting plan modification based on substantial change in circumstances when father relocated for employment', 
'parenting plan, modification, relocation, substantial change', 
'Modification granted', 
'Substantial change in circumstances required for parenting plan modification. Geographic relocation can constitute substantial change if it affects the child''s best interests.'),

('Smith v. Smith', '2022 UT 78', 'Utah Supreme Court', 2022,
'Court established standards for evaluating parenting plan modifications involving work schedule changes',
'parenting plan, work schedule, best interests, modification',
'Remanded for further proceedings',
'Work schedule changes alone may not constitute substantial change unless they significantly impact the child''s welfare and stability.'),

('Davis v. Davis', '2023 UT App 12', 'Utah Court of Appeals', 2023,
'Court denied modification request where petitioner failed to demonstrate substantial change in circumstances',
'parenting plan, modification denied, substantial change, burden of proof',
'Modification denied',
'Petitioner bears burden of proving substantial change in circumstances. Minor changes in income or living situation insufficient for modification.');

-- Add relevant Utah statutes
INSERT INTO utah_statutes (section, title, content, effective_date, keywords) VALUES
('30-3-10.2', 'Parenting Plan Requirements', 
'Every decree of divorce, temporary separation, or separate maintenance involving minor children shall include a parenting plan. The parenting plan shall contain provisions for resolution of future disputes between the parents, allocation of decision-making authority, and residential provisions for the minor child.',
'2023-01-01', 'parenting plan, divorce, custody, decision-making'),

('30-3-10.3', 'Modification of Parenting Plans',
'A parenting plan may be modified upon a showing of a substantial change in circumstances. The court shall consider the best interests of the child in determining whether to modify a parenting plan.',
'2023-01-01', 'modification, substantial change, best interests, parenting plan'),

('78B-12-210', 'Child Support Modification',
'Child support orders may be modified upon a showing of a substantial change in circumstances. A change of 15% or more in the support amount constitutes a substantial change.',
'2023-01-01', 'child support, modification, substantial change, 15 percent');
