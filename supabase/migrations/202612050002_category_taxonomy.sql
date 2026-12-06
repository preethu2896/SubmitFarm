-- B02: category taxonomy only, no fictional product or activity seed.
begin;
insert into public.categories (slug, name, description, guidance) values
('productivity', 'Productivity', 'Make a little more room for the work that matters.', 'Look for tools that fit your existing workflow, make onboarding straightforward, and explain how your data is handled.'),
('developer-tools', 'Developer tools', 'Thoughtful tools for people who build things.', 'Compare supported environments, documentation, integration effort, and the problem each tool solves.'),
('design', 'Design', 'Small tools for a sharper creative process.', 'Check supported formats, accessibility features, export options, and whether the tool fits your design process.'),
('marketing', 'Marketing', 'Find your people and tell a better story.', 'Consider the audience, permissions required, reporting quality, and how results are measured.'),
('artificial-intelligence', 'AI tools', 'Useful applications of AI, made by independent makers.', 'Review data use, output limitations, human review options, and the actual work a tool helps you complete.'),
('analytics', 'Analytics', 'Understand what is happening. Decide what comes next.', 'Evaluate collection methods, data retention, reporting accuracy, and which decisions the measurements support.'),
('sales', 'Sales and CRM', 'Explore independent sales and crm products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('finance', 'Finance', 'Explore independent finance products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('ecommerce', 'E-commerce', 'Explore independent e-commerce products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('education', 'Education', 'Explore independent education products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('health', 'Health and fitness', 'Explore independent health and fitness products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('communication', 'Communication', 'Explore independent communication products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('writing', 'Writing and content', 'Explore independent writing and content products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('video-audio', 'Video and audio', 'Explore independent video and audio products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('security', 'Security and privacy', 'Explore independent security and privacy products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('no-code', 'No-code', 'Explore independent no-code products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('community', 'Social and community', 'Explore independent social and community products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('hiring', 'Hiring and HR', 'Explore independent hiring and hr products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('customer-support', 'Customer support', 'Explore independent customer support products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.'),
('consumer', 'Consumer apps', 'Explore independent consumer apps products.', 'Review audience fit, pricing, access requirements and data handling before trying a tool.')
on conflict (slug) do update set name = excluded.name, description = excluded.description, guidance = excluded.guidance;
commit;
