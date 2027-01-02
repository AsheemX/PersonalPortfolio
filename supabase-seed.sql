-- ============================================================================
-- Asheem Malek — Portfolio CMS seed data
--
-- Initialize a new Supabase project with the real content already present in
-- the static site. Run AFTER supabase-schema.sql. Existing rows are not
-- overwritten; this file is an initialization aid, not a synchronization tool.
-- Do not rerun it after deleting or editing content you want to keep.
-- Profile photo, CV PDFs, certificate files and article covers are uploaded
-- separately through the admin dashboard into Supabase Storage.
-- ============================================================================

-- Profile -------------------------------------------------------------------
insert into public.profiles (id, full_name, title_en, title_ar, tagline_en, tagline_ar, bio_short_en, bio_short_ar, bio_en, bio_ar, location_en, location_ar, email, phone, github_url, linkedin_url, website_url) values
  (true, 'Asheem Malek', 'Software Engineer & Programming Instructor', 'مهندس برمجيات ومدرّب برمجة', 'I build reliable software, and help new programmers understand the fundamentals that make great engineers.', 'أبني برمجيات موثوقة، وأساعد المبرمجين الجدد على فهم الأساسيات التي تصنع مهندسين محترفين.', 'Software Engineer and Programming Instructor with a Bachelor’s degree in Information Technology from Al-Janad University for Science and Technology, graduating with Honours.', 'مهندس برمجيات ومدرّب برمجة، حاصل على بكالوريوس تقنية المعلومات من جامعة الجند للعلوم والتكنولوجيا، بتقدير امتياز مع مرتبة الشرف.', 'I''m Asheem Malek, an Information Technology engineer and university Teaching Assistant based in Taiz, Yemen. I graduated from Al-Janad University for Science and Technology with a Bachelor''s in Information Technology — Excellent, with Honours, GPA 91.37% — from the Faculty of Engineering and Information Technology.

My work spans software, web, and mobile development, database design, and applied projects in artificial intelligence and digital image processing, using languages and frameworks including Python, C++, JavaScript, PHP, and Flutter.

Since 2024 I''ve worked as a university Teaching Assistant — first at Al-Janad University and, since 2026, at the National University''s Taiz branch — supporting courses from C++ and Python to Digital Image Processing and Data Mining. I also design and deliver technical training programs, including ICDL certification courses, at Al-Janad Center and the British Academic Institute.', 'أنا أشيم مالك، مهندس تكنولوجيا معلومات ومعيد جامعي، من تعز – اليمن. تخرجت من جامعة الجند للعلوم والتكنولوجيا ببكالوريوس تكنولوجيا المعلومات بتقدير ممتاز مع مرتبة الشرف، بمعدل تراكمي 91.37%، من كلية الهندسة وتكنولوجيا المعلومات.

يشمل عملي تطوير البرمجيات وتطبيقات الويب والموبايل، وتصميم قواعد البيانات، ومشاريع تطبيقية في الذكاء الاصطناعي ومعالجة الصور الرقمية، باستخدام لغات وأطر عمل منها Python وC++ وJavaScript وPHP وFlutter.

منذ عام 2024 أعمل معيدًا جامعيًا — في جامعة الجند للعلوم والتكنولوجيا، ومنذ 2026 في الجامعة الوطنية فرع تعز — لدعم مقررات تمتد من ++C وPython إلى معالجة الصور الرقمية وتنقيب البيانات. كما أصمم وأقدّم برامج تدريبية تقنية، من بينها دورات الحصول على الرخصة الدولية لقيادة الحاسب الآلي (ICDL)، في مركز الجند والمعهد البريطاني الأكاديمي.', 'Taiz, Yemen', 'تعز – اليمن', 'asheem.malek@gmail.com', '+967 774 571 777', 'https://github.com/AsheemX', 'https://www.linkedin.com/in/asheem-malek-b339a9268', '')
on conflict (id) do update set
  bio_en = coalesce(nullif(profiles.bio_en, ''), excluded.bio_en),
  bio_ar = coalesce(nullif(profiles.bio_ar, ''), excluded.bio_ar),
  phone = coalesce(nullif(profiles.phone, ''), excluded.phone);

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
on conflict do nothing;



-- Education ----------------------------------------------------------------
insert into public.education (id, institution_en, institution_ar, faculty_en, faculty_ar, field_en, field_ar, degree_en, degree_ar, start_year, end_year, grade_en, grade_ar, gpa, description_en, description_ar, is_published, sort_order) values
  ('0fbeedfa-164e-5ad2-ac30-777ef695d92e', 'Al-Janad University for Science and Technology', 'جامعة الجند للعلوم والتكنولوجيا', 'Faculty of Engineering and Information Technology', 'كلية الهندسة وتقنية المعلومات', 'Information Technology', 'تكنولوجيا المعلومات', 'Bachelor of Information Technology', 'بكالوريوس تقنية المعلومات', null, 2024, 'Excellent, with Honours', 'ممتاز مع مرتبة الشرف', '91.37%', 'Programming, Software Engineering, Artificial Intelligence', 'البرمجة، هندسة البرمجيات، الذكاء الاصطناعي', true, 1)
on conflict do nothing;

-- Experience ---------------------------------------------------------------
insert into public.experiences (id, title_en, title_ar, org_en, org_ar, location_en, location_ar, start_date, end_date, date_label_en, date_label_ar, is_current, description_en, description_ar, skills, is_published, sort_order) values
  ('54391fe9-2fa9-5246-abdd-54ad48123881', 'Teaching Assistant', 'معيد جامعي', 'National University – Taiz Branch', 'الجامعة الوطنية – فرع تعز', '', '', null, null, '2026 — Present', '2026 — الآن', true, 'Teaching the Digital Image Processing course.', 'تدريس مقرر معالجة الصور الرقمية.', array[], true, 1),
  ('162d00e5-494e-5329-945b-922f426acfba', 'Teaching Assistant', 'معيد جامعي', 'Al-Janad University for Science and Technology', 'جامعة الجند للعلوم والتكنولوجيا', '', '', null, null, '2024 — Present', '2024 — الآن', true, 'Supporting courses in C++, Python, Digital Image Processing, and Data Mining.
Supporting Applied Computer Skills courses.
Managing and overseeing the university''s computer labs.', 'دعم مقررات ++C وPython ومعالجة الصور الرقمية وتنقيب البيانات.
دعم مقررات مهارات الحاسوب التطبيقية.
إدارة والإشراف على معامل الحاسوب الجامعية.', array[], true, 2),
  ('87ca88f4-1a9a-5afd-be3f-5123e4c801e2', 'Technical Trainer', 'مدرّب تقني', 'Al-Janad Center', 'مركز الجند', '', '', null, null, '2024 — Present', '2024 — الآن', true, 'Designing and delivering training in basic and advanced computer skills, with a focus on business and productivity applications.
Preparing learners for the International Computer Driving Licence (ICDL).', 'تصميم وتنفيذ حقائب تدريبية لمهارات الحاسوب الأساسية والمتقدمة، مع التركيز على تطبيقات الأعمال والإنتاجية.
تأهيل المتدربين للحصول على الرخصة الدولية لقيادة الحاسب الآلي (ICDL).', array[], true, 3),
  ('36a7b294-2725-5f5f-acee-c7840cb3bdc8', 'Technical Trainer', 'مدرّب تقني', 'British Academic Institute', 'المعهد البريطاني الأكاديمي', '', '', null, null, '2024 — 2025', '2024 — 2025', false, 'Designing and delivering training programs for the International Computer Driving Licence (ICDL).', 'تصميم وتنفيذ برامج تدريبية للحصول على الرخصة الدولية لقيادة الحاسب الآلي (ICDL).', array[], true, 4),
  ('f7e27021-4bdb-526e-9059-6e7bdb6d305a', 'Office Systems Trainer', 'مدرّب نظم مكتبية', 'Al-Taawon Hospital (Contract)', 'مستشفى التعاون (فترة تعاقدية)', '', '', null, null, 'Nov — Dec 2024', 'نوفمبر — ديسمبر 2024', false, 'Trained administrative and medical staff on Microsoft Office to improve data and reporting efficiency.', 'تأهيل الكادر الإداري والطبي على استخدام حزمة Microsoft Office لرفع كفاءة إدارة البيانات والتقارير.', array[], true, 5),
  ('208e8ca5-aaf6-5e83-9af4-1160d4d9a9f2', 'Field Trainee', 'متدرب ميداني', 'Computer Center, Taiz University', 'مركز الحاسب الآلي – جامعة تعز', '', '', null, null, 'Jul — Aug 2023', 'يوليو — أغسطس 2023', false, 'Took part in analyzing and designing the university''s network architecture, and studied the cabling and advanced equipment used to connect university facilities.', 'المشاركة في تحليل وتصميم الهيكلية الشبكية للجامعة، ودراسة أنواع الكابلات والأجهزة المتقدمة المستخدمة في ربط مرافق الجامعة.', array[], true, 6),
  ('fc2b70a8-0204-54f2-8859-f7afdb720136', 'Field Trainee', 'متدرب ميداني', 'Computer Labs, Al-Janad University', 'معامل حاسوب جامعة الجند', '', '', null, null, '2025', '2025', false, 'Carried out technical support and routine maintenance for devices and networks, and prepared software environments for the labs.', 'تنفيذ عمليات الدعم الفني والصيانة الدورية للأجهزة والشبكات، وتجهيز البيئات البرمجية اللازمة للمعامل.', array[], true, 7)
on conflict do nothing;

-- Skills -------------------------------------------------------------------
insert into public.skills (id, name_en, name_ar, category, level, icon, is_published, sort_order) values
  ('5b439037-0886-527d-9351-a4157c90d03a', 'Python', 'Python', 'languages', '', '', true, 1),
  ('e8664e7b-a95f-57a0-8873-7f3a2a98e3a6', 'C++', 'C++', 'languages', '', '', true, 2),
  ('addb261e-f69e-591a-bfa1-c0d61e18743d', 'JavaScript', 'JavaScript', 'languages', '', '', true, 3),
  ('106c1550-8322-526f-a526-ee866574fded', 'PHP', 'PHP', 'languages', '', '', true, 4),
  ('e643f460-09e3-5b15-8fa9-c98d82ace424', 'Java', 'Java', 'languages', '', '', true, 5),
  ('4d5a0af1-dbaf-5dea-ac12-f6c33de2262b', 'HTML5', 'HTML5', 'web', '', '', true, 6),
  ('599dd252-d295-5e0f-8846-a413395c9a9c', 'CSS3', 'CSS3', 'web', '', '', true, 7),
  ('67365521-bdd1-5f8e-a68e-cdcf7f9ec0cd', 'PHP', 'PHP', 'web', '', '', true, 8),
  ('ae94e9e3-1560-5ba2-81b4-4169ddf8fe8b', 'MySQL', 'MySQL', 'web', '', '', true, 9),
  ('f800da0d-7087-5afe-8981-8d335708afd1', 'REST API', 'REST API', 'web', '', '', true, 10),
  ('c9fde2a2-7745-5e58-8445-37af446785d7', 'Bootstrap', 'Bootstrap', 'web', '', '', true, 11),
  ('ae633e20-7729-5351-a9dc-5def1ff98dd4', 'UI/UX Design', 'UI/UX Design', 'web', '', '', true, 12),
  ('bc747061-ff23-5575-bbc8-29ff2c9df2c2', 'Dart (Flutter)', 'Dart (Flutter)', 'mobile', '', '', true, 13),
  ('733ae585-df4f-59ea-95e3-c79e3c53bba4', 'Oracle', 'Oracle', 'databases', '', '', true, 14),
  ('54a26401-946a-57fe-8bbe-eeaa84bacbb4', 'MySQL', 'MySQL', 'databases', '', '', true, 15),
  ('852022ca-fa81-53b5-a392-3510e6980655', 'Microsoft SQL Server', 'Microsoft SQL Server', 'databases', '', '', true, 16),
  ('2fa70efe-6fa7-5866-9743-c25579203505', 'SQLite', 'SQLite', 'databases', '', '', true, 17),
  ('5ccb2f3f-10c3-56aa-b5c0-f0de9619f1eb', 'Scikit-Learn', 'Scikit-Learn', 'ai', '', '', true, 18),
  ('6e5d0b84-5dc3-5e25-86cb-fe9d3f46cf67', 'OpenCV', 'OpenCV', 'ai', '', '', true, 19),
  ('2daaf184-4cd2-5d31-af47-90d3a719188b', 'Pandas', 'Pandas', 'ai', '', '', true, 20),
  ('0a4c611c-38a1-563a-94dd-e22d805a0073', 'NumPy', 'NumPy', 'ai', '', '', true, 21),
  ('6b4deae9-0c3f-5076-a4b4-af6742c1742b', 'Machine Learning', 'تعلّم الآلة', 'ai', '', '', true, 22),
  ('74626f2f-3655-52e5-aeb6-280820edba22', 'Git & GitHub', 'Git & GitHub', 'tools', '', '', true, 23),
  ('3f7bda6a-a10f-5e1d-bfdf-acb97f4ff7d3', 'Visual Studio Code', 'Visual Studio Code', 'tools', '', '', true, 24),
  ('eb23cf9f-5578-5f3f-b113-b92e49319cc8', 'Android Studio', 'Android Studio', 'tools', '', '', true, 25),
  ('823645f4-3e87-5a8a-8747-7f37d8d46268', 'XAMPP', 'XAMPP', 'tools', '', '', true, 26),
  ('892b266a-1026-501e-9d43-c00895aeac82', 'C#', 'C#', 'additional', '', '', true, 27),
  ('0fe8d6f5-b1b4-57b1-941b-c879914ecf33', 'Visual Basic', 'Visual Basic', 'additional', '', '', true, 28),
  ('08ad5086-60f4-5668-8338-04c9aef25a9f', 'Matplotlib', 'Matplotlib', 'additional', '', '', true, 29),
  ('4b85cdd4-4a67-5c54-ab8c-0df265a1b14c', 'Deep Learning', 'التعلّم العميق', 'additional', '', '', true, 30),
  ('a3908b15-d758-57a0-849c-965ddb59bc46', 'Pattern Recognition', 'التعرف على الأنماط', 'additional', '', '', true, 31),
  ('4d370bfc-4782-50e6-bffb-48f89fb0bae5', 'Windows Administration', 'إدارة ويندوز', 'additional', '', '', true, 32),
  ('b8025ece-c850-5169-9049-400e38f20325', 'Network Management', 'إدارة الشبكات', 'additional', '', '', true, 33),
  ('09f6c296-4da4-5bee-80aa-ac56207004e9', 'Cloud Computing', 'الحوسبة السحابية', 'additional', '', '', true, 34),
  ('41c2f290-6a6d-5794-a737-86575d5fc660', 'Microsoft Office', 'Microsoft Office', 'additional', '', '', true, 35),
  ('2883e822-35dd-53df-9dd9-ae5d0fe4c89f', 'OnyxPro ERP', 'OnyxPro ERP', 'additional', '', '', true, 36)
on conflict do nothing;

-- Certificates -------------------------------------------------------------
insert into public.certificates (id, title_en, title_ar, issuer_en, issuer_ar, issue_date, date_label_en, date_label_ar, summary_en, summary_ar, credential_id, verify_url, category, is_published, sort_order) values
  ('bb950cd9-17fe-55b7-a2e1-614c5d423fd7', 'Integrated Accounting Systems (OnyxPro ERP)', 'الأنظمة المحاسبية المتكاملة (OnyxPro ERP)', 'American Studies Center', 'مركز الدراسات الأمريكية', null, 'December 2025', 'ديسمبر 2025', '', '', '', '', '', true, 1),
  ('3e4b3168-c517-581a-847e-44b49ca1624b', 'Systems & Software Maintenance', 'صيانة الأنظمة والبرمجيات', 'Sana''a University (Training & Qualification Center)', 'جامعة صنعاء (مركز التدريب والتأهيل)', null, 'October 2024 · 18 training hours', 'أكتوبر 2024 · 18 ساعة تدريبية', '', '', '', '', '', true, 2),
  ('1c27c9a2-3ccb-5871-9b01-8b2d5e03a51c', 'UI/UX Design', 'تصميم واجهة وتجربة المستخدم (UI/UX)', 'Pioneers Institute', 'معهد باينيرز', null, 'January 2024', 'يناير 2024', '', '', '', '', '', true, 3),
  ('70822cf4-2c34-585b-8e1f-5b00fe2277a5', 'Business Systems Development (Diploma)', 'دبلوم تطوير نظم المال والأعمال', 'iStar Soft', 'إستار سوفت', null, 'February — May 2023', 'فبراير — مايو 2023', '', '', '', '', '', true, 4),
  ('4241203e-faf0-5ee5-b42b-132709c35506', 'Smartphone Maintenance & Programming (Diploma)', 'دبلوم صيانة وبرمجة الهواتف الذكية', 'Yemen Academic Institute', 'معهد يمن أكاديمي', null, 'December 2018 — February 2019', 'ديسمبر 2018 — فبراير 2019', '', '', '', '', '', true, 5)
on conflict do nothing;

-- Articles -----------------------------------------------------------------
insert into public.articles (id, slug, title_en, title_ar, excerpt_en, excerpt_ar, content_en, content_ar, category_key, category_en, category_ar, tags, is_published, published_at, meta_title_en, meta_title_ar, meta_description_en, meta_description_ar, sort_order) values
  ('64fc360c-a4e3-5c30-a602-16b8e4e6dbc6', 'fundamentals-still-matter', 'Why Fundamentals Still Matter in Programming', 'لماذا لا تزال الأساسيات مهمة في البرمجة', 'Frameworks change every year, but the engineers who adapt fastest are the ones who understand what''s happening underneath.', 'تتغيّر أطر العمل كل عام، لكن المهندسين الأسرع تكيّفًا هم من يفهمون ما يحدث في الخلفية.', 'It''s tempting to jump straight into frameworks and tools, but the engineers who adapt fastest are usually the ones who understand what''s happening underneath — variables, control flow, data structures, and how a computer actually executes a program.
When I teach introductory courses, I spend extra time on these basics even when students are eager to build something flashy. A student who understands recursion, memory, and complexity can pick up a new language or framework in days; one who only memorized syntax struggles every time the tools change.
My advice to new programmers is simple: don''t skip the boring parts. Write small programs without a framework, trace through your code by hand, and get comfortable debugging without relying on a search engine for every error message.', 'من المغري القفز مباشرة إلى أطر العمل والأدوات، لكن المهندسين الأسرع تكيّفًا هم غالبًا من يفهمون ما يحدث في الخلفية — المتغيرات، وتدفّق التحكم، وهياكل البيانات، وكيفية تنفيذ الحاسوب للبرنامج فعليًا.
عندما أُدرّس المقررات التمهيدية، أخصص وقتًا إضافيًا لهذه الأساسيات حتى عندما يتحمّس الطلاب لبناء شيء لافت. الطالب الذي يفهم العودية والذاكرة والتعقيد يستطيع تعلّم لغة أو إطار عمل جديد خلال أيام، بينما من يحفظ الصياغة فقط يواجه صعوبة في كل مرة تتغيّر فيها الأدوات.
نصيحتي للمبرمجين الجدد بسيطة: لا تتخطَّ الأجزاء «المملة». اكتب برامج صغيرة دون إطار عمل، وتتبّع الكود يدويًا، وتعوّد على تصحيح الأخطاء دون الاعتماد على محرك بحث لكل رسالة خطأ.', 'fundamentals', 'Programming Fundamentals', 'أساسيات البرمجة', array[], true, '2025-01-15', 'Why Fundamentals Still Matter in Programming', 'لماذا لا تزال الأساسيات مهمة في البرمجة', 'Frameworks change every year, but the engineers who adapt fastest are the ones who understand what''s happening underneath.', 'تتغيّر أطر العمل كل عام، لكن المهندسين الأسرع تكيّفًا هم من يفهمون ما يحدث في الخلفية.', 1),
  ('b6156370-2462-5340-9114-5425ce97ac0c', 'clean-code-habits', 'Clean Code Habits I Try to Teach', 'عادات الكود النظيف التي أحاول تعليمها', 'Clean code isn''t about following a style guide to the letter — it''s about writing software someone else can read without a long explanation.', 'الكود النظيف لا يعني اتّباع دليل تنسيق حرفيًا، بل كتابة برمجيات يفهمها شخص آخر دون شرح طويل.', 'Clean code isn''t about following a style guide to the letter — it''s about writing software that someone else (often you, six months later) can read without a long explanation.
A few habits I emphasize with students and in my own projects: name things for what they do, keep functions small enough to read in one glance, and comment on the "why," not the "what." Code already shows what it does; it rarely explains why a decision was made.
These habits matter even more in team settings or long-running projects, where the cost of unclear code compounds every time someone else has to work with it.', 'الكود النظيف لا يعني اتّباع دليل تنسيق حرفيًا — بل كتابة برمجيات يستطيع شخص آخر (وغالبًا أنت بعد ستة أشهر) قراءتها دون شرح طويل.
من العادات التي أؤكد عليها مع الطلاب وفي مشاريعي: تسمية الأشياء بما تفعله فعليًا، وإبقاء الدوال صغيرة بما يكفي لقراءتها بنظرة واحدة، والتعليق على «لماذا» وليس «ماذا». الكود يوضّح ماذا يفعل بالفعل، لكنه نادرًا ما يشرح سبب اتخاذ قرار معيّن.
تزداد أهمية هذه العادات في بيئات الفرق أو المشاريع طويلة الأمد، حيث تتراكم تكلفة الكود غير الواضح في كل مرة يضطر فيها شخص آخر للعمل عليه.', 'software-engineering', 'Software Engineering', 'هندسة البرمجيات', array[], true, '2025-02-20', 'Clean Code Habits I Try to Teach', 'عادات الكود النظيف التي أحاول تعليمها', 'Clean code isn''t about following a style guide to the letter — it''s about writing software someone else can read without a long explanation.', 'الكود النظيف لا يعني اتّباع دليل تنسيق حرفيًا، بل كتابة برمجيات يفهمها شخص آخر دون شرح طويل.', 2),
  ('4fad9275-70e0-547f-8196-4cf2b597bc49', 'getting-started-with-python', 'Getting Started with Python the Right Way', 'ابدأ تعلّم بايثون بالطريقة الصحيحة', 'Python''s simplicity is a gift for beginners — but it can also mean skipping concepts you''ll need later.', 'بساطة بايثون نعمة للمبتدئين — لكنها قد تعني أيضًا تخطّي مفاهيم ستحتاجها لاحقًا.', 'Python is often recommended as a first language because its syntax stays out of the way — but that simplicity can also mean beginners skip concepts they''ll need later, like how types work or what''s actually happening when a loop runs.
When I introduce Python to new learners, I start with small, runnable scripts rather than abstract theory: reading input, basic conditionals, and simple data processing. Seeing a program do something immediately keeps motivation high while the fundamentals are still sinking in.
Once the basics feel natural, libraries like NumPy and Pandas open the door to data-focused work — but they''re far easier to learn once plain Python itself isn''t a struggle.', 'غالبًا ما يُنصح بلغة بايثون كلغة أولى لأن صياغتها لا تقف عائقًا أمام المتعلم — لكن هذه البساطة قد تجعل المبتدئين يتخطّون مفاهيم سيحتاجونها لاحقًا، مثل كيفية عمل الأنواع أو ما يحدث فعليًا عند تنفيذ حلقة تكرارية.
عندما أُقدّم بايثون للمتعلمين الجدد، أبدأ ببرامج صغيرة وقابلة للتشغيل بدلًا من النظريات المجرّدة: قراءة المدخلات، والشروط البسيطة، ومعالجة البيانات الأساسية. رؤية البرنامج ينفّذ شيئًا فوريًا تحافظ على الحماس بينما تترسّخ الأساسيات.
بمجرد أن تصبح الأساسيات مألوفة، تفتح مكتبات مثل NumPy وPandas الباب أمام العمل على البيانات — لكن تعلّمها يصبح أسهل بكثير عندما لا تكون بايثون نفسها تحديًا.', 'python', 'Python Programming', 'برمجة بايثون', array[], true, '2025-04-05', 'Getting Started with Python the Right Way', 'ابدأ تعلّم بايثون بالطريقة الصحيحة', 'Python''s simplicity is a gift for beginners — but it can also mean skipping concepts you''ll need later.', 'بساطة بايثون نعمة للمبتدئين — لكنها قد تعني أيضًا تخطّي مفاهيم ستحتاجها لاحقًا.', 3),
  ('1551a338-2ba9-55c6-b84c-88f266b4352f', 'first-look-at-machine-learning', 'A Practical First Look at Machine Learning', 'نظرة عملية أولى على التعلّم الآلي', 'Most introductory ML projects boil down to a familiar pattern: collect data, extract features, train, and measure.', 'تختصر معظم مشاريع التعلّم الآلي التمهيدية في نمط مألوف: جمع البيانات، واستخلاص الخصائص، والتدريب، والقياس.', 'Machine learning can feel intimidating from the outside, full of math notation and unfamiliar vocabulary. In practice, most introductory projects boil down to a familiar pattern: collect data, extract useful features, train a model, and measure how well it generalizes.
Working on a project to detect malicious URLs made this concrete for me — the hard part wasn''t the algorithm itself, but deciding which features of a URL actually signal risk, and making sure the model wasn''t just memorizing the training examples.
For anyone starting out, I''d recommend picking one small, well-defined problem and seeing it through end to end rather than trying to learn every technique before building anything.', 'قد يبدو التعلّم الآلي مرهقًا من الخارج، مليئًا بالرموز الرياضية والمصطلحات غير المألوفة. لكن عمليًا، تختصر معظم المشاريع التمهيدية في نمط مألوف: جمع البيانات، واستخلاص الخصائص المفيدة، وتدريب نموذج، وقياس مدى قدرته على التعميم.
العمل على مشروع لاكتشاف الروابط الخبيثة جعل هذا الأمر ملموسًا بالنسبة لي — لم يكن الجزء الصعب هو الخوارزمية نفسها، بل تحديد أي خصائص للرابط تشير فعليًا إلى خطر، والتأكد من أن النموذج لا يحفظ أمثلة التدريب فقط.
لمن يبدأ للتو، أنصح باختيار مشكلة واحدة صغيرة ومحددة جيدًا ومتابعتها من البداية للنهاية بدلًا من محاولة تعلّم كل تقنية قبل بناء أي شيء.', 'ai', 'Artificial Intelligence', 'الذكاء الاصطناعي', array[], true, '2025-06-18', 'A Practical First Look at Machine Learning', 'نظرة عملية أولى على التعلّم الآلي', 'Most introductory ML projects boil down to a familiar pattern: collect data, extract features, train, and measure.', 'تختصر معظم مشاريع التعلّم الآلي التمهيدية في نمط مألوف: جمع البيانات، واستخلاص الخصائص، والتدريب، والقياس.', 4),
  ('87fd826f-dc2d-5f51-8854-f7e41f5b02d1', 'hands-on-vs-lectures', 'Why Hands-On Practice Beats Passive Lectures', 'لماذا يتفوّق التطبيق العملي على المحاضرات السلبية', 'Students retain far more when they''re typing, clicking, and making mistakes themselves rather than watching a demo.', 'يستوعب الطلاب أكثر بكثير عندما يكتبون وينقرون ويخطئون بأنفسهم بدلًا من مشاهدة عرض توضيحي.', 'Teaching Applied Computer Skills and running ICDL training groups taught me something lectures alone never could: students retain far more when they''re typing, clicking, and making mistakes themselves rather than watching someone else do it.
In lab sessions, I try to keep explanations short and give students a task almost immediately — even a small one. Struggling briefly with a real exercise builds understanding that simply watching a demonstration doesn''t.
This is also why I prepare labs carefully before each session: a well-structured hands-on exercise teaches more in twenty minutes than an hour of slides.', 'تدريس مقرر مهارات الحاسوب التطبيقية وإدارة مجموعات تدريب ICDL علّمني أمرًا لا تستطيع المحاضرات وحدها تعليمه: يستوعب الطلاب أكثر بكثير عندما يكتبون وينقرون ويخطئون بأنفسهم بدلًا من مشاهدة شخص آخر يقوم بذلك.
في جلسات المعمل، أحاول إبقاء الشرح قصيرًا وإعطاء الطلاب مهمة فورًا تقريبًا — حتى لو كانت صغيرة. المعاناة لفترة وجيزة مع تمرين حقيقي تبني فهمًا لا توفره مشاهدة عرض توضيحي فقط.
لهذا السبب أيضًا أجهّز المعامل بعناية قبل كل جلسة: تمرين عملي جيد التنظيم يعلّم أكثر خلال عشرين دقيقة مما تعلّمه ساعة من الشرائح.', 'education', 'Computer Education', 'تعليم الحاسوب', array[], true, '2025-09-02', 'Why Hands-On Practice Beats Passive Lectures', 'لماذا يتفوّق التطبيق العملي على المحاضرات السلبية', 'Students retain far more when they''re typing, clicking, and making mistakes themselves rather than watching a demo.', 'يستوعب الطلاب أكثر بكثير عندما يكتبون وينقرون ويخطئون بأنفسهم بدلًا من مشاهدة عرض توضيحي.', 5)
on conflict do nothing;

-- Site settings -------------------------------------------------------------
insert into public.site_settings (id, site_title, site_description, site_title_en, site_title_ar, site_description_en, site_description_ar, contact_email) values
  (true, 'Asheem Malek', 'Portfolio of Asheem Malek, a Software Engineer and Programming Instructor specializing in full-stack development, applied machine learning, and programming education.', 'Asheem Malek', 'أشيم مالك', 'Portfolio of Asheem Malek, a Software Engineer and Programming Instructor specializing in full-stack development, applied machine learning, and programming education.', 'محفظة أشيم مالك، مهندس برمجيات ومدرّب برمجة متخصص في تطوير الويب الكامل والتعلّم الآلي التطبيقي وتعليم البرمجة.', 'asheem.malek@gmail.com')
on conflict (id) do update set
  site_title_en = coalesce(nullif(site_settings.site_title_en, ''), excluded.site_title_en),
  site_title_ar = coalesce(nullif(site_settings.site_title_ar, ''), excluded.site_title_ar),
  site_description_en = coalesce(nullif(site_settings.site_description_en, ''), excluded.site_description_en),
  site_description_ar = coalesce(nullif(site_settings.site_description_ar, ''), excluded.site_description_ar),
  contact_email = coalesce(nullif(site_settings.contact_email, ''), excluded.contact_email);

-- ============================================================================
-- Notes
-- ----------------------------------------------------------------------------
-- * Resumes (Arabic + English CV PDFs), the profile photo, certificate files
--   and article cover images are uploaded through the admin dashboard.
-- * Experience and certificate date labels retain the source's year/month
--   precision; unknown exact days are intentionally left null.
-- * The seed is for initial setup only. It does not overwrite existing rows.
-- ============================================================================
