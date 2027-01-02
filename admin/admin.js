/* Admin dashboard logic — Asheem Malek portfolio CMS.
 *
 * Login + administrator check, then full content management:
 * profile, projects (+ images), certificates, CVs, education, experience,
 * skills, articles and site settings. Every write goes through Supabase with
 * Row Level Security; the checks here are for a better user experience only,
 * never the security boundary.
 */
(function () {
  var db = window.portfolioSupabase;
  var media = window.portfolioMedia;
  var auth = window.portfolioAuth;

  var LANG_KEY = 'am-admin-lang';
  var THEME_KEY = 'am-admin-theme';

  /* Storage may be blocked; the dashboard must still open and switch language. */
  function readStored(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStored(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  var lang = readStored(LANG_KEY) || 'ar';

  /* ------------------------------------------------------------------ */
  /* Translations                                                       */
  /* ------------------------------------------------------------------ */
  var I18N = {
    ar: {
      'eyebrow': 'إدارة محتوى خاصة',
      'login.title': 'لوحة تحكم المحفظة',
      'login.subtitle': 'سجّل الدخول لإدارة محتوى موقعك وملفاتك.',
      'login.email': 'البريد الإلكتروني',
      'login.password': 'كلمة المرور',
      'login.submit': 'تسجيل الدخول',
      'login.back': '→ العودة إلى المحفظة',
      'login.signingIn': 'جارٍ تسجيل الدخول…',
      'login.not_configured': 'Supabase غير مضبوط بعد. أضف رابط المشروع ومفتاح anon في assets/js/supabase/config.js.',
      'login.not_admin': 'هذا الحساب ليس مديرًا للمحفظة.',
      'login.failed': 'تعذّر تسجيل الدخول. تحقّق من البريد وكلمة المرور.',
      'topbar.subtitle': 'مدير محتوى المحفظة',
      'topbar.theme': 'داكن',
      'topbar.lang': 'English',
      'topbar.logout': 'تسجيل الخروج',
      'sidebar.manage': 'إدارة',
      'sidebar.note': 'أدر كل أقسام الموقع من هنا. التغييرات تظهر للزوار فور الحفظ.',
      'tab.overview': 'نظرة عامة',
      'tab.profile': 'الملف الشخصي',
      'tab.projects': 'المشاريع',
      'tab.certificates': 'الشهادات',
      'tab.resumes': 'السيرة الذاتية',
      'tab.education': 'التعليم',
      'tab.experience': 'الخبرات',
      'tab.skills': 'المهارات',
      'tab.articles': 'المدونة',
      'tab.settings': 'الإعدادات',
      'overview.eyebrow': 'نظرة عامة',
      'overview.title': 'مرحبًا بعودتك',
      'overview.subtitle': 'أدر محتوى محفظتك دون تعديل ملفات HTML أو JSON.',
      'overview.recent': 'آخر التحديثات',
      'overview.recent.empty': 'لا توجد تحديثات مسجلة بعد.',
      'overview.notice.title': 'إعداد أول؟',
      'overview.notice.text': 'نفّذ supabase-schema.sql وsupabase-seed.sql قبل استخدام إدارة المحتوى. راجع SUPABASE-SETUP.md.',
      'stat.projects': 'المشاريع المنشورة',
      'stat.certificates': 'الشهادات',
      'stat.articles': 'المقالات المنشورة',
      'stat.drafts': 'مسودات المقالات',
      'stat.resumes': 'نسخ السيرة الذاتية',
      'stat.education': 'المؤهلات التعليمية',
      'stat.experience': 'الخبرات',
      'stat.skills': 'المهارات',
      'profile.eyebrow': 'الهوية',
      'profile.title': 'الملف الشخصي والصورة',
      'profile.subtitle': 'تظهر هذه البيانات في موقعك العام.',
      'profile.full_name': 'الاسم الكامل',
      'profile.title_en': 'المسمى المهني (إنجليزي)',
      'profile.title_ar': 'المسمى المهني (عربي)',
      'profile.tagline_en': 'الوصف المختصر (إنجليزي)',
      'profile.tagline_ar': 'الوصف المختصر (عربي)',
      'profile.location_en': 'الموقع (إنجليزي)',
      'profile.location_ar': 'الموقع (عربي)',
      'profile.email': 'البريد الإلكتروني',
      'profile.phone': 'رقم الهاتف',
      'profile.github_url': 'رابط GitHub',
      'profile.linkedin_url': 'رابط LinkedIn',
      'profile.website_url': 'رابط موقع شخصي',
      'profile.bio_short_en': 'النبذة المختصرة (إنجليزي)',
      'profile.bio_short_ar': 'النبذة المختصرة (عربي)',
      'profile.bio_en': 'النبذة التفصيلية (إنجليزي)',
      'profile.bio_ar': 'النبذة التفصيلية (عربي)',
      'profile.photo': 'الصورة الشخصية',
      'profile.photo.hint': 'تُحفظ الصورة الأصلية، ويُنشأ نسخة محسّنة بصيغة WebP للعرض.',
      'profile.photo.none': 'لم تُختر صورة جديدة',
      'profile.save': 'حفظ الملف الشخصي',
      'profile.saved': 'تم حفظ الملف الشخصي.',
      'projects.eyebrow': 'أعمال المحفظة',
      'projects.title': 'المشاريع',
      'projects.subtitle': 'أضف وعدّل واحذف مشاريعك وصورها.',
      'projects.slug': 'المعرف (Slug)',
      'projects.category': 'التصنيف',
      'projects.title_en': 'اسم المشروع (إنجليزي)',
      'projects.title_ar': 'اسم المشروع (عربي)',
      'projects.summary_en': 'وصف مختصر (إنجليزي)',
      'projects.summary_ar': 'وصف مختصر (عربي)',
      'projects.description_en': 'وصف تفصيلي (إنجليزي)',
      'projects.description_ar': 'وصف تفصيلي (عربي)',
      'projects.technologies': 'التقنيات (مفصولة بفواصل)',
      'projects.github_url': 'رابط GitHub',
      'projects.demo_url': 'رابط المعاينة',
      'projects.project_date': 'تاريخ المشروع',
      'projects.status': 'حالة المشروع',
      'projects.status.completed': 'مكتمل',
      'projects.status.in_progress': 'قيد التطوير',
      'projects.sort_order': 'ترتيب العرض',
      'projects.is_published': 'منشور على الموقع',
      'projects.cover': 'صورة الغلاف',
      'projects.cover.hint': 'تُحوَّل الصورة إلى WebP محسّنة قبل رفعها؛ الأصل غير محفوظ.',
      'projects.cover.none': 'لم تُختر صورة غلاف جديدة',
      'projects.images': 'صور إضافية (يمكن اختيار عدة صور)',
      'projects.save': 'حفظ المشروع',
      'projects.clear': 'مسح',
      'projects.saved': 'تم حفظ المشروع.',
      'projects.deleted': 'تم حذف المشروع.',
      'projects.empty': 'لا توجد مشاريع بعد.',
      'projects.edit': 'تعديل',
      'projects.delete': 'حذف',
      'projects.publish': 'نشر',
      'projects.unpublish': 'إخفاء',
      'projects.confirmDelete': 'هل تريد حذف هذا المشروع نهائيًا؟ ستُحذف صوره أيضًا.',
      'projects.confirmImageDelete': 'هل تريد حذف هذه الصورة؟',
      'certificates.eyebrow': 'الشهادات والدورات',
      'certificates.title': 'الشهادات والدورات',
      'certificates.subtitle': 'أضف الشهادات وملفاتها وتحكم في نشرها.',
      'certificates.title_en': 'اسم الشهادة (إنجليزي)',
      'certificates.title_ar': 'اسم الشهادة (عربي)',
      'certificates.issuer_en': 'الجهة المانحة (إنجليزي)',
      'certificates.issuer_ar': 'الجهة المانحة (عربي)',
      'certificates.issue_date': 'تاريخ الحصول عليها',
      'certificates.date_label_en': 'نص التاريخ للعرض (إنجليزي، اختياري)',
      'certificates.date_label_ar': 'نص التاريخ للعرض (عربي، اختياري)',
      'certificates.category': 'التصنيف',
      'certificates.credential_id': 'رقم الشهادة',
      'certificates.verify_url': 'رابط التحقق',
      'certificates.summary_en': 'وصف مختصر (إنجليزي)',
      'certificates.summary_ar': 'وصف مختصر (عربي)',
      'certificates.file': 'ملف الشهادة (PDF أو صورة)',
      'certificates.file.hint': 'الحد الأقصى 15MB.',
      'certificates.file.none': 'لم يُختر ملف جديد',
      'certificates.sort_order': 'ترتيب العرض',
      'certificates.is_published': 'منشورة على الموقع',
      'certificates.save': 'حفظ الشهادة',
      'certificates.clear': 'مسح',
      'certificates.saved': 'تم حفظ الشهادة.',
      'certificates.deleted': 'تم حذف الشهادة.',
      'certificates.empty': 'لا توجد شهادات بعد.',
      'certificates.edit': 'تعديل',
      'certificates.delete': 'حذف',
      'certificates.publish': 'نشر',
      'certificates.unpublish': 'إخفاء',
      'certificates.confirmDelete': 'هل تريد حذف هذه الشهادة نهائيًا؟ سيُحذف ملفها أيضًا.',
      'resumes.eyebrow': 'السيرة الذاتية',
      'resumes.title': 'ملفات السيرة الذاتية',
      'resumes.subtitle': 'ارفع نسخة PDF لكل لغة. رفع نسخة جديدة يستبدل النسخة السابقة لنفس اللغة.',
      'resumes.language': 'لغة السيرة',
      'resumes.file': 'ملف PDF',
      'resumes.save': 'رفع السيرة',
      'resumes.saved': 'تم رفع السيرة واستبدال النسخة السابقة لهذه اللغة إن وُجدت.',
      'resumes.deleted': 'تم حذف السيرة.',
      'resumes.empty': 'لم تُرفع أي سيرة بعد.',
      'resumes.delete': 'حذف',
      'resumes.confirmDelete': 'هل تريد حذف هذه النسخة من السيرة؟',
      'resumes.lang.en': 'الإنجليزية',
      'resumes.lang.ar': 'العربية',
      'education.eyebrow': 'التعليم والمؤهلات',
      'education.title': 'التعليم والمؤهلات',
      'education.subtitle': 'أضف مؤهلاتك التعليمية وتحكم في عرضها.',
      'education.institution_en': 'الجامعة أو المؤسسة (إنجليزي)',
      'education.institution_ar': 'الجامعة أو المؤسسة (عربي)',
      'education.faculty_en': 'الكلية (إنجليزي)',
      'education.faculty_ar': 'الكلية (عربي)',
      'education.field_en': 'التخصص (إنجليزي)',
      'education.field_ar': 'التخصص (عربي)',
      'education.degree_en': 'الدرجة العلمية (إنجليزي)',
      'education.degree_ar': 'الدرجة العلمية (عربي)',
      'education.start_year': 'سنة البداية',
      'education.end_year': 'سنة التخرج',
      'education.grade_en': 'التقدير (إنجليزي)',
      'education.grade_ar': 'التقدير (عربي)',
      'education.gpa': 'المعدل',
      'education.sort_order': 'ترتيب العرض',
      'education.description_en': 'وصف أو تفاصيل (إنجليزي)',
      'education.description_ar': 'وصف أو تفاصيل (عربي)',
      'education.is_published': 'معروض على الموقع',
      'education.save': 'حفظ المؤهل',
      'education.clear': 'مسح',
      'education.saved': 'تم حفظ المؤهل.',
      'education.deleted': 'تم حذف المؤهل.',
      'education.empty': 'لا توجد مؤهلات بعد.',
      'education.edit': 'تعديل',
      'education.delete': 'حذف',
      'education.publish': 'نشر',
      'education.unpublish': 'إخفاء',
      'education.confirmDelete': 'هل تريد حذف هذا المؤهل نهائيًا؟',
      'experience.eyebrow': 'الخبرات العملية',
      'experience.title': 'الخبرات العملية والتدريبية',
      'experience.subtitle': 'انقل خبراتك الحقيقية كما هي، واترك ما لا تتوفر معلوماته دون اختلاق.',
      'experience.title_en': 'المسمى الوظيفي (إنجليزي)',
      'experience.title_ar': 'المسمى الوظيفي (عربي)',
      'experience.org_en': 'اسم المؤسسة (إنجليزي)',
      'experience.org_ar': 'اسم المؤسسة (عربي)',
      'experience.location_en': 'الموقع (إنجليزي)',
      'experience.location_ar': 'الموقع (عربي)',
      'experience.start_date': 'تاريخ البداية',
      'experience.end_date': 'تاريخ النهاية',
      'experience.date_label_en': 'نص التاريخ للعرض (إنجليزي، اختياري)',
      'experience.date_label_ar': 'نص التاريخ للعرض (عربي، اختياري)',
      'experience.is_current': 'خبرة حالية',
      'experience.sort_order': 'ترتيب العرض',
      'experience.description_en': 'المسؤوليات والمهام (إنجليزي، سطر لكل نقطة)',
      'experience.description_ar': 'المسؤوليات والمهام (عربي، سطر لكل نقطة)',
      'experience.skills': 'المهارات أو المجالات (مفصولة بفواصل)',
      'experience.is_published': 'معروض على الموقع',
      'experience.save': 'حفظ الخبرة',
      'experience.clear': 'مسح',
      'experience.saved': 'تم حفظ الخبرة.',
      'experience.deleted': 'تم حذف الخبرة.',
      'experience.empty': 'لا توجد خبرات بعد.',
      'experience.edit': 'تعديل',
      'experience.delete': 'حذف',
      'experience.publish': 'نشر',
      'experience.unpublish': 'إخفاء',
      'experience.confirmDelete': 'هل تريد حذف هذه الخبرة نهائيًا؟',
      'skills.eyebrow': 'المهارات',
      'skills.title': 'المهارات',
      'skills.subtitle': 'صنف مهاراتك وتحكم في عرضها. لا تعرض نسب إتقان غير معتمدة.',
      'skills.name_en': 'اسم المهارة (إنجليزي)',
      'skills.name_ar': 'اسم المهارة (عربي)',
      'skills.category': 'التصنيف',
      'skills.level': 'المستوى (اختياري)',
      'skills.icon': 'أيقونة أو رابط صورة (اختياري)',
      'skills.sort_order': 'ترتيب العرض',
      'skills.is_published': 'معروضة على الموقع',
      'skills.save': 'حفظ المهارة',
      'skills.clear': 'مسح',
      'skills.saved': 'تم حفظ المهارة.',
      'skills.deleted': 'تم حذف المهارة.',
      'skills.empty': 'لا توجد مهارات بعد.',
      'skills.edit': 'تعديل',
      'skills.delete': 'حذف',
      'skills.publish': 'نشر',
      'skills.unpublish': 'إخفاء',
      'skills.confirmDelete': 'هل تريد حذف هذه المهارة نهائيًا؟',
      'articles.eyebrow': 'المدونة والمقالات',
      'articles.title': 'المدونة والمقالات',
      'articles.subtitle': 'أنشئ المسودات وانشرها. تُعرض المقالات المنشورة في صفحة المدونة.',
      'articles.slug': 'المعرف (Slug)',
      'articles.category_key': 'مفتاح التصنيف',
      'articles.title_en': 'عنوان المقال (إنجليزي)',
      'articles.title_ar': 'عنوان المقال (عربي)',
      'articles.category_en': 'اسم التصنيف (إنجليزي)',
      'articles.category_ar': 'اسم التصنيف (عربي)',
      'articles.excerpt_en': 'الملخص (إنجليزي)',
      'articles.excerpt_ar': 'الملخص (عربي)',
      'articles.content_en': 'محتوى المقال (إنجليزي، سطر لكل فقرة)',
      'articles.content_ar': 'محتوى المقال (عربي، سطر لكل فقرة)',
      'articles.tags': 'الكلمات المفتاحية (مفصولة بفواصل)',
      'articles.published_at': 'تاريخ النشر',
      'articles.sort_order': 'ترتيب أو أولوية العرض',
      'articles.is_published': 'منشور',
      'articles.cover': 'صورة الغلاف',
      'articles.cover.none': 'لم تُختر صورة غلاف جديدة',
      'articles.preview': 'معاينة قبل النشر',
      'articles.preview.title': 'معاينة المقال (مسودة)',
      'articles.meta_title_en': 'Meta Title (إنجليزي)',
      'articles.meta_title_ar': 'Meta Title (عربي)',
      'articles.meta_description_en': 'Meta Description (إنجليزي)',
      'articles.meta_description_ar': 'Meta Description (عربي)',
      'articles.save': 'حفظ المقال',
      'articles.clear': 'مسح',
      'articles.saved': 'تم حفظ المقال.',
      'articles.deleted': 'تم حذف المقال.',
      'articles.empty': 'لا توجد مقالات بعد.',
      'articles.edit': 'تعديل',
      'articles.delete': 'حذف',
      'articles.publish': 'نشر',
      'articles.unpublish': 'إخفاء',
      'articles.confirmDelete': 'هل تريد حذف هذا المقال نهائيًا؟',
      'settings.eyebrow': 'إعدادات الموقع',
      'settings.title': 'إعدادات الموقع',
      'settings.subtitle': 'إعدادات عامة اختيارية للصفحات العامة.',
      'settings.site_title_en': 'عنوان الموقع (إنجليزي)',
      'settings.site_title_ar': 'عنوان الموقع (عربي)',
      'settings.site_description_en': 'الوصف الافتراضي (إنجليزي)',
      'settings.site_description_ar': 'الوصف الافتراضي (عربي)',
      'settings.contact_email': 'البريد الإلكتروني للتواصل',
      'settings.save': 'حفظ الإعدادات',
      'settings.saved': 'تم حفظ الإعدادات.',
      'msg.generic': 'حدث خطأ غير متوقع.',
      'msg.tooLarge': 'الملف يتجاوز الحد الأقصى (15MB).',
      'msg.notImage': 'الرجاء اختيار ملف صورة صالح.',
      'msg.invalidImage': 'تعذّرت قراءة الصورة.',
      'msg.webpFailed': 'تعذّر تحويل الصورة إلى WebP.',
      'msg.notConfigured': 'Supabase غير مضبوط.',
      'msg.uploadFailed': 'تعذّر رفع الملف.',
      'msg.invalidFile': 'نوع الملف أو امتداده غير مدعوم.',
      'msg.invalidPdf': 'الرجاء اختيار ملف PDF صالح.',
      'msg.emptyFile': 'الملف المحدد فارغ.',
      'msg.notPdf': 'الرجاء اختيار ملف PDF صالح.',
      'record.hidden': 'مخفي / مسودة'
    },
    en: {
      'eyebrow': 'Private content management',
      'login.title': 'Portfolio admin dashboard',
      'login.subtitle': 'Sign in to manage your portfolio content and files.',
      'login.email': 'Email',
      'login.password': 'Password',
      'login.submit': 'Sign in',
      'login.back': '← Back to portfolio',
      'login.signingIn': 'Signing in…',
      'login.not_configured': 'Supabase is not configured yet. Add the project URL and anon key in assets/js/supabase/config.js.',
      'login.not_admin': 'This account is not a portfolio administrator.',
      'login.failed': 'Sign-in failed. Check your email and password.',
      'topbar.subtitle': 'Portfolio content manager',
      'topbar.theme': 'Dark',
      'topbar.lang': 'العربية',
      'topbar.logout': 'Sign out',
      'sidebar.manage': 'Manage',
      'sidebar.note': 'Manage every section of the site here. Changes reach visitors as soon as you save.',
      'tab.overview': 'Overview',
      'tab.profile': 'Profile',
      'tab.projects': 'Projects',
      'tab.certificates': 'Certificates',
      'tab.resumes': 'CV files',
      'tab.education': 'Education',
      'tab.experience': 'Experience',
      'tab.skills': 'Skills',
      'tab.articles': 'Blog',
      'tab.settings': 'Settings',
      'overview.eyebrow': 'Overview',
      'overview.title': 'Welcome back',
      'overview.subtitle': 'Manage your portfolio without editing HTML or JSON files.',
      'overview.recent': 'Recent updates',
      'overview.recent.empty': 'No updates have been recorded yet.',
      'overview.notice.title': 'First setup?',
      'overview.notice.text': 'Run supabase-schema.sql and supabase-seed.sql before managing content. See SUPABASE-SETUP.md.',
      'stat.projects': 'Published projects',
      'stat.certificates': 'Certificates',
      'stat.articles': 'Published articles',
      'stat.drafts': 'Article drafts',
      'stat.resumes': 'CV versions',
      'stat.education': 'Education entries',
      'stat.experience': 'Experience entries',
      'stat.skills': 'Skills',
      'profile.eyebrow': 'Identity',
      'profile.title': 'Profile & photo',
      'profile.subtitle': 'This data is shown on your public site.',
      'profile.full_name': 'Full name',
      'profile.title_en': 'Professional title (English)',
      'profile.title_ar': 'Professional title (Arabic)',
      'profile.tagline_en': 'Short tagline (English)',
      'profile.tagline_ar': 'Short tagline (Arabic)',
      'profile.location_en': 'Location (English)',
      'profile.location_ar': 'Location (Arabic)',
      'profile.email': 'Email',
      'profile.phone': 'Phone',
      'profile.github_url': 'GitHub URL',
      'profile.linkedin_url': 'LinkedIn URL',
      'profile.website_url': 'Website URL',
      'profile.bio_short_en': 'Short bio (English)',
      'profile.bio_short_ar': 'Short bio (Arabic)',
      'profile.bio_en': 'Detailed bio (English)',
      'profile.bio_ar': 'Detailed bio (Arabic)',
      'profile.photo': 'Profile photo',
      'profile.photo.hint': 'The original is preserved; an optimised WebP copy is generated for display.',
      'profile.photo.none': 'No new image selected',
      'profile.save': 'Save profile',
      'profile.saved': 'Profile saved.',
      'projects.eyebrow': 'Portfolio work',
      'projects.title': 'Projects',
      'projects.subtitle': 'Add, edit and delete projects and their images.',
      'projects.slug': 'Slug',
      'projects.category': 'Category',
      'projects.title_en': 'Project title (English)',
      'projects.title_ar': 'Project title (Arabic)',
      'projects.summary_en': 'Short description (English)',
      'projects.summary_ar': 'Short description (Arabic)',
      'projects.description_en': 'Detailed description (English)',
      'projects.description_ar': 'Detailed description (Arabic)',
      'projects.technologies': 'Technologies (comma separated)',
      'projects.github_url': 'GitHub URL',
      'projects.demo_url': 'Live demo URL',
      'projects.project_date': 'Project date',
      'projects.status': 'Project status',
      'projects.status.completed': 'Completed',
      'projects.status.in_progress': 'In progress',
      'projects.sort_order': 'Display order',
      'projects.is_published': 'Published on the website',
      'projects.cover': 'Cover image',
      'projects.cover.hint': 'The image is converted to an optimised WebP before upload; the original is not retained.',
      'projects.cover.none': 'No new cover image selected',
      'projects.images': 'Additional images (multiple allowed)',
      'projects.save': 'Save project',
      'projects.clear': 'Clear',
      'projects.saved': 'Project saved.',
      'projects.deleted': 'Project deleted.',
      'projects.empty': 'No projects yet.',
      'projects.edit': 'Edit',
      'projects.delete': 'Delete',
      'projects.publish': 'Publish',
      'projects.unpublish': 'Unpublish',
      'projects.confirmDelete': 'Delete this project permanently? Its images will be deleted too.',
      'projects.confirmImageDelete': 'Delete this image?',
      'certificates.eyebrow': 'Certificates & courses',
      'certificates.title': 'Certificates & courses',
      'certificates.subtitle': 'Add certificates and their files, and control publication.',
      'certificates.title_en': 'Certificate title (English)',
      'certificates.title_ar': 'Certificate title (Arabic)',
      'certificates.issuer_en': 'Issuer (English)',
      'certificates.issuer_ar': 'Issuer (Arabic)',
      'certificates.issue_date': 'Date earned',
      'certificates.date_label_en': 'Display date text (English, optional)',
      'certificates.date_label_ar': 'Display date text (Arabic, optional)',
      'certificates.category': 'Category',
      'certificates.credential_id': 'Credential ID',
      'certificates.verify_url': 'Verification URL',
      'certificates.summary_en': 'Short description (English)',
      'certificates.summary_ar': 'Short description (Arabic)',
      'certificates.file': 'Certificate file (PDF or image)',
      'certificates.file.hint': '15MB maximum.',
      'certificates.file.none': 'No new file selected',
      'certificates.sort_order': 'Display order',
      'certificates.is_published': 'Published on the website',
      'certificates.save': 'Save certificate',
      'certificates.clear': 'Clear',
      'certificates.saved': 'Certificate saved.',
      'certificates.deleted': 'Certificate deleted.',
      'certificates.empty': 'No certificates yet.',
      'certificates.edit': 'Edit',
      'certificates.delete': 'Delete',
      'certificates.publish': 'Publish',
      'certificates.unpublish': 'Unpublish',
      'certificates.confirmDelete': 'Delete this certificate permanently? Its file will be deleted too.',
      'resumes.eyebrow': 'Curriculum vitae',
      'resumes.title': 'CV files',
      'resumes.subtitle': 'Upload one PDF per language. Uploading a new file replaces the previous one for that language.',
      'resumes.language': 'CV language',
      'resumes.file': 'PDF file',
      'resumes.save': 'Upload CV',
      'resumes.saved': 'CV uploaded; the previous version for this language was replaced.',
      'resumes.deleted': 'CV deleted.',
      'resumes.empty': 'No CV uploaded yet.',
      'resumes.delete': 'Delete',
      'resumes.confirmDelete': 'Delete this CV version?',
      'resumes.lang.en': 'English',
      'resumes.lang.ar': 'Arabic',
      'education.eyebrow': 'Education & qualifications',
      'education.title': 'Education & qualifications',
      'education.subtitle': 'Add your education entries and control their visibility.',
      'education.institution_en': 'University or institution (English)',
      'education.institution_ar': 'University or institution (Arabic)',
      'education.faculty_en': 'Faculty (English)',
      'education.faculty_ar': 'Faculty (Arabic)',
      'education.field_en': 'Field of study (English)',
      'education.field_ar': 'Field of study (Arabic)',
      'education.degree_en': 'Degree (English)',
      'education.degree_ar': 'Degree (Arabic)',
      'education.start_year': 'Start year',
      'education.end_year': 'Graduation year',
      'education.grade_en': 'Grade / honours (English)',
      'education.grade_ar': 'Grade / honours (Arabic)',
      'education.gpa': 'GPA',
      'education.sort_order': 'Display order',
      'education.description_en': 'Description or details (English)',
      'education.description_ar': 'Description or details (Arabic)',
      'education.is_published': 'Shown on the website',
      'education.save': 'Save education entry',
      'education.clear': 'Clear',
      'education.saved': 'Education entry saved.',
      'education.deleted': 'Education entry deleted.',
      'education.empty': 'No education entries yet.',
      'education.edit': 'Edit',
      'education.delete': 'Delete',
      'education.publish': 'Publish',
      'education.unpublish': 'Unpublish',
      'education.confirmDelete': 'Delete this education entry permanently?',
      'experience.eyebrow': 'Work experience',
      'experience.title': 'Work & training experience',
      'experience.subtitle': 'Enter your real experience as it is; leave anything unverified out rather than inventing it.',
      'experience.title_en': 'Job title (English)',
      'experience.title_ar': 'Job title (Arabic)',
      'experience.org_en': 'Organisation (English)',
      'experience.org_ar': 'Organisation (Arabic)',
      'experience.location_en': 'Location (English)',
      'experience.location_ar': 'Location (Arabic)',
      'experience.start_date': 'Start date',
      'experience.end_date': 'End date',
      'experience.date_label_en': 'Display date text (English, optional)',
      'experience.date_label_ar': 'Display date text (Arabic, optional)',
      'experience.is_current': 'Current role',
      'experience.sort_order': 'Display order',
      'experience.description_en': 'Responsibilities (English, one per line)',
      'experience.description_ar': 'Responsibilities (Arabic, one per line)',
      'experience.skills': 'Skills or areas (comma separated)',
      'experience.is_published': 'Shown on the website',
      'experience.save': 'Save experience',
      'experience.clear': 'Clear',
      'experience.saved': 'Experience saved.',
      'experience.deleted': 'Experience deleted.',
      'experience.empty': 'No experience entries yet.',
      'experience.edit': 'Edit',
      'experience.delete': 'Delete',
      'experience.publish': 'Publish',
      'experience.unpublish': 'Unpublish',
      'experience.confirmDelete': 'Delete this experience entry permanently?',
      'skills.eyebrow': 'Skills',
      'skills.title': 'Skills',
      'skills.subtitle': 'Group your skills and control their visibility. Do not publish proficiency percentages unless they are official.',
      'skills.name_en': 'Skill name (English)',
      'skills.name_ar': 'Skill name (Arabic)',
      'skills.category': 'Category',
      'skills.level': 'Level (optional)',
      'skills.icon': 'Icon or image URL (optional)',
      'skills.sort_order': 'Display order',
      'skills.is_published': 'Shown on the website',
      'skills.save': 'Save skill',
      'skills.clear': 'Clear',
      'skills.saved': 'Skill saved.',
      'skills.deleted': 'Skill deleted.',
      'skills.empty': 'No skills yet.',
      'skills.edit': 'Edit',
      'skills.delete': 'Delete',
      'skills.publish': 'Publish',
      'skills.unpublish': 'Unpublish',
      'skills.confirmDelete': 'Delete this skill permanently?',
      'articles.eyebrow': 'Blog & articles',
      'articles.title': 'Blog & articles',
      'articles.subtitle': 'Create drafts and publish them. Published articles appear on the blog page.',
      'articles.slug': 'Slug',
      'articles.category_key': 'Category key',
      'articles.title_en': 'Article title (English)',
      'articles.title_ar': 'Article title (Arabic)',
      'articles.category_en': 'Category name (English)',
      'articles.category_ar': 'Category name (Arabic)',
      'articles.excerpt_en': 'Excerpt (English)',
      'articles.excerpt_ar': 'Excerpt (Arabic)',
      'articles.content_en': 'Article body (English, one paragraph per line)',
      'articles.content_ar': 'Article body (Arabic, one paragraph per line)',
      'articles.tags': 'Tags (comma separated)',
      'articles.published_at': 'Publication date',
      'articles.sort_order': 'Display order or priority',
      'articles.is_published': 'Published',
      'articles.cover': 'Cover image',
      'articles.cover.none': 'No new cover image selected',
      'articles.preview': 'Preview before publishing',
      'articles.preview.title': 'Article preview (draft)',
      'articles.meta_title_en': 'Meta Title (English)',
      'articles.meta_title_ar': 'Meta Title (Arabic)',
      'articles.meta_description_en': 'Meta Description (English)',
      'articles.meta_description_ar': 'Meta Description (Arabic)',
      'articles.save': 'Save article',
      'articles.clear': 'Clear',
      'articles.saved': 'Article saved.',
      'articles.deleted': 'Article deleted.',
      'articles.empty': 'No articles yet.',
      'articles.edit': 'Edit',
      'articles.delete': 'Delete',
      'articles.publish': 'Publish',
      'articles.unpublish': 'Unpublish',
      'articles.confirmDelete': 'Delete this article permanently?',
      'settings.eyebrow': 'Site settings',
      'settings.title': 'Site settings',
      'settings.subtitle': 'Optional global settings for the public pages.',
      'settings.site_title_en': 'Site title (English)',
      'settings.site_title_ar': 'Site title (Arabic)',
      'settings.site_description_en': 'Default description (English)',
      'settings.site_description_ar': 'Default description (Arabic)',
      'settings.contact_email': 'Contact email',
      'settings.save': 'Save settings',
      'settings.saved': 'Settings saved.',
      'msg.generic': 'An unexpected error occurred.',
      'msg.tooLarge': 'File exceeds the 15MB limit.',
      'msg.notImage': 'Please choose a valid image file.',
      'msg.invalidImage': 'Could not read the image.',
      'msg.webpFailed': 'Could not convert the image to WebP.',
      'msg.notConfigured': 'Supabase is not configured.',
      'msg.uploadFailed': 'Upload failed.',
      'msg.invalidFile': 'The file type or extension is not supported.',
      'msg.invalidPdf': 'Please choose a valid PDF file.',
      'msg.emptyFile': 'The selected file is empty.',
      'msg.notPdf': 'Please choose a valid PDF file.',
      'record.hidden': 'Hidden / draft'
    }
  };

  /* ------------------------------------------------------------------ */
  /* Helpers                                                            */
  /* ------------------------------------------------------------------ */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function t(key) {
    var table = I18N[lang] || I18N.ar;
    return table[key] || I18N.ar[key] || key;
  }

  function setMessage(id, text, isError) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text || '';
    if (isError) el.setAttribute('data-state', 'error');
    else if (text) el.setAttribute('data-state', 'success');
    else el.removeAttribute('data-state');
  }

  function errorText(err) {
    var msg = (err && err.message) || '';
    if (msg === 'file-too-large') return t('msg.tooLarge');
    if (msg === 'not-image') return t('msg.notImage');
    if (msg === 'invalid-file-type') return t('msg.invalidFile');
    if (msg === 'invalid-pdf') return t('msg.invalidPdf');
    if (msg === 'empty-file') return t('msg.emptyFile');
    if (msg === 'invalid-image') return t('msg.invalidImage');
    if (msg === 'webp-failed') return t('msg.webpFailed');
    if (msg === 'supabase-not-configured' || msg === 'missing-arguments') return t('msg.notConfigured');
    if (/storage/i.test(msg) || /upload/i.test(msg)) return t('msg.uploadFailed');
    return t('msg.generic');
  }

  async function deleteCreatedRow(table, id) {
    if (!id) return false;
    try {
      var result = await db.from(table).delete().eq('id', id);
      if (result.error) {
        console.warn('Created row rollback failed.', table, result.error);
        return false;
      }
      return true;
    } catch (err) {
      console.warn('Created row rollback failed.', table, err);
      return false;
    }
  }

  function applyLang() {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    $$('[data-i18n-admin]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n-admin')); });
    var toggle = $('#langToggle');
    if (toggle) toggle.textContent = lang === 'ar' ? 'English' : 'العربية';
    var submit = $('#loginForm button[type="submit"]');
    if (submit) submit.textContent = t('login.submit');
    var themeBtn = $('#themeToggle');
    if (themeBtn) themeBtn.textContent = document.documentElement.getAttribute('data-theme') === 'dark'
      ? (lang === 'ar' ? 'فاتح' : 'Light')
      : t('topbar.theme');
    refreshRecordLabels();
    var articlePreview = $('#articlePreview');
    if (articlePreview && !articlePreview.hidden) renderArticlePreview();
  }

  function applyTheme(theme) {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    var btn = $('#themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? (lang === 'ar' ? 'فاتح' : 'Light') : t('topbar.theme');
  }

  function slugify(value) {
    return (value || '')
      .toString()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }

  function csv(value) {
    return String(value || '')
      .split(',')
      .map(function (x) { return x.trim(); })
      .filter(Boolean);
  }

  function toDate(value) {
    var date = value ? new Date(value) : null;
    return date && !isNaN(date.getTime()) ? value : null;
  }

  function shortText(value, max) {
    return String(value || '').trim().slice(0, max || 120);
  }

  function formatBytes(value) {
    var bytes = Number(value || 0);
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function formatAdminDate(value) {
    if (!value) return '';
    var date = new Date(value);
    if (isNaN(date.getTime())) return String(value);
    try { return date.toLocaleDateString(lang === 'ar' ? 'ar' : 'en', { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch (err) { return String(value); }
  }

  function listOf(table) {
    var node = document.getElementById(table + 'List');
    return node;
  }

  function emptyState(container, key) {
    container.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'form-note';
    p.textContent = t(key);
    container.appendChild(p);
  }

  /* Generic record row with edit / publish / delete actions. */
  function recordRow(opts) {
    var row = document.createElement('div');
    row.className = 'record';

    if (opts.image) {
      var img = document.createElement('img');
      img.src = opts.image;
      img.alt = '';
      img.loading = 'lazy';
      row.appendChild(img);
    }

    var body = document.createElement('div');
    body.className = 'record-body';
    var title = document.createElement('strong');
    title.textContent = opts.title;
    var sub = document.createElement('span');
    sub.textContent = opts.subtitle || '';
    body.appendChild(title);
    if (opts.subtitle) body.appendChild(sub);
    row.appendChild(body);

    var badge = document.createElement('span');
    badge.className = 'badge ' + (opts.published ? 'on' : 'off');
    badge.textContent = opts.published ? t(opts.publishKey) : t('record.hidden');
    row.appendChild(badge);

    var actions = document.createElement('div');
    actions.className = 'record-actions';

    var edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'secondary';
    edit.textContent = t(opts.editKey);
    edit.addEventListener('click', opts.onEdit);

    actions.appendChild(edit);

    if (opts.onToggle) {
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'secondary';
      toggle.textContent = opts.published ? t(opts.unpublishKey) : t(opts.publishActionKey);
      toggle.addEventListener('click', opts.onToggle);
      actions.appendChild(toggle);
    }

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'danger';
    del.textContent = t(opts.deleteKey);
    del.addEventListener('click', opts.onDelete);
    actions.appendChild(del);

    row.appendChild(actions);
    return row;
  }

  /* Re-labels buttons on the currently rendered record lists after a language
   * switch, without reloading them. */
  function refreshRecordLabels() {
    [['projects', projects, 'projects'],
     ['certificates', certificates, 'certificates'],
     ['education', education, 'education'],
     ['experience', experience, 'experience'],
     ['skills', skills, 'skills'],
     ['articles', articles, 'articles']].forEach(function (group) {
      var rows = group[1];
      var list = listOf(group[0]);
      if (!list || !rows) return;
      if (rows.length === 0) {
        emptyState(list, group[2] + '.empty');
        return;
      }
      list.innerHTML = '';
      rows.forEach(function (row) { list.appendChild(renderRecord(group[0], row)); });
    });

    if (resumes && resumes.length) renderResumes();
    else if (resumes) emptyState(listOf('resumes'), 'resumes.empty');
  }

  /* ------------------------------------------------------------------ */
  /* Session                                                            */
  /* ------------------------------------------------------------------ */
  async function init() {
    applyLang();
    applyTheme(readStored(THEME_KEY) || 'light');
    bindChrome();

    if (!db) {
      setMessage('loginMessage', t('login.not_configured'), true);
      var submit = $('#loginForm button[type="submit"]');
      if (submit) submit.disabled = true;
      return;
    }

    db.auth.onAuthStateChange(function (event) {
      if (event === 'SIGNED_OUT') window.location.reload();
    });

    var isAdmin = await auth.isAdmin();
    if (!isAdmin) {
      var session = await auth.getSession();
      if (session) {
        setMessage('loginMessage', t('login.not_admin'), true);
        await auth.signOut();
      }
      return;
    }

    $('#loginPanel').hidden = true;
    $('#dashboard').hidden = false;

    await Promise.all([
      loadOverview(),
      loadProfile(),
      loadProjects(),
      loadCertificates(),
      loadResumes(),
      loadEducation(),
      loadExperience(),
      loadSkills(),
      loadArticles(),
      loadSettings()
    ]);
    renderRecent();
  }

  function bindChrome() {
    $$('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.tab').forEach(function (x) { x.classList.toggle('active', x === btn); });
        $$('.panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + btn.getAttribute('data-tab')); });
      });
    });
    $$('[data-shortcut]').forEach(function (btn) {
      btn.addEventListener('click', function () { activateTab(btn.getAttribute('data-shortcut')); });
    });

    var langBtn = $('#langToggle');
    if (langBtn) langBtn.addEventListener('click', function () {
      lang = lang === 'ar' ? 'en' : 'ar';
      writeStored(LANG_KEY, lang);
      applyLang();
    });

    var themeBtn = $('#themeToggle');
    if (themeBtn) themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      writeStored(THEME_KEY, next);
      applyTheme(next);
    });

    var loginForm = $('#loginForm');
    if (loginForm) loginForm.addEventListener('submit', onLogin);

    var logoutBtn = $('#logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', async function () {
      await auth.signOut();
      window.location.reload();
    });
  }

  function activateTab(name) {
    $$('.tab').forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-tab') === name); });
    $$('.panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + name); });
  }

  async function onLogin(event) {
    event.preventDefault();
    var form = event.target;
    var submit = form.querySelector('button[type="submit"]');
    setMessage('loginMessage', t('login.signingIn'), false);
    if (submit) submit.disabled = true;
    var email = $('#email').value;
    var password = $('#password').value;
    try {
      var { error } = await auth.signIn(email, password);
      if (error) throw error;
      var admin = await auth.isAdmin();
      if (!admin) {
        await auth.signOut();
        setMessage('loginMessage', t('login.not_admin'), true);
        if (submit) submit.disabled = false;
        return;
      }
      window.location.reload();
    } catch (err) {
      setMessage('loginMessage', t('login.failed'), true);
      if (submit) submit.disabled = false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Overview                                                           */
  /* ------------------------------------------------------------------ */
  function renderRecent() {
    var wrap = $('#recentChanges');
    if (!wrap) return;
    var entries = [];
    var groups = [
      { rows: projects, tab: 'projects', title: function (row) { return row.title_en || row.title_ar || row.slug; } },
      { rows: certificates, tab: 'certificates', title: function (row) { return row.title_en || row.title_ar; } },
      { rows: education, tab: 'education', title: function (row) { return row.degree_en || row.institution_en; } },
      { rows: experience, tab: 'experience', title: function (row) { return row.title_en || row.org_en; } },
      { rows: skills, tab: 'skills', title: function (row) { return row.name_en || row.name_ar; } },
      { rows: articles, tab: 'articles', title: function (row) { return row.title_en || row.title_ar || row.slug; } },
      { rows: resumes, tab: 'resumes', title: function (row) { return t('resumes.lang.' + (row.language || 'en')); } }
    ];
    groups.forEach(function (group) {
      (group.rows || []).forEach(function (row) {
        if (!row.updated_at) return;
        entries.push({ title: group.title(row) || '', date: row.updated_at, tab: group.tab });
      });
    });
    entries.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    entries = entries.slice(0, 5);
    if (!entries.length) {
      emptyState(wrap, 'overview.recent.empty');
      return;
    }
    wrap.replaceChildren.apply(wrap, entries.map(function (entry) {
      var item = document.createElement('div');
      item.className = 'recent-item';
      var body = document.createElement('div');
      var title = document.createElement('strong');
      title.textContent = entry.title || t('tab.' + entry.tab);
      body.appendChild(title);
      item.appendChild(body);
      var date = document.createElement('span');
      date.textContent = formatAdminDate(entry.date);
      item.appendChild(date);
      return item;
    }));
  }

  async function loadOverview() {
    try {
      var results = await Promise.all([
        db.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', true),
        db.from('certificates').select('id', { count: 'exact', head: true }).eq('is_published', true),
        db.from('articles').select('id', { count: 'exact', head: true }).eq('is_published', true),
        db.from('articles').select('id', { count: 'exact', head: true }).eq('is_published', false),
        db.from('resumes').select('id', { count: 'exact', head: true }),
        db.from('education').select('id', { count: 'exact', head: true }).eq('is_published', true),
        db.from('experiences').select('id', { count: 'exact', head: true }).eq('is_published', true),
        db.from('skills').select('id', { count: 'exact', head: true }).eq('is_published', true)
      ]);
      var failed = results.find(function (result) { return result.error; });
      if (failed) throw failed.error;
      var ids = ['statProjects', 'statCertificates', 'statArticles', 'statDrafts', 'statResumes', 'statEducation', 'statExperience', 'statSkills'];
      ids.forEach(function (id, i) {
        var count = results[i].count;
        var node = document.getElementById(id);
        if (node) node.textContent = count != null ? count : '—';
      });
      renderRecent();
    } catch (err) {
      console.warn('Overview could not be loaded.', err);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Profile                                                            */
  /* ------------------------------------------------------------------ */
  var storedPhotoPath = '';
  var storedPhotoUrl = '';
  var storedPhotoOriginalPath = '';
  var storedPhotoOriginalUrl = '';

  var PROFILE_FIELDS = [
    'full_name', 'title_en', 'title_ar', 'tagline_en', 'tagline_ar',
    'bio_short_en', 'bio_short_ar', 'bio_en', 'bio_ar',
    'location_en', 'location_ar', 'email', 'phone',
    'github_url', 'linkedin_url', 'website_url'
  ];

  async function loadProfile() {
    try {
      var { data, error } = await db.from('profiles').select('*').eq('id', true).maybeSingle();
      if (error) throw error;
      if (!data) return;
      var form = $('#profileForm');
      PROFILE_FIELDS.forEach(function (name) {
        var field = form.elements[name];
        if (field) field.value = data[name] || '';
      });
      storedPhotoPath = data.photo_path || '';
      storedPhotoUrl = data.photo_url || '';
      storedPhotoOriginalPath = data.photo_original_path || '';
      storedPhotoOriginalUrl = data.photo_original_url || '';
      if (storedPhotoPath && media) {
        var photoUrl = await media.signedUrl('profile', storedPhotoPath);
        if (photoUrl) storedPhotoUrl = photoUrl;
      }
      var preview = $('#profilePreview');
      if (preview && storedPhotoUrl) {
        preview.src = storedPhotoUrl;
        preview.hidden = false;
      }
    } catch (err) {
      console.warn('Profile could not be loaded.', err);
    }
  }

  function bindProfileForm() {
    var form = $('#profileForm');
    if (!form) return;

    var photo = $('#profilePhoto');
    photo.addEventListener('change', function () {
      var preview = $('#profilePreview');
      var name = $('#profilePhotoName');
      var file = photo.files[0];
      if (file) {
        preview.src = URL.createObjectURL(file);
        preview.hidden = false;
        if (name) name.textContent = file.name;
      } else if (name) {
        name.textContent = t('profile.photo.none');
      }
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      var submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      setMessage('profileMessage', '', false);

      var payload = {};
      PROFILE_FIELDS.forEach(function (name) {
        payload[name] = form.elements[name] ? form.elements[name].value.trim() : '';
      });

      var file = photo.files[0];
      var uploaded = null;
      var persisted = false;
      try {
        if (file) {
          uploaded = await media.uploadFile({
            bucket: 'profile', folder: 'profile', file: file,
            optimize: true, retainOriginal: true, maxDim: 1000, quality: 0.9
          });
          /* Store durable paths, not expiring signed URLs. */
          payload.photo_url = '';
          payload.photo_path = uploaded.path;
          payload.photo_original_url = '';
          payload.photo_original_path = uploaded.originalPath;
        } else {
          payload.photo_url = storedPhotoPath ? '' : storedPhotoUrl;
          payload.photo_path = storedPhotoPath;
          payload.photo_original_url = storedPhotoOriginalPath ? '' : storedPhotoOriginalUrl;
          payload.photo_original_path = storedPhotoOriginalPath;
        }

        var { error } = await db.from('profiles').update(payload).eq('id', true);
        if (error) throw error;
        persisted = true;
        if (uploaded) {
          if (storedPhotoPath && storedPhotoPath !== uploaded.path) await media.removeFile('profile', storedPhotoPath);
          if (storedPhotoOriginalPath && storedPhotoOriginalPath !== uploaded.originalPath) {
            await media.removeFile('profile', storedPhotoOriginalPath);
          }
          storedPhotoPath = uploaded.path;
          storedPhotoUrl = uploaded.url;
          storedPhotoOriginalPath = uploaded.originalPath;
          storedPhotoOriginalUrl = uploaded.originalUrl;
        }
        setMessage('profileMessage', t('profile.saved'), false);
      } catch (err) {
        if (uploaded && !persisted) {
          await media.removeFile('profile', uploaded.path);
          if (uploaded.originalPath) await media.removeFile('profile', uploaded.originalPath);
        }
        setMessage('profileMessage', errorText(err), true);
      }
      if (submit) submit.disabled = false;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Projects                                                           */
  /* ------------------------------------------------------------------ */
  var projects = [];
  var editingImages = [];
  var pendingProjectImages = [];
  var pendingProjectImageUrls = [];

  function projectForm() { return $('#projectForm'); }

  function resetProjectForm() {
    var form = projectForm();
    form.reset();
    form.elements['id'].value = '';
    form.elements['sort_order'].value = '0';
    form.elements['is_published'].checked = true;
    var coverPreview = $('#coverPreview');
    if (coverPreview) coverPreview.hidden = true;
    var coverName = $('#coverName');
    if (coverName) coverName.textContent = t('projects.cover.none');
    editingImages = [];
    clearPendingProjectImages();
    renderEditingImages();
  }

  function clearPendingProjectImages() {
    pendingProjectImageUrls.forEach(function (url) { URL.revokeObjectURL(url); });
    pendingProjectImageUrls = [];
    pendingProjectImages = [];
  }

  function bindProjectForm() {
    var form = projectForm();
    if (!form) return;

    var cover = $('#projectCover');
    cover.addEventListener('change', function () {
      var preview = $('#coverPreview');
      var name = $('#coverName');
      var file = cover.files[0];
      if (file) {
        preview.src = URL.createObjectURL(file);
        preview.hidden = false;
        if (name) name.textContent = file.name;
      } else if (name) {
        name.textContent = t('projects.cover.none');
      }
    });

    var extra = $('#projectImages');
    if (extra) extra.addEventListener('change', function () {
      clearPendingProjectImages();
      pendingProjectImages = Array.prototype.slice.call(extra.files || []);
      pendingProjectImages.forEach(function (file) {
        pendingProjectImageUrls.push(URL.createObjectURL(file));
      });
      renderEditingImages();
    });

    var reset = $('#projectReset');
    if (reset) reset.addEventListener('click', function () {
      resetProjectForm();
      setMessage('projectMessage', '', false);
    });

    form.addEventListener('submit', onSaveProject);
  }

  async function loadProjects() {
    try {
      var { data, error } = await db
        .from('projects')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;
      projects = data || [];
      if (projects.length && media) {
        projects = await media.hydrate(projects, 'projects', [['cover_image_path', 'cover_image_url']]);
      }
      renderProjects();
    } catch (err) {
      console.warn('Projects could not be loaded.', err);
      projects = [];
      var list = listOf('projects');
      if (list) list.innerHTML = '';
    }
  }

  function renderProjects() {
    var wrap = listOf('projects');
    if (!wrap) return;

    if (projects.length === 0) {
      emptyState(wrap, 'projects.empty');
      return;
    }

    wrap.innerHTML = '';
    projects.forEach(function (project) { wrap.appendChild(renderRecord('projects', project)); });
  }

  async function startEditProject(id) {
    var project = projects.find(function (p) { return p.id === id; });
    if (!project) return;
    var form = projectForm();
    form.elements['id'].value = project.id;
    form.elements['slug'].value = project.slug || '';
    form.elements['title_en'].value = project.title_en || '';
    form.elements['title_ar'].value = project.title_ar || '';
    form.elements['summary_en'].value = project.summary_en || '';
    form.elements['summary_ar'].value = project.summary_ar || '';
    form.elements['description_en'].value = project.description_en || '';
    form.elements['description_ar'].value = project.description_ar || '';
    form.elements['technologies'].value = (project.technologies || []).join(', ');
    form.elements['category'].value = project.category || 'web';
    form.elements['github_url'].value = project.github_url || '';
    form.elements['demo_url'].value = project.demo_url || '';
    form.elements['project_date'].value = project.project_date || '';
    form.elements['status'].value = project.status || 'completed';
    form.elements['sort_order'].value = project.sort_order != null ? project.sort_order : 0;
    form.elements['is_published'].checked = !!project.is_published;

    var cover = $('#projectCover');
    cover.value = '';
    var coverPreview = $('#coverPreview');
    if (coverPreview) {
      coverPreview.hidden = !project.cover_image_url;
      if (project.cover_image_url) coverPreview.src = project.cover_image_url;
    }
    var coverName = $('#coverName');
    if (coverName) coverName.textContent = project.cover_image_path
      ? (lang === 'ar' ? 'الغلاف الحالي' : 'Current cover')
      : t('projects.cover.none');
    var extra = $('#projectImages');
    if (extra) extra.value = '';
    clearPendingProjectImages();
    var hint = $('#projectImagesHint');
    if (hint) hint.textContent = '';

    await loadProjectImages(project.id);
    activateTab('projects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function loadProjectImages(projectId) {
    editingImages = [];
    try {
      var { data, error } = await db
        .from('project_images')
        .select('*')
        .eq('project_id', projectId)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      editingImages = data || [];
      if (editingImages.length && media) {
        editingImages = await media.hydrate(editingImages, 'projects', [['image_path', 'image_url']]);
      }
    } catch (err) {
      console.warn('Project images could not be loaded.', err);
    }
    renderEditingImages();
  }

  function renderEditingImages() {
    var wrap = $('#projectImagesList');
    if (!wrap) return;
    wrap.innerHTML = '';
    var hint = $('#projectImagesHint');
    if (hint) {
      var parts = [];
      if (editingImages.length) parts.push((lang === 'ar' ? 'الصور الحالية: ' : 'Current images: ') + editingImages.length);
      if (pendingProjectImages.length) parts.push((lang === 'ar' ? 'صور جديدة: ' : 'New images: ') + pendingProjectImages.length);
      hint.textContent = parts.join(' · ');
    }
    editingImages.forEach(function (image) {
      var item = document.createElement('div');
      item.className = 'thumb';
      if (image.image_url) {
        var img = document.createElement('img');
        img.src = image.image_url;
        img.alt = '';
        img.loading = 'lazy';
        item.appendChild(img);
      }
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', t('projects.confirmImageDelete'));
      remove.addEventListener('click', function () { removeProjectImage(image); });
      item.appendChild(remove);
      wrap.appendChild(item);
    });
    pendingProjectImages.forEach(function (file, index) {
      var item = document.createElement('div');
      item.className = 'thumb pending';
      var img = document.createElement('img');
      img.src = pendingProjectImageUrls[index];
      img.alt = file.name;
      item.appendChild(img);
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', (lang === 'ar' ? 'إزالة ' : 'Remove ') + file.name);
      remove.addEventListener('click', function () {
        URL.revokeObjectURL(pendingProjectImageUrls[index]);
        pendingProjectImages.splice(index, 1);
        pendingProjectImageUrls.splice(index, 1);
        renderEditingImages();
      });
      item.appendChild(remove);
      wrap.appendChild(item);
    });
  }

  async function removeProjectImage(image) {
    if (!window.confirm(t('projects.confirmImageDelete'))) return;
    try {
      var { error } = await db.from('project_images').delete().eq('id', image.id);
      if (error) throw error;
      await media.removeFile('projects', image.image_path);
      editingImages = editingImages.filter(function (x) { return x.id !== image.id; });
      renderEditingImages();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function togglePublish(project) {
    try {
      var { error } = await db
        .from('projects')
        .update({ is_published: !project.is_published })
        .eq('id', project.id);
      if (error) throw error;
      await loadProjects();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function deleteProject(project) {
    if (!window.confirm(t('projects.confirmDelete'))) return;
    try {
      var imageResult = await db.from('project_images').select('image_path').eq('project_id', project.id);
      if (imageResult.error) throw imageResult.error;
      var { error } = await db.from('projects').delete().eq('id', project.id);
      if (error) throw error;
      for (var i = 0; i < (imageResult.data || []).length; i++) {
        if (imageResult.data[i].image_path) await media.removeFile('projects', imageResult.data[i].image_path);
      }
      if (project.cover_image_path) await media.removeFile('projects', project.cover_image_path);
      setMessage('projectMessage', t('projects.deleted'), false);
      await loadProjects();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function onSaveProject(event) {
    event.preventDefault();
    var form = projectForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('projectMessage', '', false);

    var id = form.elements['id'].value;
    var slug = slugify(form.elements['slug'].value) || slugify(form.elements['title_en'].value);

    var createdProject = false;
    var completed = false;
    var uploadedCover = null;
    var coverPersisted = false;
    var uploadedImages = [];
    var payload = {
      slug: slug,
      title_en: form.elements['title_en'].value.trim(),
      title_ar: form.elements['title_ar'].value.trim(),
      summary_en: form.elements['summary_en'].value.trim(),
      summary_ar: form.elements['summary_ar'].value.trim(),
      description_en: form.elements['description_en'].value.trim(),
      description_ar: form.elements['description_ar'].value.trim(),
      technologies: csv(form.elements['technologies'].value),
      category: form.elements['category'].value,
      github_url: form.elements['github_url'].value.trim(),
      demo_url: form.elements['demo_url'].value.trim(),
      project_date: form.elements['project_date'].value || null,
      status: form.elements['status'].value,
      sort_order: parseInt(form.elements['sort_order'].value, 10) || 0,
      is_published: form.elements['is_published'].checked
    };

    try {
      if (id) {
        var { error } = await db.from('projects').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        var inserted = await db.from('projects').insert(payload).select('id').single();
        if (inserted.error) throw inserted.error;
        id = inserted.data.id;
        createdProject = true;
      }

      var coverFile = $('#projectCover').files[0];
      if (coverFile) {
        var current = projects.find(function (p) { return p.id === id; });
        uploadedCover = await media.uploadFile({
          bucket: 'projects',
          folder: 'projects/' + id,
          file: coverFile,
          optimize: true,
          maxDim: 1600,
          quality: 0.9
        });
        var update = await db.from('projects').update({
          cover_image_url: '',
          cover_image_path: uploadedCover.path
        }).eq('id', id);
        if (update.error) throw update.error;
        coverPersisted = true;
        if (current && current.cover_image_path && current.cover_image_path !== uploadedCover.path) {
          await media.removeFile('projects', current.cover_image_path);
        }
      }

      var files = pendingProjectImages.slice();
      for (var i = 0; i < files.length; i++) {
        var file = files[i];
        var result = await media.uploadFile({
          bucket: 'projects',
          folder: 'projects/' + id,
          file: file,
          optimize: true,
          maxDim: 1600,
          quality: 0.9
        });
        var uploadRecord = { upload: result, persisted: false };
        uploadedImages.push(uploadRecord);
        var row = await db.from('project_images').insert({
          project_id: id,
          image_url: '',
          image_path: result.path,
          sort_order: editingImages.length + i
        });
        if (row.error) throw row.error;
        uploadRecord.persisted = true;
      }

      completed = true;
      setMessage('projectMessage', t('projects.saved'), false);
      resetProjectForm();
      await loadProjects();
      await loadOverview();
    } catch (err) {
      /* A failed create is rolled back so an incomplete project is not left
       * behind. For an existing project, only unreferenced new uploads are
       * removed; successfully persisted replacements stay in place. */
      if (createdProject && !completed) {
        var rolledBack = await deleteCreatedRow('projects', id);
        if (rolledBack) {
          if (uploadedCover) await media.removeFile('projects', uploadedCover.path);
          for (var j = 0; j < uploadedImages.length; j++) {
            await media.removeFile('projects', uploadedImages[j].upload.path);
          }
        }
      } else {
        if (uploadedCover && !coverPersisted) await media.removeFile('projects', uploadedCover.path);
        for (var k = 0; k < uploadedImages.length; k++) {
          if (!uploadedImages[k].persisted) await media.removeFile('projects', uploadedImages[k].upload.path);
        }
      }
      setMessage('projectMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* Certificates                                                       */
  /* ------------------------------------------------------------------ */
  var certificates = [];

  function certificateForm() { return $('#certificateForm'); }

  function resetCertificateForm() {
    var form = certificateForm();
    form.reset();
    form.elements['id'].value = '';
    form.elements['sort_order'].value = '0';
    form.elements['is_published'].checked = true;
    var preview = $('#certificatePreview');
    if (preview) preview.hidden = true;
    var name = $('#certificateFileName');
    if (name) name.textContent = t('certificates.file.none');
  }

  function bindCertificateForm() {
    var form = certificateForm();
    if (!form) return;

    var file = $('#certificateFile');
    file.addEventListener('change', function () {
      var preview = $('#certificatePreview');
      var name = $('#certificateFileName');
      var chosen = file.files[0];
      if (chosen) {
        if (chosen.type.indexOf('image/') === 0) {
          preview.src = URL.createObjectURL(chosen);
          preview.hidden = false;
        }
        if (name) name.textContent = chosen.name;
      } else if (name) {
        name.textContent = t('certificates.file.none');
      }
    });

    var reset = $('#certificateReset');
    if (reset) reset.addEventListener('click', function () {
      resetCertificateForm();
      setMessage('certificateMessage', '', false);
    });

    form.addEventListener('submit', onSaveCertificate);
  }

  async function loadCertificates() {
    try {
      var { data, error } = await db
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) throw error;
      certificates = data || [];
      if (certificates.length && media) {
        certificates = await media.hydrate(certificates, 'certificates', [['file_path', 'file_url']]);
      }
      renderCertificates();
    } catch (err) {
      console.warn('Certificates could not be loaded.', err);
      certificates = [];
      var list = listOf('certificates');
      if (list) list.innerHTML = '';
    }
  }

  function renderCertificates() {
    var wrap = listOf('certificates');
    if (!wrap) return;
    if (certificates.length === 0) {
      emptyState(wrap, 'certificates.empty');
      return;
    }
    wrap.innerHTML = '';
    certificates.forEach(function (row) { wrap.appendChild(renderRecord('certificates', row)); });
  }

  async function startEditCertificate(id) {
    var row = certificates.find(function (c) { return c.id === id; });
    if (!row) return;
    var form = certificateForm();
    form.elements['id'].value = row.id;
    form.elements['title_en'].value = row.title_en || '';
    form.elements['title_ar'].value = row.title_ar || '';
    form.elements['issuer_en'].value = row.issuer_en || '';
    form.elements['issuer_ar'].value = row.issuer_ar || '';
    form.elements['issue_date'].value = row.issue_date || '';
    form.elements['date_label_en'].value = row.date_label_en || '';
    form.elements['date_label_ar'].value = row.date_label_ar || '';
    form.elements['category'].value = row.category || '';
    form.elements['credential_id'].value = row.credential_id || '';
    form.elements['verify_url'].value = row.verify_url || '';
    form.elements['summary_en'].value = row.summary_en || '';
    form.elements['summary_ar'].value = row.summary_ar || '';
    form.elements['sort_order'].value = row.sort_order != null ? row.sort_order : 0;
    form.elements['is_published'].checked = !!row.is_published;

    var file = $('#certificateFile');
    file.value = '';
    var preview = $('#certificatePreview');
    var currentImage = row.file_type && row.file_type.indexOf('image/') === 0 && row.file_url;
    if (preview) {
      preview.hidden = !currentImage;
      if (currentImage) preview.src = row.file_url;
    }
    var name = $('#certificateFileName');
    if (name) name.textContent = t('certificates.file.none');
    var current = $('#certificateCurrentFile');
    if (current) current.textContent = row.file_name
      ? (lang === 'ar' ? 'الملف الحالي: ' : 'Current file: ') + row.file_name
      : '';
    activateTab('certificates');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function togglePublishCertificate(row) {
    try {
      var { error } = await db
        .from('certificates')
        .update({ is_published: !row.is_published })
        .eq('id', row.id);
      if (error) throw error;
      await loadCertificates();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function deleteCertificate(row) {
    if (!window.confirm(t('certificates.confirmDelete'))) return;
    try {
      var { error } = await db.from('certificates').delete().eq('id', row.id);
      if (error) throw error;
      if (row.file_path) await media.removeFile('certificates', row.file_path);
      setMessage('certificateMessage', t('certificates.deleted'), false);
      await loadCertificates();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function onSaveCertificate(event) {
    event.preventDefault();
    var form = certificateForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('certificateMessage', '', false);
    var id = form.elements['id'].value;
    var current = id ? certificates.find(function (row) { return row.id === id; }) : null;
    var payload = {
      title_en: form.elements['title_en'].value.trim(), title_ar: form.elements['title_ar'].value.trim(),
      issuer_en: form.elements['issuer_en'].value.trim(), issuer_ar: form.elements['issuer_ar'].value.trim(),
      issue_date: toDate(form.elements['issue_date'].value),
      date_label_en: form.elements['date_label_en'].value.trim(),
      date_label_ar: form.elements['date_label_ar'].value.trim(), category: form.elements['category'].value.trim(),
      credential_id: form.elements['credential_id'].value.trim(), verify_url: form.elements['verify_url'].value.trim(),
      summary_en: form.elements['summary_en'].value.trim(), summary_ar: form.elements['summary_ar'].value.trim(),
      sort_order: parseInt(form.elements['sort_order'].value, 10) || 0,
      is_published: form.elements['is_published'].checked
    };
    var uploadedFile = null;
    var filePersisted = false;
    var createdCertificate = false;
    var completed = false;
    try {
      if (id) {
        var { error } = await db.from('certificates').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        var inserted = await db.from('certificates').insert(payload).select('id').single();
        if (inserted.error) throw inserted.error;
        id = inserted.data.id;
        createdCertificate = true;
      }
      var file = $('#certificateFile').files[0];
      if (file) {
        uploadedFile = await media.uploadFile({
          bucket: 'certificates', folder: 'certificates/' + id, file: file,
          optimize: file.type.indexOf('image/') === 0, maxDim: 1600, quality: 0.9
        });
        var update = await db.from('certificates').update({
          file_url: '', file_path: uploadedFile.path,
          file_name: media.safeName(file.name), file_type: uploadedFile.contentType || file.type,
          file_size: uploadedFile.size || file.size
        }).eq('id', id);
        if (update.error) throw update.error;
        filePersisted = true;
        if (current && current.file_path && current.file_path !== uploadedFile.path) {
          await media.removeFile('certificates', current.file_path);
        }
      }
      completed = true;
      setMessage('certificateMessage', t('certificates.saved'), false);
      resetCertificateForm();
      await loadCertificates();
      await loadOverview();
    } catch (err) {
      if (createdCertificate && !completed) await deleteCreatedRow('certificates', id);
      if (uploadedFile && !filePersisted) await media.removeFile('certificates', uploadedFile.path);
      setMessage('certificateMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* CVs                                                                */
  /* ------------------------------------------------------------------ */
  var resumes = [];

  function bindResumeForm() {
    var form = $('#resumeForm');
    if (!form) return;
    form.addEventListener('submit', onSaveResume);
  }

  async function loadResumes() {
    try {
      var { data, error } = await db.from('resumes').select('*').order('language', { ascending: true });
      if (error) throw error;
      resumes = data || [];
      if (resumes.length && media) {
        resumes = await media.hydrate(resumes, 'resumes', [['file_path', 'file_url']]);
      }
      renderResumes();
    } catch (err) {
      console.warn('CV files could not be loaded.', err);
      resumes = [];
    }
  }

  function renderResumes() {
    var wrap = listOf('resumes');
    if (!wrap) return;
    if (resumes.length === 0) {
      emptyState(wrap, 'resumes.empty');
      return;
    }
    wrap.innerHTML = '';
    resumes.forEach(function (row) {
      var item = document.createElement('div');
      item.className = 'record';
      var body = document.createElement('div');
      body.className = 'record-body';
      var title = document.createElement('strong');
      title.textContent = t('resumes.lang.' + (row.language || 'en'));
      var sub = document.createElement('span');
      sub.textContent = [row.file_name, formatBytes(row.file_size), formatAdminDate(row.updated_at)].filter(Boolean).join(' · ');
      body.appendChild(title);
      body.appendChild(sub);
      item.appendChild(body);
      var open = document.createElement('button');
      open.type = 'button'; open.className = 'secondary';
      open.textContent = lang === 'ar' ? 'فتح' : 'Open';
      if (row.file_url) open.addEventListener('click', function () { window.open(row.file_url, '_blank', 'noopener'); });
      else open.disabled = true;
      item.appendChild(open);
      var del = document.createElement('button');
      del.type = 'button'; del.className = 'danger'; del.textContent = t('resumes.delete');
      del.addEventListener('click', function () { deleteResume(row); });
      item.appendChild(del);
      wrap.appendChild(item);
    });
  }

  async function onSaveResume(event) {
    event.preventDefault();
    var form = event.target;
    var submit = form.querySelector('button[type="submit"]');
    var file = $('#resumeFile').files[0];
    if (!file) {
      setMessage('resumeMessage', t('msg.notPdf'), true);
      return;
    }
    if (submit) submit.disabled = true;
    setMessage('resumeMessage', '', false);
    var language = form.elements['language'].value;
    var uploaded = null;
    var persisted = false;
    try {
      uploaded = await media.uploadFile({ bucket: 'resumes', folder: 'resumes/' + language, file: file, optimize: false });
      var payload = {
        language: language, file_url: '', file_path: uploaded.path,
        file_name: media.safeName(file.name), file_type: uploaded.contentType || 'application/pdf', file_size: file.size
      };
      var existing = resumes.find(function (row) { return row.language === language; });
      if (existing) {
        var update = await db.from('resumes').update(payload).eq('id', existing.id);
        if (update.error) throw update.error;
      } else {
        var insert = await db.from('resumes').insert(payload);
        if (insert.error) throw insert.error;
      }
      persisted = true;
      if (existing && existing.file_path && existing.file_path !== uploaded.path) await media.removeFile('resumes', existing.file_path);
      setMessage('resumeMessage', t('resumes.saved'), false);
      form.reset();
      await loadResumes();
      await loadOverview();
    } catch (err) {
      if (uploaded && !persisted) await media.removeFile('resumes', uploaded.path);
      setMessage('resumeMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  async function deleteResume(row) {
    if (!window.confirm(t('resumes.confirmDelete'))) return;
    try {
      var { error } = await db.from('resumes').delete().eq('id', row.id);
      if (error) throw error;
      if (row.file_path) await media.removeFile('resumes', row.file_path);
      setMessage('resumeMessage', t('resumes.deleted'), false);
      await loadResumes();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Education                                                          */
  /* ------------------------------------------------------------------ */
  var education = [];

  function educationForm() { return $('#educationForm'); }

  function resetEducationForm() {
    var form = educationForm();
    form.reset();
    form.elements['id'].value = '';
    form.elements['sort_order'].value = '0';
    form.elements['is_published'].checked = true;
  }

  function bindEducationForm() {
    var form = educationForm();
    if (!form) return;
    var reset = $('#educationReset');
    if (reset) reset.addEventListener('click', function () {
      resetEducationForm();
      setMessage('educationMessage', '', false);
    });
    form.addEventListener('submit', onSaveEducation);
  }

  async function loadEducation() {
    try {
      var { data, error } = await db
        .from('education')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('start_year', { ascending: false });
      if (error) throw error;
      education = data || [];
      renderEducation();
    } catch (err) {
      console.warn('Education could not be loaded.', err);
      education = [];
      var list = listOf('education');
      if (list) list.innerHTML = '';
    }
  }

  function renderEducation() {
    var wrap = listOf('education');
    if (!wrap) return;
    if (education.length === 0) {
      emptyState(wrap, 'education.empty');
      return;
    }
    wrap.innerHTML = '';
    education.forEach(function (row) { wrap.appendChild(renderRecord('education', row)); });
  }

  async function startEditEducation(id) {
    var row = education.find(function (e) { return e.id === id; });
    if (!row) return;
    var form = educationForm();
    form.elements['id'].value = row.id;
    form.elements['institution_en'].value = row.institution_en || '';
    form.elements['institution_ar'].value = row.institution_ar || '';
    form.elements['faculty_en'].value = row.faculty_en || '';
    form.elements['faculty_ar'].value = row.faculty_ar || '';
    form.elements['field_en'].value = row.field_en || '';
    form.elements['field_ar'].value = row.field_ar || '';
    form.elements['degree_en'].value = row.degree_en || '';
    form.elements['degree_ar'].value = row.degree_ar || '';
    form.elements['start_year'].value = row.start_year != null ? row.start_year : '';
    form.elements['end_year'].value = row.end_year != null ? row.end_year : '';
    form.elements['grade_en'].value = row.grade_en || '';
    form.elements['grade_ar'].value = row.grade_ar || '';
    form.elements['gpa'].value = row.gpa || '';
    form.elements['description_en'].value = row.description_en || '';
    form.elements['description_ar'].value = row.description_ar || '';
    form.elements['sort_order'].value = row.sort_order != null ? row.sort_order : 0;
    form.elements['is_published'].checked = !!row.is_published;
    activateTab('education');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function togglePublishEducation(row) {
    try {
      var { error } = await db.from('education').update({ is_published: !row.is_published }).eq('id', row.id);
      if (error) throw error;
      await loadEducation();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function deleteEducation(row) {
    if (!window.confirm(t('education.confirmDelete'))) return;
    try {
      var { error } = await db.from('education').delete().eq('id', row.id);
      if (error) throw error;
      setMessage('educationMessage', t('education.deleted'), false);
      await loadEducation();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function onSaveEducation(event) {
    event.preventDefault();
    var form = educationForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('educationMessage', '', false);

    var id = form.elements['id'].value;
    var payload = {
      institution_en: form.elements['institution_en'].value.trim(),
      institution_ar: form.elements['institution_ar'].value.trim(),
      faculty_en: form.elements['faculty_en'].value.trim(),
      faculty_ar: form.elements['faculty_ar'].value.trim(),
      field_en: form.elements['field_en'].value.trim(),
      field_ar: form.elements['field_ar'].value.trim(),
      degree_en: form.elements['degree_en'].value.trim(),
      degree_ar: form.elements['degree_ar'].value.trim(),
      start_year: form.elements['start_year'].value ? parseInt(form.elements['start_year'].value, 10) : null,
      end_year: form.elements['end_year'].value ? parseInt(form.elements['end_year'].value, 10) : null,
      grade_en: form.elements['grade_en'].value.trim(),
      grade_ar: form.elements['grade_ar'].value.trim(),
      gpa: form.elements['gpa'].value.trim(),
      description_en: form.elements['description_en'].value.trim(),
      description_ar: form.elements['description_ar'].value.trim(),
      sort_order: parseInt(form.elements['sort_order'].value, 10) || 0,
      is_published: form.elements['is_published'].checked
    };

    try {
      if (id) {
        var { error } = await db.from('education').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        var inserted = await db.from('education').insert(payload).select('id').single();
        if (inserted.error) throw inserted.error;
      }
      setMessage('educationMessage', t('education.saved'), false);
      resetEducationForm();
      await loadEducation();
      await loadOverview();
    } catch (err) {
      setMessage('educationMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* Experience                                                         */
  /* ------------------------------------------------------------------ */
  var experience = [];

  function experienceForm() { return $('#experienceForm'); }

  function resetExperienceForm() {
    var form = experienceForm();
    form.reset();
    form.elements['id'].value = '';
    form.elements['sort_order'].value = '0';
    form.elements['is_published'].checked = true;
  }

  function bindExperienceForm() {
    var form = experienceForm();
    if (!form) return;
    var reset = $('#experienceReset');
    if (reset) reset.addEventListener('click', function () {
      resetExperienceForm();
      setMessage('experienceMessage', '', false);
    });
    form.addEventListener('submit', onSaveExperience);
  }

  async function loadExperience() {
    try {
      var { data, error } = await db
        .from('experiences')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('start_date', { ascending: false });
      if (error) throw error;
      experience = data || [];
      renderExperience();
    } catch (err) {
      console.warn('Experience could not be loaded.', err);
      experience = [];
      var list = listOf('experience');
      if (list) list.innerHTML = '';
    }
  }

  function renderExperience() {
    var wrap = listOf('experience');
    if (!wrap) return;
    if (experience.length === 0) {
      emptyState(wrap, 'experience.empty');
      return;
    }
    wrap.innerHTML = '';
    experience.forEach(function (row) { wrap.appendChild(renderRecord('experience', row)); });
  }

  async function startEditExperience(id) {
    var row = experience.find(function (e) { return e.id === id; });
    if (!row) return;
    var form = experienceForm();
    form.elements['id'].value = row.id;
    form.elements['title_en'].value = row.title_en || '';
    form.elements['title_ar'].value = row.title_ar || '';
    form.elements['org_en'].value = row.org_en || '';
    form.elements['org_ar'].value = row.org_ar || '';
    form.elements['location_en'].value = row.location_en || '';
    form.elements['location_ar'].value = row.location_ar || '';
    form.elements['start_date'].value = row.start_date || '';
    form.elements['end_date'].value = row.end_date || '';
    form.elements['date_label_en'].value = row.date_label_en || '';
    form.elements['date_label_ar'].value = row.date_label_ar || '';
    form.elements['is_current'].checked = !!row.is_current;
    form.elements['description_en'].value = row.description_en || '';
    form.elements['description_ar'].value = row.description_ar || '';
    form.elements['skills'].value = (row.skills || []).join(', ');
    form.elements['sort_order'].value = row.sort_order != null ? row.sort_order : 0;
    form.elements['is_published'].checked = !!row.is_published;
    activateTab('experience');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function togglePublishExperience(row) {
    try {
      var { error } = await db.from('experiences').update({ is_published: !row.is_published }).eq('id', row.id);
      if (error) throw error;
      await loadExperience();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function deleteExperience(row) {
    if (!window.confirm(t('experience.confirmDelete'))) return;
    try {
      var { error } = await db.from('experiences').delete().eq('id', row.id);
      if (error) throw error;
      setMessage('experienceMessage', t('experience.deleted'), false);
      await loadExperience();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function onSaveExperience(event) {
    event.preventDefault();
    var form = experienceForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('experienceMessage', '', false);

    var id = form.elements['id'].value;
    var payload = {
      title_en: form.elements['title_en'].value.trim(),
      title_ar: form.elements['title_ar'].value.trim(),
      org_en: form.elements['org_en'].value.trim(),
      org_ar: form.elements['org_ar'].value.trim(),
      location_en: form.elements['location_en'].value.trim(),
      location_ar: form.elements['location_ar'].value.trim(),
      start_date: toDate(form.elements['start_date'].value),
      end_date: form.elements['is_current'].checked ? null : toDate(form.elements['end_date'].value),
      date_label_en: form.elements['date_label_en'].value.trim(),
      date_label_ar: form.elements['date_label_ar'].value.trim(),
      is_current: form.elements['is_current'].checked,
      description_en: form.elements['description_en'].value.trim(),
      description_ar: form.elements['description_ar'].value.trim(),
      skills: csv(form.elements['skills'].value),
      sort_order: parseInt(form.elements['sort_order'].value, 10) || 0,
      is_published: form.elements['is_published'].checked
    };

    try {
      if (id) {
        var { error } = await db.from('experiences').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        var inserted = await db.from('experiences').insert(payload).select('id').single();
        if (inserted.error) throw inserted.error;
      }
      setMessage('experienceMessage', t('experience.saved'), false);
      resetExperienceForm();
      await loadExperience();
      await loadOverview();
    } catch (err) {
      setMessage('experienceMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* Skills                                                             */
  /* ------------------------------------------------------------------ */
  var skills = [];

  function skillForm() { return $('#skillForm'); }

  function resetSkillForm() {
    var form = skillForm();
    form.reset();
    form.elements['id'].value = '';
    form.elements['sort_order'].value = '0';
    form.elements['is_published'].checked = true;
  }

  function bindSkillForm() {
    var form = skillForm();
    if (!form) return;
    var reset = $('#skillReset');
    if (reset) reset.addEventListener('click', function () {
      resetSkillForm();
      setMessage('skillMessage', '', false);
    });
    form.addEventListener('submit', onSaveSkill);
  }

  async function loadSkills() {
    try {
      var { data, error } = await db
        .from('skills')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name_en', { ascending: true });
      if (error) throw error;
      skills = data || [];
      renderSkills();
    } catch (err) {
      console.warn('Skills could not be loaded.', err);
      skills = [];
      var list = listOf('skills');
      if (list) list.innerHTML = '';
    }
  }

  function renderSkills() {
    var wrap = listOf('skills');
    if (!wrap) return;
    if (skills.length === 0) {
      emptyState(wrap, 'skills.empty');
      return;
    }
    wrap.innerHTML = '';
    skills.forEach(function (row) { wrap.appendChild(renderRecord('skills', row)); });
  }

  async function startEditSkill(id) {
    var row = skills.find(function (s) { return s.id === id; });
    if (!row) return;
    var form = skillForm();
    form.elements['id'].value = row.id;
    form.elements['name_en'].value = row.name_en || '';
    form.elements['name_ar'].value = row.name_ar || '';
    form.elements['category'].value = row.category || 'additional';
    form.elements['level'].value = row.level || '';
    form.elements['icon'].value = row.icon || '';
    form.elements['sort_order'].value = row.sort_order != null ? row.sort_order : 0;
    form.elements['is_published'].checked = !!row.is_published;
    activateTab('skills');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function togglePublishSkill(row) {
    try {
      var { error } = await db.from('skills').update({ is_published: !row.is_published }).eq('id', row.id);
      if (error) throw error;
      await loadSkills();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function deleteSkill(row) {
    if (!window.confirm(t('skills.confirmDelete'))) return;
    try {
      var { error } = await db.from('skills').delete().eq('id', row.id);
      if (error) throw error;
      setMessage('skillMessage', t('skills.deleted'), false);
      await loadSkills();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function onSaveSkill(event) {
    event.preventDefault();
    var form = skillForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('skillMessage', '', false);

    var id = form.elements['id'].value;
    var payload = {
      name_en: form.elements['name_en'].value.trim(),
      name_ar: form.elements['name_ar'].value.trim(),
      category: form.elements['category'].value,
      level: form.elements['level'].value.trim(),
      icon: form.elements['icon'].value.trim(),
      sort_order: parseInt(form.elements['sort_order'].value, 10) || 0,
      is_published: form.elements['is_published'].checked
    };

    try {
      if (id) {
        var { error } = await db.from('skills').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        var inserted = await db.from('skills').insert(payload).select('id').single();
        if (inserted.error) throw inserted.error;
      }
      setMessage('skillMessage', t('skills.saved'), false);
      resetSkillForm();
      await loadSkills();
      await loadOverview();
    } catch (err) {
      setMessage('skillMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* Articles                                                           */
  /* ------------------------------------------------------------------ */
  var articles = [];

  function articleForm() { return $('#articleForm'); }

  var articlePreviewObjectUrl = '';

  function hideArticlePreview() {
    var preview = $('#articlePreview');
    if (preview) preview.hidden = true;
    if (articlePreviewObjectUrl) {
      URL.revokeObjectURL(articlePreviewObjectUrl);
      articlePreviewObjectUrl = '';
    }
  }

  function resetArticleForm() {
    var form = articleForm();
    form.reset();
    form.elements['id'].value = '';
    form.elements['sort_order'].value = '0';
    form.elements['is_published'].checked = false;
    var coverPreview = $('#articleCoverPreview');
    if (coverPreview) coverPreview.hidden = true;
    var name = $('#articleCoverName');
    if (name) name.textContent = t('articles.cover.none');
    hideArticlePreview();
  }

  function renderArticlePreview() {
    var form = articleForm();
    var preview = $('#articlePreview');
    if (!form || !preview) return;
    var value = function (name) {
      var field = form.elements[name];
      return field ? field.value.trim() : '';
    };
    var l = lang;
    var title = value(l === 'ar' ? 'title_ar' : 'title_en') || value('title_en') || value('title_ar');
    var excerpt = value(l === 'ar' ? 'excerpt_ar' : 'excerpt_en') || value('excerpt_en') || value('excerpt_ar');
    var category = value(l === 'ar' ? 'category_ar' : 'category_en') || value('category_en') || value('category_ar');
    var body = value(l === 'ar' ? 'content_ar' : 'content_en') || value('content_en') || value('content_ar');
    preview.replaceChildren();
    var heading = document.createElement('h2');
    heading.textContent = t('articles.preview.title');
    preview.appendChild(heading);
    var article = document.createElement('article');
    if (category) article.appendChild(Object.assign(document.createElement('span'), { className: 'chip', textContent: category }));
    var articleTitle = document.createElement('h3');
    articleTitle.textContent = title || t('articles.preview.title');
    article.appendChild(articleTitle);
    if (excerpt) {
      var summary = document.createElement('p');
      summary.className = 'section-lead';
      summary.textContent = excerpt;
      article.appendChild(summary);
    }
    body.split(/\n+/).map(function (line) { return line.trim(); }).filter(Boolean).forEach(function (line) {
      var paragraph = document.createElement('p');
      paragraph.textContent = line;
      article.appendChild(paragraph);
    });
    var file = $('#articleCover').files[0];
    var id = value('id');
    var current = id ? articles.find(function (row) { return row.id === id; }) : null;
    var coverUrl = current && current.cover_url ? current.cover_url : '';
    if (file) {
      if (articlePreviewObjectUrl) URL.revokeObjectURL(articlePreviewObjectUrl);
      articlePreviewObjectUrl = URL.createObjectURL(file);
      coverUrl = articlePreviewObjectUrl;
    }
    if (coverUrl) {
      var image = document.createElement('img');
      image.src = coverUrl;
      image.alt = title;
      image.className = 'project-cover article-cover';
      article.appendChild(image);
    }
    preview.appendChild(article);
    preview.hidden = false;
  }

  function bindArticleForm() {
    var form = articleForm();
    if (!form) return;

    var cover = $('#articleCover');
    if (cover) cover.addEventListener('change', function () {
      var name = $('#articleCoverName');
      var file = cover.files[0];
      if (name) name.textContent = file ? file.name : t('articles.cover.none');
      var preview = $('#articleCoverPreview');
      if (!preview) return;
      if (file) {
        preview.src = URL.createObjectURL(file);
        preview.hidden = false;
      } else {
        preview.hidden = true;
      }
    });

    var previewButton = $('#articlePreviewButton');
    if (previewButton) previewButton.addEventListener('click', function () {
      renderArticlePreview();
      var preview = $('#articlePreview');
      if (preview) preview.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    var reset = $('#articleReset');
    if (reset) reset.addEventListener('click', function () {
      resetArticleForm();
      setMessage('articleMessage', '', false);
    });
    form.addEventListener('submit', onSaveArticle);
  }

  async function loadArticles() {
    try {
      var { data, error } = await db
        .from('articles')
        .select('*')
        .order('published_at', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      articles = data || [];
      if (articles.length && media) {
        articles = await media.hydrate(articles, 'articles', [['cover_path', 'cover_url']]);
      }
      renderArticles();
    } catch (err) {
      console.warn('Articles could not be loaded.', err);
      articles = [];
      var list = listOf('articles');
      if (list) list.innerHTML = '';
    }
  }

  function renderArticles() {
    var wrap = listOf('articles');
    if (!wrap) return;
    if (articles.length === 0) {
      emptyState(wrap, 'articles.empty');
      return;
    }
    wrap.innerHTML = '';
    articles.forEach(function (row) { wrap.appendChild(renderRecord('articles', row)); });
  }

  async function startEditArticle(id) {
    var row = articles.find(function (a) { return a.id === id; });
    if (!row) return;
    var form = articleForm();
    form.elements['id'].value = row.id;
    form.elements['slug'].value = row.slug || '';
    form.elements['title_en'].value = row.title_en || '';
    form.elements['title_ar'].value = row.title_ar || '';
    form.elements['category_key'].value = row.category_key || '';
    form.elements['category_en'].value = row.category_en || '';
    form.elements['category_ar'].value = row.category_ar || '';
    form.elements['excerpt_en'].value = row.excerpt_en || '';
    form.elements['excerpt_ar'].value = row.excerpt_ar || '';
    form.elements['content_en'].value = row.content_en || '';
    form.elements['content_ar'].value = row.content_ar || '';
    form.elements['tags'].value = (row.tags || []).join(', ');
    form.elements['published_at'].value = row.published_at || '';
    form.elements['sort_order'].value = row.sort_order != null ? row.sort_order : 0;
    form.elements['is_published'].checked = !!row.is_published;
    form.elements['meta_title_en'].value = row.meta_title_en || '';
    form.elements['meta_title_ar'].value = row.meta_title_ar || '';
    form.elements['meta_description_en'].value = row.meta_description_en || '';
    form.elements['meta_description_ar'].value = row.meta_description_ar || '';

    var cover = $('#articleCover');
    cover.value = '';
    var name = $('#articleCoverName');
    if (name) name.textContent = row.cover_path ? (lang === 'ar' ? 'الغلاف الحالي' : 'Current cover') : t('articles.cover.none');
    var coverPreview = $('#articleCoverPreview');
    if (coverPreview) {
      coverPreview.hidden = !row.cover_url;
      if (row.cover_url) coverPreview.src = row.cover_url;
    }
    hideArticlePreview();
    activateTab('articles');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function togglePublishArticle(row) {
    try {
      var { error } = await db
        .from('articles')
        .update({ is_published: !row.is_published })
        .eq('id', row.id);
      if (error) throw error;
      await loadArticles();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function deleteArticle(row) {
    if (!window.confirm(t('articles.confirmDelete'))) return;
    try {
      var { error } = await db.from('articles').delete().eq('id', row.id);
      if (error) throw error;
      if (row.cover_path) await media.removeFile('articles', row.cover_path);
      setMessage('articleMessage', t('articles.deleted'), false);
      await loadArticles();
      await loadOverview();
    } catch (err) {
      alert(errorText(err));
    }
  }

  async function onSaveArticle(event) {
    event.preventDefault();
    var form = articleForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('articleMessage', '', false);
    var id = form.elements['id'].value;
    var current = id ? articles.find(function (row) { return row.id === id; }) : null;
    var published = form.elements['is_published'].checked;
    var publishedAt = form.elements['published_at'].value;
    var payload = {
      slug: slugify(form.elements['slug'].value) || slugify(form.elements['title_en'].value),
      title_en: form.elements['title_en'].value.trim(), title_ar: form.elements['title_ar'].value.trim(),
      category_key: form.elements['category_key'].value.trim(), category_en: form.elements['category_en'].value.trim(),
      category_ar: form.elements['category_ar'].value.trim(), excerpt_en: form.elements['excerpt_en'].value.trim(),
      excerpt_ar: form.elements['excerpt_ar'].value.trim(), content_en: form.elements['content_en'].value.trim(),
      content_ar: form.elements['content_ar'].value.trim(), tags: csv(form.elements['tags'].value),
      published_at: published ? (publishedAt || new Date().toISOString().slice(0, 10)) : null,
      sort_order: parseInt(form.elements['sort_order'].value, 10) || 0, is_published: published,
      meta_title_en: form.elements['meta_title_en'].value.trim(), meta_title_ar: form.elements['meta_title_ar'].value.trim(),
      meta_description_en: form.elements['meta_description_en'].value.trim(),
      meta_description_ar: form.elements['meta_description_ar'].value.trim()
    };
    var uploadedCover = null;
    var coverPersisted = false;
    var createdArticle = false;
    var completed = false;
    try {
      if (id) {
        var { error } = await db.from('articles').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        var inserted = await db.from('articles').insert(payload).select('id').single();
        if (inserted.error) throw inserted.error;
        id = inserted.data.id;
        createdArticle = true;
      }
      var file = $('#articleCover').files[0];
      if (file) {
        uploadedCover = await media.uploadFile({
          bucket: 'articles', folder: 'articles/' + id, file: file,
          optimize: true, maxDim: 1600, quality: 0.9
        });
        var update = await db.from('articles').update({ cover_url: '', cover_path: uploadedCover.path }).eq('id', id);
        if (update.error) throw update.error;
        coverPersisted = true;
        if (current && current.cover_path && current.cover_path !== uploadedCover.path) await media.removeFile('articles', current.cover_path);
      }
      completed = true;
      setMessage('articleMessage', t('articles.saved'), false);
      resetArticleForm();
      await loadArticles();
      await loadOverview();
    } catch (err) {
      if (createdArticle && !completed) await deleteCreatedRow('articles', id);
      if (uploadedCover && !coverPersisted) await media.removeFile('articles', uploadedCover.path);
      setMessage('articleMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* Settings                                                           */
  /* ------------------------------------------------------------------ */
  function settingsForm() { return $('#settingsForm'); }

  function bindSettingsForm() {
    var form = settingsForm();
    if (!form) return;
    form.addEventListener('submit', onSaveSettings);
  }

  async function loadSettings() {
    try {
      var { data, error } = await db.from('site_settings').select('*').eq('id', true).maybeSingle();
      if (error) throw error;
      if (!data) return;
      var form = settingsForm();
      var values = {
        site_title_en: data.site_title_en || data.site_title || '',
        site_title_ar: data.site_title_ar || data.site_title || '',
        site_description_en: data.site_description_en || data.site_description || '',
        site_description_ar: data.site_description_ar || data.site_description || '',
        contact_email: data.contact_email || ''
      };
      Object.keys(values).forEach(function (name) {
        if (form.elements[name]) form.elements[name].value = values[name];
      });
    } catch (err) {
      console.warn('Site settings could not be loaded.', err);
    }
  }

  async function onSaveSettings(event) {
    event.preventDefault();
    var form = settingsForm();
    var submit = form.querySelector('button[type="submit"]');
    if (submit) submit.disabled = true;
    setMessage('settingsMessage', '', false);

    var payload = {
      site_title_en: form.elements['site_title_en'].value.trim(),
      site_title_ar: form.elements['site_title_ar'].value.trim(),
      site_description_en: form.elements['site_description_en'].value.trim(),
      site_description_ar: form.elements['site_description_ar'].value.trim(),
      contact_email: form.elements['contact_email'].value.trim()
    };
    /* Retain the original columns for older clients and external backups. */
    payload.site_title = payload.site_title_en;
    payload.site_description = payload.site_description_en;

    try {
      var { error } = await db.from('site_settings').update(payload).eq('id', true);
      if (error) throw error;
      setMessage('settingsMessage', t('settings.saved'), false);
    } catch (err) {
      setMessage('settingsMessage', errorText(err), true);
    }
    if (submit) submit.disabled = false;
  }

  /* ------------------------------------------------------------------ */
  /* Record rendering shared by most sections                           */
  /* ------------------------------------------------------------------ */
  var SECTION_META = {
    projects: {
      title: function (row) { return row.title_en || row.title_ar || row.slug; },
      subtitle: function (row) { return row.category || ''; },
      image: function (row) { return row.cover_image_url; },
      publishKey: 'projects.is_published',
      editKey: 'projects.edit',
      deleteKey: 'projects.delete',
      publishActionKey: 'projects.publish',
      unpublishKey: 'projects.unpublish'
    },
    certificates: {
      title: function (row) { return row.title_en || row.title_ar || ''; },
      subtitle: function (row) { return [row.issuer_en, row.issue_date].filter(Boolean).join(' · '); },
      image: function (row) {
        return row.file_type && row.file_type.indexOf('image/') === 0 ? row.file_url : '';
      },
      publishKey: 'certificates.is_published',
      editKey: 'certificates.edit',
      deleteKey: 'certificates.delete',
      publishActionKey: 'certificates.publish',
      unpublishKey: 'certificates.unpublish'
    },
    education: {
      title: function (row) { return row.degree_en || row.field_en || row.institution_en || ''; },
      subtitle: function (row) {
        return [row.start_year, row.end_year].filter(Boolean).join(' — ')
          + (row.institution_en ? ' · ' + row.institution_en : '');
      },
      image: function () { return ''; },
      publishKey: 'education.is_published',
      editKey: 'education.edit',
      deleteKey: 'education.delete',
      publishActionKey: 'education.publish',
      unpublishKey: 'education.unpublish'
    },
    experience: {
      title: function (row) { return row.title_en || row.title_ar || ''; },
      subtitle: function (row) {
        return [row.org_en, row.location_en].filter(Boolean).join(' · ');
      },
      image: function () { return ''; },
      publishKey: 'experience.is_published',
      editKey: 'experience.edit',
      deleteKey: 'experience.delete',
      publishActionKey: 'experience.publish',
      unpublishKey: 'experience.unpublish'
    },
    skills: {
      title: function (row) { return row.name_en || row.name_ar || ''; },
      subtitle: function (row) { return row.level || ''; },
      image: function (row) { return row.icon && row.icon.indexOf('http') === 0 ? row.icon : ''; },
      publishKey: 'skills.is_published',
      editKey: 'skills.edit',
      deleteKey: 'skills.delete',
      publishActionKey: 'skills.publish',
      unpublishKey: 'skills.unpublish'
    },
    articles: {
      title: function (row) { return row.title_en || row.title_ar || row.slug; },
      subtitle: function (row) {
        return [row.category_en, row.published_at].filter(Boolean).join(' · ');
      },
      image: function (row) { return row.cover_url; },
      publishKey: 'articles.is_published',
      editKey: 'articles.edit',
      deleteKey: 'articles.delete',
      publishActionKey: 'articles.publish',
      unpublishKey: 'articles.unpublish'
    }
  };

  var EDITORS = {
    projects: startEditProject,
    certificates: startEditCertificate,
    education: startEditEducation,
    experience: startEditExperience,
    skills: startEditSkill,
    articles: startEditArticle
  };

  var TOGGLES = {
    projects: togglePublish,
    certificates: togglePublishCertificate,
    education: togglePublishEducation,
    experience: togglePublishExperience,
    skills: togglePublishSkill,
    articles: togglePublishArticle
  };

  var REMOVERS = {
    projects: deleteProject,
    certificates: deleteCertificate,
    education: deleteEducation,
    experience: deleteExperience,
    skills: deleteSkill,
    articles: deleteArticle
  };

  function renderRecord(section, row) {
    var meta = SECTION_META[section];
    if (!meta) return document.createElement('div');
    return recordRow({
      image: meta.image(row),
      title: meta.title(row),
      subtitle: meta.subtitle(row),
      published: !!row.is_published,
      publishKey: meta.publishKey,
      editKey: meta.editKey,
      deleteKey: meta.deleteKey,
      publishActionKey: meta.publishActionKey,
      unpublishKey: meta.unpublishKey,
      onEdit: function () { EDITORS[section](row.id); },
      onToggle: function () { TOGGLES[section](row); },
      onDelete: function () { REMOVERS[section](row); }
    });
  }

  /* ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    bindProfileForm();
    bindProjectForm();
    bindCertificateForm();
    bindResumeForm();
    bindEducationForm();
    bindExperienceForm();
    bindSkillForm();
    bindArticleForm();
    bindSettingsForm();
    init();
  });
})();
