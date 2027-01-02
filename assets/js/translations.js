/* Bilingual (EN default / AR) text + direction switching.
   Add more keys here as later pages are built — every page that includes
   this file and uses data-i18n="key" on an element will be translated. */
(function () {
  const STORAGE_KEY = "am-lang";

  const dict = {
    en: {
      "skip.content": "Skip to content",
      "nav.home": "Home",
      "nav.about": "About",
      "nav.education": "Education",
      "nav.experience": "Experience",
      "nav.skills": "Skills",
      "nav.projects": "Projects",
      "nav.certificates": "Certificates",
      "nav.blog": "Blog",
      "nav.contact": "Contact",

      "hero.greeting": "Hi, I'm",
      "hero.role": "Software Engineer & Programming Instructor",
      "hero.tagline": "I build reliable software, and help new programmers understand the fundamentals that make great engineers.",
      "hero.cta1": "Explore My Work",
      "hero.cta2": "Download CV",

      "intro.heading": "A bit about me",
      "intro.text": "I'm an Information Technology engineer and university Teaching Assistant, graduated from Al-Janad University for Science and Technology with Honours (GPA 91.37%). My work spans software, web, and mobile development, databases, and applied projects in artificial intelligence and digital image processing, alongside teaching and ICDL training.",
      "intro.more": "More about me",

      "highlights.heading": "Professional highlights",
      "highlights.teach.title": "Teaching & mentoring",
      "highlights.teach.text": "Teaching Assistant at Al-Janad University and the National University – Taiz Branch, supporting C++, Python, Digital Image Processing, and Data Mining.",
      "highlights.dev.title": "Software development",
      "highlights.dev.text": "Building full-stack and applied AI projects — including an LLM-based malicious URL detector reaching over 97% accuracy.",
      "highlights.honours.title": "Academic distinction",
      "highlights.honours.text": "Graduated with Honours (GPA 91.37%) in Information Technology, Faculty of Engineering and Information Technology.",
      "highlights.training.title": "Programming training",
      "highlights.training.text": "Delivering ICDL and computer-skills training at Al-Janad Center and the British Academic Institute.",

      "skills.heading": "Technical skills",
      "skills.viewAll": "View all skills",

      "projects.heading": "Featured projects",
      "projects.viewAll": "View all projects",
      "projects.nexastore.text": "A scalable e-commerce platform with a PHP & MySQL backend, an admin dashboard, a REST API, and a Flutter mobile app in progress.",
      "projects.url.title": "Malicious URL Detection Using LLMs",
      "projects.url.text": "An applied study using large language models (LLMs) to detect and classify malicious URLs, built on a dataset of 38,800 URLs and reaching over 97% accuracy in initial results.",
      "projects.accounting.title": "Accounting & Data Management System",
      "projects.accounting.text": "An integrated accounting system (in progress) built with Visual Basic and an Oracle database, designed to manage complex financial operations and ensure data integrity.",
      "projects.simulation.title": "Digital Systems Interface Simulation",
      "projects.simulation.text": "A website simulating the digital portal of Yemen's Ministry of Education (Sana'a), built as a model for testing system efficiency and user experience.",
      "projects.portfolio.title": "Portfolio Website Development",
      "projects.portfolio.text": "Designing professional portfolio sites for businesses, with a dynamic dashboard for managing content and services, alongside interactive personal portfolios showcasing experience and projects.",
      "projects.status.inProgress": "In progress",
      "projects.links.note": "Live demo links appear here when a project has a public demo.",

      "experience.heading": "Experience",
      "experience.viewAll": "View full experience",
      "experience.ta.title": "Teaching Assistant",
      "experience.trainer.title": "Technical Trainer",
      "experience.trainer.org": "Al-Janad Center",
      "experience.trainer.date": "2024 — Present",

      "contact.heading": "Let's work together",
      "contact.text": "Open to software engineering roles, teaching opportunities, and collaboration on interesting projects.",
      "contact.cta": "Get in touch",

      "footer.quicklinks": "Quick links",
      "footer.connect": "Connect",
      "footer.rights": "All rights reserved.",

      "page.about.title": "About me",
      "page.about.lead": "Software Engineer, Programming Instructor, and lifelong learner.",
      "about.bio1": "I'm Asheem Malek, an Information Technology engineer and university Teaching Assistant based in Taiz, Yemen. I graduated from Al-Janad University for Science and Technology with a Bachelor's in Information Technology — Excellent, with Honours, GPA 91.37% — from the Faculty of Engineering and Information Technology.",
      "about.bio2": "My work spans software, web, and mobile development, database design, and applied projects in artificial intelligence and digital image processing, using languages and frameworks including Python, C++, JavaScript, PHP, and Flutter.",
      "about.bio3": "Since 2024 I've worked as a university Teaching Assistant — first at Al-Janad University and, since 2026, at the National University's Taiz branch — supporting courses from C++ and Python to Digital Image Processing and Data Mining. I also design and deliver technical training programs, including ICDL certification courses, at Al-Janad Center and the British Academic Institute.",
      "about.pillars.heading": "What guides my work",
      "about.pillar1.title": "Fundamentals first",
      "about.pillar1.text": "I believe strong programmers are built on solid fundamentals, not shortcuts — that's as true in my own projects as it is in how I teach.",
      "about.pillar2.title": "Learning by building",
      "about.pillar2.text": "From e-commerce systems to applied machine learning, I learn new tools by shipping real, working projects.",
      "about.pillar3.title": "Teaching as practice",
      "about.pillar3.text": "Explaining a concept clearly is one of the best ways to understand it deeply — teaching sharpens my own engineering.",
      "about.goals.heading": "Where I'm headed",
      "about.goals.text": "I'm looking to apply my technical and analytical skills to building practical, effective software solutions within a professional environment, while continuing to teach and mentor new programmers.",
      "about.languages.heading": "Languages",
      "about.languages.arabic": "Arabic — Native",
      "about.languages.english": "English — A2 (Elementary), with familiarity in technical terminology",

      "page.education.title": "Education",
      "page.education.lead": "Academic background in Information Technology.",
      "education.degree": "Bachelor of Information Technology",
      "education.faculty": "Faculty of Engineering and Information Technology",
      "education.university": "Al-Janad University for Science and Technology",
      "education.honours": "Excellent, with Honours",
      "education.gpa": "GPA: 91.37%",
      "education.focus.heading": "Academic focus areas",
      "education.focus.text": "Programming, Software Engineering, Artificial Intelligence",
      "education.research.heading": "Research interests",
      "education.research.ai": "Artificial Intelligence (AI)",
      "education.research.ml": "Machine Learning & Deep Learning",
      "education.research.nlp": "Natural Language Processing (NLP)",
      "education.research.security": "Cybersecurity & Malicious URL Detection",
      "education.research.vision": "Digital Image Processing",
      "education.research.data": "Data Mining & Data Analysis",
      "education.note": "More credentials and training certificates appear on the Certificates page.",

      "page.experience.title": "Experience",
      "page.experience.lead": "Academic teaching, technical training, and field experience.",
      "experience.group.academic": "Academic & Teaching Experience",
      "experience.group.field": "Field Training",
      "experience.natl.title": "Teaching Assistant",
      "experience.natl.org": "National University – Taiz Branch",
      "experience.natl.date": "2026 — Present",
      "experience.natl.point1": "Teaching the Digital Image Processing course.",
      "experience.ta.org": "Al-Janad University for Science and Technology",
      "experience.ta.date": "2024 — Present",
      "experience.ta.point1": "Supporting courses in C++, Python, Digital Image Processing, and Data Mining.",
      "experience.ta.point2": "Supporting Applied Computer Skills courses.",
      "experience.ta.point3": "Managing and overseeing the university's computer labs.",
      "experience.trainer.point1": "Designing and delivering training in basic and advanced computer skills, with a focus on business and productivity applications.",
      "experience.trainer.point2": "Preparing learners for the International Computer Driving Licence (ICDL).",
      "experience.british.title": "Technical Trainer",
      "experience.british.org": "British Academic Institute",
      "experience.british.date": "2024 — 2025",
      "experience.british.point1": "Designing and delivering training programs for the International Computer Driving Licence (ICDL).",
      "experience.hospital.title": "Office Systems Trainer",
      "experience.hospital.org": "Al-Taawon Hospital (Contract)",
      "experience.hospital.date": "Nov — Dec 2024",
      "experience.hospital.point1": "Trained administrative and medical staff on Microsoft Office to improve data and reporting efficiency.",
      "experience.taizuni.title": "Field Trainee",
      "experience.taizuni.org": "Computer Center, Taiz University",
      "experience.taizuni.date": "Jul — Aug 2023",
      "experience.taizuni.point1": "Took part in analyzing and designing the university's network architecture, and studied the cabling and advanced equipment used to connect university facilities.",
      "experience.labs.title": "Field Trainee",
      "experience.labs.org": "Computer Labs, Al-Janad University",
      "experience.labs.date": "2025",
      "experience.labs.point1": "Carried out technical support and routine maintenance for devices and networks, and prepared software environments for the labs.",

      "page.skills.title": "Skills",
      "page.skills.lead": "Languages, tools, and platforms I work with.",
      "skills.cat.languages": "Programming Languages",
      "skills.cat.web": "Web Development",
      "skills.cat.mobile": "Mobile Development",
      "skills.cat.databases": "Databases",
      "skills.cat.ai": "Artificial Intelligence & Data",
      "skills.cat.tools": "Tools",
      "skills.cat.additional": "Additional Skills",

      "page.projects.title": "Projects",
      "page.projects.lead": "A selection of academic and applied software projects.",

      "page.certificates.title": "Certificates",
      "page.certificates.lead": "Professional and academic certifications.",
      "cert.onyxpro.title": "Integrated Accounting Systems (OnyxPro ERP)",
      "cert.onyxpro.issuer": "American Studies Center",
      "cert.onyxpro.date": "December 2025",
      "cert.maintenance.title": "Systems & Software Maintenance",
      "cert.maintenance.issuer": "Sana'a University (Training & Qualification Center)",
      "cert.maintenance.date": "October 2024 · 18 training hours",
      "cert.uiux.title": "UI/UX Design",
      "cert.uiux.issuer": "Pioneers Institute",
      "cert.uiux.date": "January 2024",
      "cert.bizdev.title": "Business Systems Development (Diploma)",
      "cert.bizdev.issuer": "iStar Soft",
      "cert.bizdev.date": "February — May 2023",
      "cert.phone.title": "Smartphone Maintenance & Programming (Diploma)",
      "cert.phone.issuer": "Yemen Academic Institute",
      "cert.phone.date": "December 2018 — February 2019",

      "page.contact.title": "Get in touch",
      "page.contact.lead": "Open to software engineering roles, teaching opportunities, and collaboration.",
      "contact.info.email": "Email",
      "contact.info.phone": "Phone",
      "contact.info.linkedin": "LinkedIn",
      "contact.info.github": "GitHub",
      "contact.info.location": "Location",
      "contact.form.name": "Name",
      "contact.form.email": "Email",
      "contact.form.subject": "Subject",
      "contact.form.message": "Message",
      "contact.form.submit": "Send message",
      "contact.form.note": "This form has no backend — submitting opens your email app with the message pre-filled, addressed to the email above. For messages delivered without opening a mail app, connect a service like Formspree or EmailJS instead.",
      "contact.form.err.required": "This field is required.",
      "contact.form.err.email": "Please enter a valid email address.",
      "contact.form.success": "Your email app should now be open with the message ready to send.",

      "page.blog.title": "Blog",
      "page.blog.lead": "Notes on programming fundamentals, software engineering, and computer education.",
      "blog.search.placeholder": "Search articles…",
      "blog.empty": "No articles match your search.",
      "blog.backToBlog": "Back to Blog",

      "lang.switchTo": "العربية"
    },
    ar: {
      "skip.content": "تخطَّ إلى المحتوى",
      "nav.home": "الرئيسية",
      "nav.about": "نبذة عني",
      "nav.education": "التعليم",
      "nav.experience": "الخبرة",
      "nav.skills": "المهارات",
      "nav.projects": "المشاريع",
      "nav.certificates": "الشهادات",
      "nav.blog": "المدونة",
      "nav.contact": "تواصل معي",

      "hero.greeting": "مرحبًا، أنا",
      "hero.role": "مهندس برمجيات ومدرّب برمجة",
      "hero.tagline": "أبني برمجيات موثوقة، وأساعد المبرمجين الجدد على فهم الأساسيات التي تصنع مهندسين محترفين.",
      "hero.cta1": "استعرض أعمالي",
      "hero.cta2": "تحميل السيرة الذاتية",

      "intro.heading": "نبذة سريعة عني",
      "intro.text": "أنا مهندس تكنولوجيا معلومات ومعيد جامعي، تخرجت من جامعة الجند للعلوم والتكنولوجيا بتقدير ممتاز مع مرتبة الشرف (معدل 91.37%). يشمل عملي تطوير البرمجيات وتطبيقات الويب والموبايل وقواعد البيانات ومشاريع تطبيقية في الذكاء الاصطناعي ومعالجة الصور الرقمية، إلى جانب التدريس وتدريب ICDL.",
      "intro.more": "المزيد عني",

      "highlights.heading": "أبرز الجوانب المهنية",
      "highlights.teach.title": "التدريس والإرشاد",
      "highlights.teach.text": "معيد جامعي في جامعة الجند للعلوم والتكنولوجيا والجامعة الوطنية – فرع تعز، لدعم مقررات ++C وPython ومعالجة الصور الرقمية وتنقيب البيانات.",
      "highlights.dev.title": "تطوير البرمجيات",
      "highlights.dev.text": "بناء مشاريع متكاملة ومشاريع ذكاء اصطناعي تطبيقية — من بينها نظام للكشف عن الروابط الخبيثة بدقة تجاوزت 97%.",
      "highlights.honours.title": "التميّز الأكاديمي",
      "highlights.honours.text": "تخرّج بتقدير امتياز مع مرتبة الشرف (معدل 91.37%) في تقنية المعلومات، كلية الهندسة وتقنية المعلومات.",
      "highlights.training.title": "تدريب برمجي",
      "highlights.training.text": "تقديم تدريب ICDL ومهارات الحاسوب في مركز الجند والمعهد البريطاني الأكاديمي.",

      "skills.heading": "المهارات التقنية",
      "skills.viewAll": "عرض كل المهارات",

      "projects.heading": "مشاريع مختارة",
      "projects.viewAll": "عرض كل المشاريع",
      "projects.nexastore.text": "منصة تجارة إلكترونية قابلة للتوسّع بخلفية PHP وMySQL، ولوحة تحكم إدارية، وواجهة REST API، وتطبيق جوال بـ Flutter قيد التطوير.",
      "projects.url.title": "الكشف عن عناوين URL الخبيثة باستخدام النماذج اللغوية الكبيرة",
      "projects.url.text": "دراسة تطبيقية لاستخدام النماذج اللغوية الكبيرة (LLMs) في اكتشاف وتصنيف الروابط الخبيثة، باستخدام مجموعة بيانات تضم 38,800 رابط، مع تحقيق دقة تجاوزت 97% في النتائج الأولية.",
      "projects.accounting.title": "نظام المحاسبة وإدارة البيانات",
      "projects.accounting.text": "تصميم وتطوير نظام محاسبي متكامل (قيد التطوير) باستخدام Visual Basic، يعتمد على قاعدة بيانات Oracle لإدارة العمليات المالية المعقدة وضمان سلامة البيانات.",
      "projects.simulation.title": "محاكاة وتطوير واجهات الأنظمة الرقمية",
      "projects.simulation.text": "بناء موقع إلكتروني يحاكي البوابة الرقمية لوزارة التربية والتعليم (صنعاء)، كنموذج لاختبار كفاءة الأنظمة وتجربة المستخدم.",
      "projects.portfolio.title": "تطوير مواقع الويب (Portfolio)",
      "projects.portfolio.text": "تصميم مواقع احترافية لعرض خدمات الشركات، مع لوحة تحكم ديناميكية لإدارة المحتوى، إضافة إلى مواقع شخصية تفاعلية لعرض الخبرات والمشاريع.",
      "projects.status.inProgress": "قيد التطوير",
      "projects.links.note": "تظهر روابط العرض المباشر هنا عندما يكون للمشروع عرض عام.",

      "experience.heading": "الخبرة العملية",
      "experience.viewAll": "عرض كامل الخبرة",
      "experience.ta.title": "معيد جامعي",
      "experience.trainer.title": "مدرّب تقني",
      "experience.trainer.org": "مركز الجند",
      "experience.trainer.date": "2024 — الآن",

      "contact.heading": "لنعمل معًا",
      "contact.text": "مستعد لفرص هندسة البرمجيات، والتدريس، والتعاون في مشاريع مميزة.",
      "contact.cta": "تواصل معي",

      "footer.quicklinks": "روابط سريعة",
      "footer.connect": "تواصل",
      "footer.rights": "جميع الحقوق محفوظة.",

      "page.about.title": "نبذة عني",
      "page.about.lead": "مهندس برمجيات، ومدرّب برمجة، ومتعلّم دائم.",
      "about.bio1": "أنا أشيم مالك، مهندس تكنولوجيا معلومات ومعيد جامعي، من تعز – اليمن. تخرجت من جامعة الجند للعلوم والتكنولوجيا ببكالوريوس تكنولوجيا المعلومات بتقدير ممتاز مع مرتبة الشرف، بمعدل تراكمي 91.37%، من كلية الهندسة وتكنولوجيا المعلومات.",
      "about.bio2": "يشمل عملي تطوير البرمجيات وتطبيقات الويب والموبايل، وتصميم قواعد البيانات، ومشاريع تطبيقية في الذكاء الاصطناعي ومعالجة الصور الرقمية، باستخدام لغات وأطر عمل منها Python وC++ وJavaScript وPHP وFlutter.",
      "about.bio3": "منذ عام 2024 أعمل معيدًا جامعيًا — في جامعة الجند للعلوم والتكنولوجيا، ومنذ 2026 في الجامعة الوطنية فرع تعز — لدعم مقررات تمتد من ++C وPython إلى معالجة الصور الرقمية وتنقيب البيانات. كما أصمم وأقدّم برامج تدريبية تقنية، من بينها دورات الحصول على الرخصة الدولية لقيادة الحاسب الآلي (ICDL)، في مركز الجند والمعهد البريطاني الأكاديمي.",
      "about.pillars.heading": "ما يوجّه عملي",
      "about.pillar1.title": "الأساسيات أولًا",
      "about.pillar1.text": "أؤمن بأن المبرمجين المتميزين يُبنون على أساسيات متينة لا على حلول مختصرة — وهذا ينطبق على مشاريعي كما ينطبق على أسلوبي في التدريس.",
      "about.pillar2.title": "التعلّم بالبناء",
      "about.pillar2.text": "من أنظمة التجارة الإلكترونية إلى التعلّم الآلي التطبيقي، أتعلّم الأدوات الجديدة من خلال تنفيذ مشاريع حقيقية وفعّالة.",
      "about.pillar3.title": "التدريس كممارسة",
      "about.pillar3.text": "شرح فكرة ما بوضوح هو أحد أفضل الطرق لفهمها بعمق — والتدريس يصقل مهاراتي الهندسية.",
      "about.goals.heading": "إلى أين أتجه",
      "about.goals.text": "أسعى إلى توظيف مهاراتي التقنية والتحليلية في تطوير حلول برمجية عملية وفعّالة ضمن بيئة عمل احترافية، مع الاستمرار في التدريس وإرشاد المبرمجين الجدد.",
      "about.languages.heading": "اللغات",
      "about.languages.arabic": "العربية — اللغة الأم",
      "about.languages.english": "الإنجليزية — A2 (مبتدئ)، مع إلمام بالمصطلحات التقنية",

      "page.education.title": "التعليم",
      "page.education.lead": "الخلفية الأكاديمية في تقنية المعلومات.",
      "education.degree": "بكالوريوس تقنية المعلومات",
      "education.faculty": "كلية الهندسة وتقنية المعلومات",
      "education.university": "جامعة الجند للعلوم والتكنولوجيا",
      "education.honours": "ممتاز مع مرتبة الشرف",
      "education.gpa": "المعدل التراكمي: 91.37%",
      "education.focus.heading": "مجالات التركيز الأكاديمي",
      "education.focus.text": "البرمجة، هندسة البرمجيات، الذكاء الاصطناعي",
      "education.research.heading": "الاهتمامات البحثية",
      "education.research.ai": "الذكاء الاصطناعي",
      "education.research.ml": "تعلّم الآلة والتعلّم العميق",
      "education.research.nlp": "معالجة اللغات الطبيعية (NLP)",
      "education.research.security": "الأمن السيبراني وكشف الروابط الخبيثة",
      "education.research.vision": "معالجة الصور الرقمية",
      "education.research.data": "تنقيب البيانات وتحليلها",
      "education.note": "تظهر المزيد من الدورات والشهادات في صفحة الشهادات.",

      "page.experience.title": "الخبرة العملية",
      "page.experience.lead": "التدريس الأكاديمي، والتدريب التقني، والتدريب الميداني.",
      "experience.group.academic": "الخبرة الأكاديمية والتدريسية",
      "experience.group.field": "التدريب الميداني",
      "experience.natl.title": "معيد جامعي",
      "experience.natl.org": "الجامعة الوطنية – فرع تعز",
      "experience.natl.date": "2026 — الآن",
      "experience.natl.point1": "تدريس مقرر معالجة الصور الرقمية.",
      "experience.ta.org": "جامعة الجند للعلوم والتكنولوجيا",
      "experience.ta.date": "2024 — الآن",
      "experience.ta.point1": "دعم مقررات ++C وPython ومعالجة الصور الرقمية وتنقيب البيانات.",
      "experience.ta.point2": "دعم مقررات مهارات الحاسوب التطبيقية.",
      "experience.ta.point3": "إدارة والإشراف على معامل الحاسوب الجامعية.",
      "experience.trainer.point1": "تصميم وتنفيذ حقائب تدريبية لمهارات الحاسوب الأساسية والمتقدمة، مع التركيز على تطبيقات الأعمال والإنتاجية.",
      "experience.trainer.point2": "تأهيل المتدربين للحصول على الرخصة الدولية لقيادة الحاسب الآلي (ICDL).",
      "experience.british.title": "مدرّب تقني",
      "experience.british.org": "المعهد البريطاني الأكاديمي",
      "experience.british.date": "2024 — 2025",
      "experience.british.point1": "تصميم وتنفيذ برامج تدريبية للحصول على الرخصة الدولية لقيادة الحاسب الآلي (ICDL).",
      "experience.hospital.title": "مدرّب نظم مكتبية",
      "experience.hospital.org": "مستشفى التعاون (فترة تعاقدية)",
      "experience.hospital.date": "نوفمبر — ديسمبر 2024",
      "experience.hospital.point1": "تأهيل الكادر الإداري والطبي على استخدام حزمة Microsoft Office لرفع كفاءة إدارة البيانات والتقارير.",
      "experience.taizuni.title": "متدرب ميداني",
      "experience.taizuni.org": "مركز الحاسب الآلي – جامعة تعز",
      "experience.taizuni.date": "يوليو — أغسطس 2023",
      "experience.taizuni.point1": "المشاركة في تحليل وتصميم الهيكلية الشبكية للجامعة، ودراسة أنواع الكابلات والأجهزة المتقدمة المستخدمة في ربط مرافق الجامعة.",
      "experience.labs.title": "متدرب ميداني",
      "experience.labs.org": "معامل حاسوب جامعة الجند",
      "experience.labs.date": "2025",
      "experience.labs.point1": "تنفيذ عمليات الدعم الفني والصيانة الدورية للأجهزة والشبكات، وتجهيز البيئات البرمجية اللازمة للمعامل.",

      "page.skills.title": "المهارات",
      "page.skills.lead": "اللغات والأدوات والمنصات التي أعمل بها.",
      "skills.cat.languages": "لغات البرمجة",
      "skills.cat.web": "تطوير الويب",
      "skills.cat.mobile": "تطوير الموبايل",
      "skills.cat.databases": "قواعد البيانات",
      "skills.cat.ai": "الذكاء الاصطناعي والبيانات",
      "skills.cat.tools": "الأدوات",
      "skills.cat.additional": "مهارات إضافية",

      "page.projects.title": "المشاريع",
      "page.projects.lead": "مجموعة مختارة من المشاريع الأكاديمية والتطبيقية.",

      "page.certificates.title": "الشهادات",
      "page.certificates.lead": "الشهادات المهنية والأكاديمية.",
      "cert.onyxpro.title": "الأنظمة المحاسبية المتكاملة (OnyxPro ERP)",
      "cert.onyxpro.issuer": "مركز الدراسات الأمريكية",
      "cert.onyxpro.date": "ديسمبر 2025",
      "cert.maintenance.title": "صيانة الأنظمة والبرمجيات",
      "cert.maintenance.issuer": "جامعة صنعاء (مركز التدريب والتأهيل)",
      "cert.maintenance.date": "أكتوبر 2024 · 18 ساعة تدريبية",
      "cert.uiux.title": "تصميم واجهة وتجربة المستخدم (UI/UX)",
      "cert.uiux.issuer": "معهد باينيرز",
      "cert.uiux.date": "يناير 2024",
      "cert.bizdev.title": "دبلوم تطوير نظم المال والأعمال",
      "cert.bizdev.issuer": "إستار سوفت",
      "cert.bizdev.date": "فبراير — مايو 2023",
      "cert.phone.title": "دبلوم صيانة وبرمجة الهواتف الذكية",
      "cert.phone.issuer": "معهد يمن أكاديمي",
      "cert.phone.date": "ديسمبر 2018 — فبراير 2019",

      "page.contact.title": "تواصل معي",
      "page.contact.lead": "مستعد لفرص هندسة البرمجيات، والتدريس، والتعاون.",
      "contact.info.email": "البريد الإلكتروني",
      "contact.info.phone": "الهاتف",
      "contact.info.linkedin": "لينكدإن",
      "contact.info.github": "جيت هاب",
      "contact.info.location": "الموقع",
      "contact.form.name": "الاسم",
      "contact.form.email": "البريد الإلكتروني",
      "contact.form.subject": "الموضوع",
      "contact.form.message": "الرسالة",
      "contact.form.submit": "إرسال الرسالة",
      "contact.form.note": "هذا النموذج لا يملك خادمًا خلفيًا — الإرسال يفتح تطبيق البريد لديك مع تعبئة الرسالة تلقائيًا إلى البريد أعلاه. لإرسال الرسائل دون فتح تطبيق بريد، يمكنك ربط خدمة مثل Formspree أو EmailJS بدلًا من ذلك.",
      "contact.form.err.required": "هذا الحقل مطلوب.",
      "contact.form.err.email": "الرجاء إدخال بريد إلكتروني صحيح.",
      "contact.form.success": "يجب أن يكون تطبيق البريد لديك قد فُتح الآن مع الرسالة الجاهزة للإرسال.",

      "page.blog.title": "المدونة",
      "page.blog.lead": "ملاحظات حول أساسيات البرمجة وهندسة البرمجيات وتعليم الحاسوب.",
      "blog.search.placeholder": "ابحث في المقالات…",
      "blog.empty": "لا توجد مقالات مطابقة لبحثك.",
      "blog.backToBlog": "العودة إلى المدونة",

      "lang.switchTo": "English"
    }
  };

  function readStored(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStored(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  function applyLang(lang) {
    const t = dict[lang] || dict.en;
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (t[key]) el.textContent = t[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (t[key]) el.setAttribute("placeholder", t[key]);
    });
    const langBtn = document.querySelector("[data-lang-toggle]");
    if (langBtn) {
      langBtn.textContent = t["lang.switchTo"];
      langBtn.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    }
    /* Keep the browser title and social metadata in the selected language as
     * well as the visible page text. Article.js overrides this for a specific
     * article after it has loaded. */
    const pathName = window.location.pathname;
    const pageName = pathName.split("/").pop();
    const page = !pageName || pageName === "PersonalPortfolio" ? "index.html" : pageName;
    const metaKeys = {
      "index.html": ["hero.role", "intro.text"],
      "about.html": ["page.about.title", "page.about.lead"],
      "education.html": ["page.education.title", "page.education.lead"],
      "experience.html": ["page.experience.title", "page.experience.lead"],
      "skills.html": ["page.skills.title", "page.skills.lead"],
      "projects.html": ["page.projects.title", "page.projects.lead"],
      "certificates.html": ["page.certificates.title", "page.certificates.lead"],
      "blog.html": ["page.blog.title", "page.blog.lead"],
      "article.html": ["page.blog.title", "page.blog.lead"],
      "contact.html": ["page.contact.title", "page.contact.lead"]
    };
    if (metaKeys[page]) {
      const titleKey = metaKeys[page][0];
      const descriptionKey = metaKeys[page][1];
      const pageTitle = page === "index.html"
        ? "Asheem Malek — " + t[titleKey]
        : t[titleKey] + " — Asheem Malek";
      const pageDescription = t[descriptionKey] || "";
      document.title = pageTitle;
      const values = {
        'meta[name="description"]': pageDescription,
        'meta[property="og:title"]': pageTitle,
        'meta[property="og:description"]': pageDescription,
        'meta[name="twitter:title"]': pageTitle,
        'meta[name="twitter:description"]': pageDescription
      };
      Object.keys(values).forEach(function (selector) {
        const element = document.head.querySelector(selector);
        if (element && values[selector]) element.setAttribute("content", values[selector]);
      });
    }
    /* Supabase readers use this event to re-render database-backed text in the
     * newly selected language without issuing another query. */
    const event = typeof CustomEvent === "function"
      ? new CustomEvent("portfolio:langchange", { detail: { lang: lang } })
      : document.createEvent("CustomEvent");
    if (event.initCustomEvent) event.initCustomEvent("portfolio:langchange", false, false, { lang: lang });
    document.dispatchEvent(event);
  }

  applyLang(readStored(STORAGE_KEY) || "en");

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(document.documentElement.lang === "ar" ? "ar" : "en");
    const langBtn = document.querySelector("[data-lang-toggle]");
    if (!langBtn) return;
    langBtn.addEventListener("click", function () {
      const current = document.documentElement.lang === "ar" ? "ar" : "en";
      const next = current === "en" ? "ar" : "en";
      writeStored(STORAGE_KEY, next);
      applyLang(next);
    });
  });
})();
