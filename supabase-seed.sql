-- ============================================================================
-- Asheem Malek — Portfolio CMS seed data
-- Migrates the real content currently stored in the static site into Supabase.
--
-- Run AFTER supabase-schema.sql, and only when you want to (re)initialise the
-- content. It uses `on conflict do nothing` / `do update` so it is safe to run
-- again, but be aware that running it will overwrite any manual edits made to
-- the seeded rows since the last run.
--
-- Files (profile photo, CV PDFs, certificate files) are NOT seeded: they are
-- uploaded through the admin dashboard into Supabase Storage.
-- ============================================================================

-- Profile -------------------------------------------------------------------
insert into public.profiles (
  id, full_name, title_en, title_ar, tagline_en, tagline_ar,
  bio_short_en, bio_short_ar, location_en, location_ar,
  email, phone, github_url, linkedin_url, website_url
) values (
  true,
  'Asheem Malek',
  'Software Engineer & Programming Instructor',
  'مهندس برمجيات ومدرّب برمجة',
  'I build reliable software, and help new programmers understand the fundamentals that make great engineers.',
  'أبني برمجيات موثوقة، وأساعد المبرمجين الجدد على فهم الأساسيات التي تصنع مهندسين محترفين.',
  'Software Engineer and Programming Instructor with a Bachelor’s degree in Information Technology from Al-Janad University for Science and Technology, graduating with Honours.',
  'مهندس برمجيات ومدرّب برمجة، حاصل على بكالوريوس تقنية المعلومات من جامعة الجند للعلوم والتكنولوجيا، بتقدير امتياز مع مرتبة الشرف.',
  'Taiz, Yemen',
  'تعز – اليمن',
  'asheem.malek@gmail.com',
  '',
  'https://github.com/AsheemX',
  'https://www.linkedin.com/in/asheem-malek-b339a9268',
  ''
)
on conflict (id) do update set
  full_name = excluded.full_name,
  title_en = excluded.title_en,
  title_ar = excluded.title_ar,
  tagline_en = excluded.tagline_en,
  tagline_ar = excluded.tagline_ar,
  bio_short_en = excluded.bio_short_en,
  bio_short_ar = excluded.bio_short_ar,
  location_en = excluded.location_en,
  location_ar = excluded.location_ar,
  email = excluded.email,
  phone = excluded.phone,
  github_url = excluded.github_url,
  linkedin_url = excluded.linkedin_url,
  website_url = excluded.website_url;

