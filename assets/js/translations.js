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
      "intro.text": "I'm a Software Engineer and Programming Instructor with a Bachelor's degree in Information Technology from Al-Janad University for Science and Technology, graduating with Honours in 2024. Alongside development work, I teach and mentor students in programming and applied computer skills, and train learners through structured programming and ICDL courses.",
      "intro.more": "More about me",

      "highlights.heading": "Professional highlights",
      "highlights.teach.title": "Teaching & mentoring",
      "highlights.teach.text": "Teaching assistant supporting C++, digital image processing, and applied computer skills courses at Al-Janad University.",
      "highlights.dev.title": "Software development",
      "highlights.dev.text": "Building full-stack and applied machine-learning projects, from e-commerce platforms to security-focused tools.",
      "highlights.honours.title": "Academic distinction",
      "highlights.honours.text": "Graduated with Honours in Information Technology, Faculty of Engineering and Information Technology.",
      "highlights.training.title": "Programming training",
      "highlights.training.text": "Delivering programming and computer-literacy training, including intensive ICDL groups.",

      "skills.heading": "Technical skills",
      "skills.viewAll": "View all skills",

      "projects.heading": "Featured projects",
      "projects.viewAll": "View all projects",
      "projects.nexastore.text": "A scalable e-commerce platform with a PHP & MySQL backend, an admin dashboard, a REST API, and a Flutter mobile app in progress.",
      "projects.url.title": "Malicious URL Detection Using LLM",
      "projects.url.text": "An academic machine-learning project that identifies malicious URLs using machine-learning and language-model techniques.",
      "projects.edu.title": "Technical Education & Programming Resources",
      "projects.edu.text": "Programming tutorials, teaching materials, and practical computer-education resources for learners.",

      "experience.heading": "Experience",
      "experience.viewAll": "View full experience",
      "experience.ta.title": "Teaching Assistant",
      "experience.trainer.title": "Programming & Computer Trainer",
      "experience.trainer.org": "Programming language courses & ICDL training groups",
      "experience.trainer.date": "Ongoing",

      "contact.heading": "Let's work together",
      "contact.text": "Open to software engineering roles, teaching opportunities, and collaboration on interesting projects.",
      "contact.cta": "Get in touch",

      "footer.quicklinks": "Quick links",
      "footer.connect": "Connect",
      "footer.rights": "All rights reserved.",

      "page.about.title": "About me",
      "page.about.lead": "Software Engineer, Programming Instructor, and lifelong learner.",
      "about.bio1": "I'm Asheem Malek, a Software Engineer and Programming Instructor based on building things that work and explaining how they work. I hold a Bachelor's degree in Information Technology from Al-Janad University for Science and Technology, graduating with Honours in 2024 from the Faculty of Engineering and Information Technology.",
      "about.bio2": "Since 2024 I've worked as a Teaching Assistant, supporting courses in C++, Digital Image Processing, and Applied Computer Skills — preparing labs, guiding practical exercises, and helping students connect theory to working code. Alongside that, I train learners in programming languages and computer literacy, including intensive ICDL groups.",
      "about.pillars.heading": "What guides my work",
      "about.pillar1.title": "Fundamentals first",
      "about.pillar1.text": "I believe strong programmers are built on solid fundamentals, not shortcuts — that's as true in my own projects as it is in how I teach.",
      "about.pillar2.title": "Learning by building",
      "about.pillar2.text": "From e-commerce systems to applied machine learning, I learn new tools by shipping real, working projects.",
      "about.pillar3.title": "Teaching as practice",
      "about.pillar3.text": "Explaining a concept clearly is one of the best ways to understand it deeply — teaching sharpens my own engineering.",
      "about.goals.heading": "Where I'm headed",
      "about.goals.text": "I'm looking to grow as a software engineer on real-world products, while continuing to teach and mentor new programmers — I'd love to hear from teams or students who share that interest.",

      "page.education.title": "Education",
      "page.education.lead": "Academic background in Information Technology.",
      "education.degree": "Bachelor of Information Technology",
      "education.faculty": "Faculty of Engineering and Information Technology",
      "education.university": "Al-Janad University for Science and Technology",
      "education.note": "More credentials and training certificates will appear on the Certificates page as they're added.",

      "page.experience.title": "Experience",
      "page.experience.lead": "Teaching, training, and applied development work.",
      "experience.ta.org": "Al-Janad University for Science and Technology",
      "experience.ta.point1": "Supporting C++ programming courses.",
      "experience.ta.point2": "Assisting Digital Image Processing courses.",
      "experience.ta.point3": "Supporting Applied Computer Skills courses.",
      "experience.ta.point4": "Preparing computer laboratories.",
      "experience.ta.point5": "Supporting practical exercises and student learning.",
      "experience.trainer.point1": "Delivering programming-language courses for new learners.",
      "experience.trainer.point2": "Running intensive ICDL training groups.",

      "page.skills.title": "Skills",
      "page.skills.lead": "Languages, tools, and platforms I work with.",
      "skills.cat.languages": "Programming Languages",
      "skills.cat.web": "Web Development",
      "skills.cat.databases": "Databases",
      "skills.cat.tools": "Tools & Libraries",

      "page.projects.title": "Projects",
      "page.projects.lead": "A selection of academic and applied software projects.",

      "page.certificates.title": "Certificates",
      "page.certificates.lead": "Professional and academic certifications.",
      "certificates.empty.title": "No certificates added yet",
      "certificates.empty.text": "This page is ready to showcase certifications — add an image, title, issuer, date, and (optionally) a credential ID or verification link for each one.",
      "certificates.template.label": "Example certificate card",

      "page.contact.title": "Get in touch",
      "page.contact.lead": "Open to software engineering roles, teaching opportunities, and collaboration.",
      "contact.info.email": "Email",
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
      "intro.text": "أنا مهندس برمجيات ومدرّب برمجة حاصل على بكالوريوس تقنية المعلومات من جامعة الجند للعلوم والتكنولوجيا، بتقدير امتياز مع مرتبة الشرف لعام 2024. إلى جانب العمل التطويري، أقوم بتدريس وإرشاد الطلاب في مقررات البرمجة ومهارات الحاسوب التطبيقية، وأدرّب المتعلمين من خلال دورات برمجة منظمة ودورات ICDL.",
      "intro.more": "المزيد عني",

      "highlights.heading": "أبرز الجوانب المهنية",
      "highlights.teach.title": "التدريس والإرشاد",
      "highlights.teach.text": "مساعد تدريس يدعم مقررات ++C ومعالجة الصور الرقمية ومهارات الحاسوب التطبيقية في جامعة الجند.",
      "highlights.dev.title": "تطوير البرمجيات",
      "highlights.dev.text": "بناء مشاريع متكاملة ومشاريع تعلّم آلي تطبيقية، من منصات تجارة إلكترونية إلى أدوات أمنية.",
      "highlights.honours.title": "التميّز الأكاديمي",
      "highlights.honours.text": "تخرّج بتقدير امتياز مع مرتبة الشرف في تقنية المعلومات، كلية الهندسة وتقنية المعلومات.",
      "highlights.training.title": "تدريب برمجي",
      "highlights.training.text": "تقديم تدريب في البرمجة ومهارات الحاسوب، بما في ذلك مجموعات ICDL المكثفة.",

      "skills.heading": "المهارات التقنية",
      "skills.viewAll": "عرض كل المهارات",

      "projects.heading": "مشاريع مختارة",
      "projects.viewAll": "عرض كل المشاريع",
      "projects.nexastore.text": "منصة تجارة إلكترونية قابلة للتوسّع بخلفية PHP وMySQL، ولوحة تحكم إدارية، وواجهة REST API، وتطبيق جوال بـ Flutter قيد التطوير.",
      "projects.url.title": "كشف الروابط الخبيثة باستخدام نماذج اللغة",
      "projects.url.text": "مشروع أكاديمي في التعلّم الآلي لاكتشاف الروابط الخبيثة باستخدام تقنيات التعلّم الآلي ونماذج اللغة.",
      "projects.edu.title": "موارد تعليمية وبرمجية",
      "projects.edu.text": "دروس برمجية ومواد تدريبية وموارد عملية لتعليم الحاسوب للمتعلمين.",

      "experience.heading": "الخبرة العملية",
      "experience.viewAll": "عرض كامل الخبرة",
      "experience.ta.title": "مساعد تدريس",
      "experience.trainer.title": "مدرّب برمجة وحاسوب",
      "experience.trainer.org": "دورات لغات برمجة ومجموعات تدريب ICDL المكثفة",
      "experience.trainer.date": "مستمر",

      "contact.heading": "لنعمل معًا",
      "contact.text": "مستعد لفرص هندسة البرمجيات، والتدريس، والتعاون في مشاريع مميزة.",
      "contact.cta": "تواصل معي",

      "footer.quicklinks": "روابط سريعة",
      "footer.connect": "تواصل",
      "footer.rights": "جميع الحقوق محفوظة.",

      "page.about.title": "نبذة عني",
      "page.about.lead": "مهندس برمجيات، ومدرّب برمجة، ومتعلّم دائم.",
      "about.bio1": "أنا عاصم مالك، مهندس برمجيات ومدرّب برمجة، حاصل على بكالوريوس تقنية المعلومات من جامعة الجند للعلوم والتكنولوجيا، بتقدير امتياز مع مرتبة الشرف لعام 2024 من كلية الهندسة وتقنية المعلومات.",
      "about.bio2": "منذ عام 2024 أعمل مساعد تدريس، أدعم مقررات ++C ومعالجة الصور الرقمية ومهارات الحاسوب التطبيقية — من تجهيز المعامل إلى متابعة التمارين العملية ومساعدة الطلاب على ربط النظرية بالكود الفعلي. إلى جانب ذلك، أدرّب المتعلمين على لغات البرمجة ومهارات الحاسوب، بما في ذلك مجموعات ICDL المكثفة.",
      "about.pillars.heading": "ما يوجّه عملي",
      "about.pillar1.title": "الأساسيات أولًا",
      "about.pillar1.text": "أؤمن بأن المبرمجين المتميزين يُبنون على أساسيات متينة لا على حلول مختصرة — وهذا ينطبق على مشاريعي كما ينطبق على أسلوبي في التدريس.",
      "about.pillar2.title": "التعلّم بالبناء",
      "about.pillar2.text": "من أنظمة التجارة الإلكترونية إلى التعلّم الآلي التطبيقي، أتعلّم الأدوات الجديدة من خلال تنفيذ مشاريع حقيقية وفعّالة.",
      "about.pillar3.title": "التدريس كممارسة",
      "about.pillar3.text": "شرح فكرة ما بوضوح هو أحد أفضل الطرق لفهمها بعمق — والتدريس يصقل مهاراتي الهندسية.",
      "about.goals.heading": "إلى أين أتجه",
      "about.goals.text": "أتطلّع إلى النمو كمهندس برمجيات ضمن منتجات واقعية، مع الاستمرار في التدريس والإرشاد لمبرمجين جدد — يسعدني التواصل مع فرق أو طلاب يشاركونني هذا الاهتمام.",

      "page.education.title": "التعليم",
      "page.education.lead": "الخلفية الأكاديمية في تقنية المعلومات.",
      "education.degree": "بكالوريوس تقنية المعلومات",
      "education.faculty": "كلية الهندسة وتقنية المعلومات",
      "education.university": "جامعة الجند للعلوم والتكنولوجيا",
      "education.note": "ستظهر المزيد من الشهادات والدورات التدريبية في صفحة الشهادات عند إضافتها.",

      "page.experience.title": "الخبرة العملية",
      "page.experience.lead": "التدريس والتدريب والعمل التطويري التطبيقي.",
      "experience.ta.org": "جامعة الجند للعلوم والتكنولوجيا",
      "experience.ta.point1": "دعم مقررات لغة البرمجة ++C.",
      "experience.ta.point2": "المساعدة في مقررات معالجة الصور الرقمية.",
      "experience.ta.point3": "دعم مقررات مهارات الحاسوب التطبيقية.",
      "experience.ta.point4": "تجهيز معامل الحاسوب.",
      "experience.ta.point5": "متابعة التمارين العملية ودعم تعلّم الطلاب.",
      "experience.trainer.point1": "تقديم دورات لغات برمجة للمتعلمين الجدد.",
      "experience.trainer.point2": "إدارة مجموعات تدريب ICDL المكثفة.",

      "page.skills.title": "المهارات",
      "page.skills.lead": "اللغات والأدوات والمنصات التي أعمل بها.",
      "skills.cat.languages": "لغات البرمجة",
      "skills.cat.web": "تطوير الويب",
      "skills.cat.databases": "قواعد البيانات",
      "skills.cat.tools": "الأدوات والمكتبات",

      "page.projects.title": "المشاريع",
      "page.projects.lead": "مجموعة مختارة من المشاريع الأكاديمية والتطبيقية.",

      "page.certificates.title": "الشهادات",
      "page.certificates.lead": "الشهادات المهنية والأكاديمية.",
      "certificates.empty.title": "لم تُضَف أي شهادات بعد",
      "certificates.empty.text": "هذه الصفحة جاهزة لعرض الشهادات — أضف صورة، وعنوانًا، وجهة الإصدار، والتاريخ، ورقم الشهادة أو رابط التحقق إن توفّر.",
      "certificates.template.label": "نموذج بطاقة شهادة",

      "page.contact.title": "تواصل معي",
      "page.contact.lead": "مستعد لفرص هندسة البرمجيات، والتدريس، والتعاون.",
      "contact.info.email": "البريد الإلكتروني",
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
    if (langBtn) langBtn.textContent = t["lang.switchTo"];
  }

  const saved = localStorage.getItem(STORAGE_KEY) || "en";
  applyLang(saved);

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(localStorage.getItem(STORAGE_KEY) || "en");
    const langBtn = document.querySelector("[data-lang-toggle]");
    if (!langBtn) return;
    langBtn.addEventListener("click", function () {
      const current = localStorage.getItem(STORAGE_KEY) || "en";
      const next = current === "en" ? "ar" : "en";
      localStorage.setItem(STORAGE_KEY, next);
      applyLang(next);
    });
  });
})();