-- Projects ------------------------------------------------------------------
-- Source: data/projects.json + the live Projects page. No invented fields;
-- empty/unknown values are left empty on purpose.
insert into public.projects (
  slug, title_en, title_ar, summary_en, summary_ar,
  description_en, description_ar, technologies, category,
  github_url, demo_url, status, is_published, sort_order
) values
  (
    'nexastore',
    'NexaStore',
    'NexaStore',
    'A scalable e-commerce platform with a PHP & MySQL backend, an admin dashboard, a REST API, and a Flutter mobile app in progress.',
    'منصة تجارة إلكترونية قابلة للتوسّع بخلفية PHP وMySQL، ولوحة تحكم إدارية، وواجهة REST API، وتطبيق جوال بـ Flutter قيد التطوير.',
    'A scalable e-commerce platform with a PHP & MySQL backend, an admin dashboard, a REST API, and a Flutter mobile app in progress.',
    'منصة تجارة إلكترونية قابلة للتوسّع بخلفية PHP وMySQL، ولوحة تحكم إدارية، وواجهة REST API، وتطبيق جوال بـ Flutter قيد التطوير.',
    array['PHP', 'MySQL', 'REST API', 'Flutter'],
    'web',
    'https://github.com/AsheemX/E-CommerceStore',
    '',
    'completed',
    true,
    1
  ),
  (
    'malicious-url-detection',
    'Malicious URL Detection Using LLMs',
    'الكشف عن عناوين URL الخبيثة باستخدام النماذج اللغوية الكبيرة',
    'An applied study using large language models (LLMs) to detect and classify malicious URLs, built on a dataset of 38,800 URLs and reaching over 97% accuracy in initial results.',
    'دراسة تطبيقية لاستخدام النماذج اللغوية الكبيرة (LLMs) في اكتشاف وتصنيف الروابط الخبيثة، باستخدام مجموعة بيانات تضم 38,800 رابط، مع تحقيق دقة تجاوزت 97% في النتائج الأولية.',
    'An applied study using large language models (LLMs) to detect and classify malicious URLs, built on a dataset of 38,800 URLs and reaching over 97% accuracy in initial results.',
    'دراسة تطبيقية لاستخدام النماذج اللغوية الكبيرة (LLMs) في اكتشاف وتصنيف الروابط الخبيثة، باستخدام مجموعة بيانات تضم 38,800 رابط، مع تحقيق دقة تجاوزت 97% في النتائج الأولية.',
    array['Python', 'Machine Learning', 'NLP', 'LLMs'],
    'ai',
    '',
    '',
    'completed',
    true,
    2
  ),
  (
    'accounting-data-management-system',
    'Accounting & Data Management System',
    'نظام المحاسبة وإدارة البيانات',
    'An integrated accounting system (in progress) built with Visual Basic and an Oracle database, designed to manage complex financial operations and ensure data integrity.',
    'تصميم وتطوير نظام محاسبي متكامل (قيد التطوير) باستخدام Visual Basic، يعتمد على قاعدة بيانات Oracle لإدارة العمليات المالية المعقدة وضمان سلامة البيانات.',
    'An integrated accounting system (in progress) built with Visual Basic and an Oracle database, designed to manage complex financial operations and ensure data integrity.',
    'تصميم وتطوير نظام محاسبي متكامل (قيد التطوير) باستخدام Visual Basic، يعتمد على قاعدة بيانات Oracle لإدارة العمليات المالية المعقدة وضمان سلامة البيانات.',
    array['Visual Basic', 'Oracle'],
    'desktop',
    '',
    '',
    'in_progress',
    true,
    3
  ),
  (
    'digital-systems-interface-simulation',
    'Digital Systems Interface Simulation',
    'محاكاة وتطوير واجهات الأنظمة الرقمية',
    'A website simulating the digital portal of Yemen’s Ministry of Education (Sana’a), built as a model for testing system efficiency and user experience.',
    'بناء موقع إلكتروني يحاكي البوابة الرقمية لوزارة التربية والتعليم (صنعاء)، كنموذج لاختبار كفاءة الأنظمة وتجربة المستخدم.',
    'A website simulating the digital portal of Yemen’s Ministry of Education (Sana’a), built as a model for testing system efficiency and user experience.',
    'بناء موقع إلكتروني يحاكي البوابة الرقمية لوزارة التربية والتعليم (صنعاء)، كنموذج لاختبار كفاءة الأنظمة وتجربة المستخدم.',
    array['HTML5', 'CSS3', 'JavaScript'],
    'web',
    'https://github.com/AsheemX/ProjectYemenExam',
    '',
    'completed',
    true,
    4
  ),
  (
    'portfolio-website-development',
    'Portfolio Website Development',
    'تطوير مواقع الويب (Portfolio)',
    'Designing professional portfolio sites for businesses, with a dynamic dashboard for managing content and services, alongside interactive personal portfolios showcasing experience and projects.',
    'تصميم مواقع احترافية لعرض خدمات الشركات، مع لوحة تحكم ديناميكية لإدارة المحتوى، إضافة إلى مواقع شخصية تفاعلية لعرض الخبرات والمشاريع.',
    'Designing professional portfolio sites for businesses, with a dynamic dashboard for managing content and services, alongside interactive personal portfolios showcasing experience and projects.',
    'تصميم مواقع احترافية لعرض خدمات الشركات، مع لوحة تحكم ديناميكية لإدارة المحتوى، إضافة إلى مواقع شخصية تفاعلية لعرض الخبرات والمشاريع.',
    array['HTML5', 'CSS3', 'JavaScript', 'UI/UX Design'],
    'web',
    'https://github.com/AsheemX/PortfolioProject',
    '',
    'completed',
    true,
    5
  )
on conflict (slug) do update set
  title_en = excluded.title_en,
  title_ar = excluded.title_ar,
  summary_en = excluded.summary_en,
  summary_ar = excluded.summary_ar,
  description_en = excluded.description_en,
  description_ar = excluded.description_ar,
  technologies = excluded.technologies,
  category = excluded.category,
  github_url = excluded.github_url,
  demo_url = excluded.demo_url,
  status = excluded.status,
  is_published = excluded.is_published,
  sort_order = excluded.sort_order;

-- ============================================================================
-- Notes
-- ----------------------------------------------------------------------------
-- * Resumes (Arabic + English CV PDFs), the profile photo, certificate files
--   and article cover images are uploaded through the admin dashboard.
-- * Education, experience, skills, certificates and articles are managed in
--   later phases; their tables are ready but intentionally left empty here so
--   that no placeholder content is invented.
-- ============================================================================
