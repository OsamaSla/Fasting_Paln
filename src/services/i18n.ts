import type { PlanId } from '../domain/types';

export type Language = 'en' | 'he' | 'ar';

export const translations = {
  en: {
    home: 'Today', timer: 'Your fast', start: 'Start fasting', end: 'End fast', beginEating: 'Start eating window', finishEating: 'Finish eating window',
    fasting: 'Fasting', eating: 'Eating window', completed: 'Goal reached', ready: 'Ready when you are', remaining: 'remaining', elapsed: 'elapsed',
    plan: 'Your plan', choosePlan: 'Choose a rhythm', custom: 'Custom duration', hours: 'hours', water: 'Water', addWater: 'Add water', today: 'Today',
    goal: 'Daily goal', weight: 'Weight & note', save: 'Save entry', history: 'History', noHistory: 'Your completed fasts will appear here.', streak: 'Day streak',
    settings: 'Settings', notifications: 'Reminders', startReminder: 'Fast started', halfwayReminder: 'Halfway point', goalReminder: 'Goal reached',
    units: 'Weight units', kg: 'Kilograms', lb: 'Pounds', language: 'Language', english: 'English', hebrew: 'עברית', arabic: 'العربية',
    export: 'Export backup', import: 'Import backup', reset: 'Reset local data', restore: 'Restore purchases', premium: 'Daywell Plus', premiumCopy: 'More ways to reflect, coming soon.',
    onboardingTitle: 'Make room for a rhythm that fits.', onboardingCopy: 'A simple place to track your fasting routine and daily check-ins.', skip: 'Skip for now', continue: 'Continue',
    goalQuestion: 'What would you like to focus on?', scheduleQuestion: 'When do you usually have your first meal?', general: 'General wellbeing', consistency: 'A steady routine', mindful: 'Mindful tracking',
    experienceQuestion: 'How familiar are you with fasting?', experienceNew: 'I’m new to fasting', experienceSome: 'I’ve tried it a little', experienceExperienced: 'I have a regular fasting routine',
    routineMorning: 'Early morning', routineMidday: 'Around midday', routineEvening: 'Later in the day',
    back: 'Back',
    focusLabel: 'Your focus', firstMealLabel: 'Usual first meal',
    recommendationTitle: 'A starting rhythm for you', recommendationCopy: 'Based on your fasting experience, this is a gentle place to begin. You can change your plan any time.', recommendationReason12: 'A 12-hour fast leaves a 12-hour eating window and is a gentle starting rhythm.', recommendationReason14: 'A 14-hour fast leaves a 10-hour eating window for a flexible daily rhythm.', recommendationReason16: 'A 16-hour fast leaves an 8-hour eating window, a familiar daily rhythm for people with experience.', recommendationAlternatives: 'Choose another starting plan', selectedPlan: 'Selected plan',
    educational: 'Milestones are general time markers for reflection, not medical guidance.', milestones: 'Time markers', started: 'Started', ended: 'Ended', edit: 'Edit', delete: 'Delete',
    food: 'Food', meals: 'Meals & calories', addMeal: 'Log meal', mealName: 'Meal name', calories: 'Calories', breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack', dailyCalories: "Today's calories", scanFood: 'Scan food', barcode: 'Barcode scanner', aiScan: 'AI food scan', recipes: 'Recipes', minutes: 'min', insight: 'Daily insight', insightCopy: 'A simple meal log can make your fasting rhythm easier to understand.', healthConnect: 'Health Connect', healthConnectCopy: 'Health data sync will be available in the Android build.', comingSoon: 'Coming soon', recipeOats: 'Overnight oats', recipeBowl: 'Green grain bowl', recipeSalad: 'Chickpea crunch salad', measurements: 'Body measurements', bodyProgress: 'Body progress', waist: 'Waist', bodyFat: 'Body fat', bodyWater: 'Body water', muscle: 'Muscle', bone: 'Bone mass', addMeasurement: 'Save measurement', exportCsv: 'Export CSV', csvCopied: 'CSV backup copied to clipboard.', profile: 'Profile', profileCopy: 'Your local health profile',
    notePlaceholder: 'A note for today (optional)', weightPlaceholder: 'Weight', noEntries: 'No check-ins yet.', backupImported: 'Backup imported.', invalidBackup: 'That backup file is not valid.', validDuration: 'Choose a duration from 1 to 72 hours.', validTimes: 'Use valid start and end times.', balanced: 'A balanced daily rhythm.', longer: 'A longer fasting window.', compact: 'A compact eating window.', weekly: 'Track two lighter intake days each week.', customDescription: 'Choose a duration that fits your day.', morning: 'Morning', midday: 'Midday', evening: 'Evening', system: 'System', light: 'Light', dark: 'Dark', on: 'On', off: 'Off', localBackup: 'Local backup', backupCopied: 'Backup copied to clipboard.', cancel: 'Cancel', gentle: 'A gentle starting rhythm.', flexible: 'A flexible everyday plan.', omadDescription: 'One meal a day.', fullDay: 'A full day fast.', jokerDay: 'Joker Day', jokerActive: 'Joker Day active — your streak is protected today.', jokerConfirm: 'Skip today without breaking your streak? One Joker Day bridges a single missed day.', jokerUse: 'Use it', planTab: 'Your plan',
    specialOccasion: 'Special occasion', startTime: 'Start time', endTime: 'End time', logSpecial: 'Log special occasion',
    specialTimesHelp: 'Log a completed fast for today using HH:MM (24-hour time). End must be after start and not in the future. This does not change your plan or active timer.',
    specialSaveError: 'Could not save your fast. Check your connection and try again.', specialSaving: 'Saving…',
    account: 'Sign in or create an account', email: 'Email', password: 'Password', displayName: 'Display name', signIn: 'Sign in', signUp: 'Create account', noAccount: "Don't have an account?", haveAccount: 'Already have an account?', errorRequired: 'Please fill in all required fields.', errorInvalidEmail: 'Please enter a valid email.', errorShortPassword: 'Password must be at least 6 characters.', errorEmailInUse: 'That email is already registered.', errorWrongPassword: 'Incorrect email or password.', signOut: 'Sign out',
  },
  he: {
    home: 'היום', timer: 'הצום שלך', start: 'התחלת צום', end: 'סיום צום', beginEating: 'התחלת חלון אכילה', finishEating: 'סיום חלון אכילה',
    fasting: 'בצום', eating: 'חלון אכילה', completed: 'היעד הושג', ready: 'מתחילים כשמתאים לך', remaining: 'נותרו', elapsed: 'חלפו',
    plan: 'התוכנית שלך', choosePlan: 'בחירת קצב', custom: 'משך מותאם', hours: 'שעות', water: 'מים', addWater: 'הוספת מים', today: 'היום',
    goal: 'יעד יומי', weight: 'משקל והערה', save: 'שמירת רישום', history: 'היסטוריה', noHistory: 'צומות שהסתיימו יופיעו כאן.', streak: 'רצף ימים',
    settings: 'הגדרות', notifications: 'תזכורות', startReminder: 'תחילת צום', halfwayReminder: 'אמצע הדרך', goalReminder: 'הגעה ליעד',
    units: 'יחידות משקל', kg: 'קילוגרם', lb: 'פאונד', language: 'שפה', english: 'English', hebrew: 'עברית', arabic: 'العربية',
    export: 'ייצוא גיבוי', import: 'ייבוא גיבוי', reset: 'איפוס נתונים מקומיים', restore: 'שחזור רכישות', premium: 'Daywell Plus', premiumCopy: 'דרכים נוספות להתבוננות, בקרוב.',
    onboardingTitle: 'מוצאים קצב שמתאים לך.', onboardingCopy: 'מקום פשוט למעקב אחר הצום והרישומים היומיים שלך.', skip: 'דילוג לעת עתה', continue: 'המשך',
    goalQuestion: 'במה תרצה להתמקד?', scheduleQuestion: 'מתי בדרך כלל הארוחה הראשונה שלך?', general: 'רווחה כללית', consistency: 'שגרה קבועה', mindful: 'מעקב מודע',
    experienceQuestion: 'מה הניסיון שלך בצום?', experienceNew: 'אין לי ניסיון בצום', experienceSome: 'ניסיתי מעט', experienceExperienced: 'יש לי שגרת צום קבועה',
    routineMorning: 'מוקדם בבוקר', routineMidday: 'בסביבות הצהריים', routineEvening: 'מאוחר יותר ביום',
    back: 'חזרה',
    focusLabel: 'המיקוד שלך', firstMealLabel: 'הארוחה הראשונה בדרך כלל',
    recommendationTitle: 'קצב התחלה שמתאים לך', recommendationCopy: 'בהתאם לניסיון שלך בצום, זו נקודת התחלה עדינה. אפשר לשנות את התוכנית בכל עת.', recommendationReason12: 'צום של 12 שעות משאיר חלון אכילה של 12 שעות ומהווה קצב התחלה עדין.', recommendationReason14: 'צום של 14 שעות משאיר חלון אכילה של 10 שעות לקצב יומי גמיש.', recommendationReason16: 'צום של 16 שעות משאיר חלון אכילה של 8 שעות, קצב יומי מוכר למי שכבר צברו ניסיון.', recommendationAlternatives: 'בחירת תוכנית התחלה אחרת', selectedPlan: 'התוכנית שנבחרה',
    educational: 'אבני הדרך הן נקודות זמן כלליות להתבוננות, לא הנחיה רפואית.', milestones: 'נקודות זמן', started: 'התחלה', ended: 'סיום', edit: 'עריכה', delete: 'מחיקה',
    food: 'אוכל', meals: 'ארוחות וקלוריות', addMeal: 'רישום ארוחה', mealName: 'שם הארוחה', calories: 'קלוריות', breakfast: 'ארוחת בוקר', lunch: 'צהריים', dinner: 'ערב', snack: 'נשנוש', dailyCalories: 'קלוריות היום', scanFood: 'סריקת אוכל', barcode: 'סורק ברקוד', aiScan: 'סריקת אוכל חכמה', recipes: 'מתכונים', minutes: 'דקות', insight: 'תובנה יומית', insightCopy: 'רישום ארוחות פשוט יכול לעזור להבין את קצב הצום שלך.', healthConnect: 'Health Connect', healthConnectCopy: 'סנכרון נתוני בריאות יהיה זמין בגרסת Android.', comingSoon: 'בקרוב', recipeOats: 'שיבולת שועל ללילה', recipeBowl: 'קערת דגנים ירוקה', recipeSalad: 'סלט חומוס קראנצ׳י', measurements: 'מדידות גוף', bodyProgress: 'התקדמות גוף', waist: 'היקף מותניים', bodyFat: 'שומן גוף', bodyWater: 'מי גוף', muscle: 'שריר', bone: 'מסת עצם', addMeasurement: 'שמירת מדידה', exportCsv: 'ייצוא CSV', csvCopied: 'גיבוי CSV הועתק ללוח.', profile: 'פרופיל', profileCopy: 'פרופיל הבריאות המקומי שלך',
    notePlaceholder: 'הערה להיום (לא חובה)', weightPlaceholder: 'משקל', noEntries: 'עדיין אין רישומים.', backupImported: 'הגיבוי יובא.', invalidBackup: 'קובץ הגיבוי אינו תקין.', validDuration: 'בחר משך בין שעה אחת ל־72 שעות.', validTimes: 'יש להשתמש בזמני התחלה וסיום תקינים.', balanced: 'קצב יומי מאוזן.', longer: 'חלון צום ארוך יותר.', compact: 'חלון אכילה ממוקד.', weekly: 'מעקב אחר שני ימים קלים יותר בכל שבוע.', customDescription: 'בחירת משך שמתאים ליום שלך.', morning: 'בוקר', midday: 'צהריים', evening: 'ערב', system: 'מערכת', light: 'בהיר', dark: 'כהה', on: 'פעיל', off: 'כבוי', localBackup: 'גיבוי מקומי', backupCopied: 'הגיבוי הועתק ללוח.', cancel: 'ביטול', gentle: 'קצב התחלה עדין.', flexible: 'תוכנית יומיומית גמישה.', omadDescription: 'ארוחה אחת ביום.', fullDay: 'צום של יום שלם.', jokerDay: 'יום ג׳וקר', jokerActive: 'יום ג׳וקר פעיל — הרצף שלך מוגן היום.', jokerConfirm: 'לדלג על היום בלי לשבור את הרצף? יום ג׳וקר אחד מגשר על יום אחד שהוחמץ.', jokerUse: 'השתמש בו', planTab: 'תוכנית',
    specialOccasion: 'אירוע מיוחד', startTime: 'זמן התחלה', endTime: 'זמן הסיום', logSpecial: 'רישום אירוע מיוחד',
    specialTimesHelp: 'רישום צום שהסתיים היום בפורמט HH:MM (24 שעות). הסיום חייב להיות אחרי ההתחלה ולא בעתיד. התוכנית והטיימר הפעיל לא ישתנו.',
    specialSaveError: 'לא ניתן לשמור את הצום. בדקו את החיבור ונסו שוב.', specialSaving: 'שומר…',
    account: 'התחבר או צור חשבון', email: 'דוא"ל', password: 'סיסמה', displayName: 'שם תצוגה', signIn: 'התחבר', signUp: 'יצירת חשבון', noAccount: 'אין לך חשבון?', haveAccount: 'כבר יש לך חשבון?', errorRequired: 'אנא מלא את כל השדות הנדרשים.', errorInvalidEmail: 'אנא הזן כתובת אימייל תקינה.', errorShortPassword: 'הסיסמה חייבת להיות לפחות 6 תווים.', errorEmailInUse: 'כתובת האימייל כבר רשומה.', errorWrongPassword: 'אימייל או סיסמה שגויה.', signOut: 'התנתק',
  },
  ar: {
    home: 'اليوم', timer: 'صيامك', start: 'ابدأ الصيام', end: 'إنهاء الصيام', beginEating: 'ابدأ وقت تناول الطعام', finishEating: 'إنهاء وقت تناول الطعام',
    fasting: 'صيام', eating: 'وقت تناول الطعام', completed: 'تم بلوغ الهدف', ready: 'ابدأ عندما يناسبك', remaining: 'متبقي', elapsed: 'مضى',
    plan: 'خطتك', choosePlan: 'اختر الإيقاع', custom: 'مدة مخصصة', hours: 'ساعات', water: 'الماء', addWater: 'أضف ماء', today: 'اليوم',
    goal: 'الهدف اليومي', weight: 'الوزن وملاحظة', save: 'حفظ الإدخال', history: 'السجل', noHistory: 'ستظهر جلسات الصيام المكتملة هنا.', streak: 'أيام متتالية',
    settings: 'الإعدادات', notifications: 'التذكيرات', startReminder: 'بدء الصيام', halfwayReminder: 'منتصف المدة', goalReminder: 'بلوغ الهدف',
    units: 'وحدات الوزن', kg: 'كيلوغرام', lb: 'رطل', language: 'اللغة', english: 'English', hebrew: 'עברית', arabic: 'العربية',
    export: 'تصدير نسخة احتياطية', import: 'استيراد نسخة احتياطية', reset: 'مسح البيانات المحلية', restore: 'استعادة المشتريات', premium: 'Daywell Plus', premiumCopy: 'طرق إضافية للتأمل، قريباً.',
    onboardingTitle: 'اصنع إيقاعاً يناسبك.', onboardingCopy: 'مساحة بسيطة لمتابعة الصيام والتسجيلات اليومية.', skip: 'تخط الآن', continue: 'متابعة',
    goalQuestion: 'ما الذي ترغب في التركيز عليه؟', scheduleQuestion: 'متى تتناول وجبتك الأولى عادة؟', general: 'العافية العامة', consistency: 'روتين منتظم', mindful: 'تسجيل واعٍ',
    experienceQuestion: 'ما مدى معرفتك بالصيام؟', experienceNew: 'أنا جديد على الصيام', experienceSome: 'جرّبته قليلاً', experienceExperienced: 'لدي روتين صيام منتظم',
    routineMorning: 'في الصباح الباكر', routineMidday: 'قرب منتصف النهار', routineEvening: 'في وقت لاحق من اليوم',
    back: 'رجوع',
    focusLabel: 'تركيزك', firstMealLabel: 'موعد الوجبة الأولى المعتاد',
    recommendationTitle: 'إيقاع بداية يناسبك', recommendationCopy: 'بناءً على خبرتك في الصيام، هذه بداية لطيفة. يمكنك تغيير خطتك في أي وقت.', recommendationReason12: 'صيام لمدة 12 ساعة يترك نافذة طعام لمدة 12 ساعة، وهو إيقاع بداية لطيف.', recommendationReason14: 'صيام لمدة 14 ساعة يترك نافذة طعام لمدة 10 ساعات لإيقاع يومي مرن.', recommendationReason16: 'صيام لمدة 16 ساعة يترك نافذة طعام لمدة 8 ساعات، وهو إيقاع يومي مألوف لمن لديهم خبرة.', recommendationAlternatives: 'اختر خطة بداية أخرى', selectedPlan: 'الخطة المختارة',
    educational: 'المراحل مؤشرات زمنية عامة للتأمل وليست إرشادات طبية.', milestones: 'مؤشرات زمنية', started: 'البداية', ended: 'النهاية', edit: 'تعديل', delete: 'حذف',
    food: 'الطعام', meals: 'الوجبات والسعرات', addMeal: 'تسجيل وجبة', mealName: 'اسم الوجبة', calories: 'السعرات', breakfast: 'الفطور', lunch: 'الغداء', dinner: 'العشاء', snack: 'وجبة خفيفة', dailyCalories: 'سعرات اليوم', scanFood: 'مسح الطعام', barcode: 'ماسح الباركود', aiScan: 'مسح الطعام الذكي', recipes: 'الوصفات', minutes: 'دقيقة', insight: 'نصيحة يومية', insightCopy: 'يمكن أن يساعد تسجيل الوجبات على فهم إيقاع الصيام.', healthConnect: 'Health Connect', healthConnectCopy: 'ستتوفر مزامنة البيانات الصحية في إصدار Android.', comingSoon: 'قريباً', recipeOats: 'شوفان طوال الليل', recipeBowl: 'وعاء الحبوب الأخضر', recipeSalad: 'سلطة الحمص المقرمشة', measurements: 'قياسات الجسم', bodyProgress: 'تقدم الجسم', waist: 'محيط الخصر', bodyFat: 'دهون الجسم', bodyWater: 'ماء الجسم', muscle: 'العضلات', bone: 'كتلة العظام', addMeasurement: 'حفظ القياس', exportCsv: 'تصدير CSV', csvCopied: 'تم نسخ نسخة CSV إلى الحافظة.', profile: 'الملف الشخصي', profileCopy: 'ملفك الصحي المحلي',
    notePlaceholder: 'ملاحظة اليوم (اختياري)', weightPlaceholder: 'الوزن', noEntries: 'لا توجد إدخالات بعد.', backupImported: 'تم استيراد النسخة الاحتياطية.', invalidBackup: 'ملف النسخة الاحتياطية غير صالح.', validDuration: 'اختر مدة بين ساعة واحدة و72 ساعة.', validTimes: 'استخدم أوقات بداية ونهاية صالحة.', balanced: 'إيقاع يومي متوازن.', longer: 'وقت صيام أطول.', compact: 'وقت تناول طعام مركز.', weekly: 'تتبع يومين أخف كل أسبوع.', customDescription: 'اختر مدة تناسب يومك.', morning: 'الصباح', midday: 'منتصف اليوم', evening: 'المساء', system: 'النظام', light: 'فاتح', dark: 'داكن', on: 'مفعل', off: 'متوقف', localBackup: 'نسخة احتياطية محلية', backupCopied: 'تم نسخ النسخة الاحتياطية إلى الحافظة.', cancel: 'إلغاء', gentle: 'إيقاع بداية لطيف.', flexible: 'خطة يومية مرنة.', omadDescription: 'وجبة واحدة في اليوم.', fullDay: 'صيام يوم كامل.', jokerDay: 'يوم الجوكر', jokerActive: 'يوم الجوكر مفعّل — سلسلتك محمية اليوم.', jokerConfirm: 'تخطَّ اليوم دون كسر سلسلتك؟ يوم جوكر واحد يغطي يوماً فائتاً واحداً.', jokerUse: 'استخدمه', planTab: 'خطتك',
    specialOccasion: 'مناسبة خاصة', startTime: 'وقت البداية', endTime: 'وقت النهاية', logSpecial: 'تسجيل المناسبة الخاصة',
    specialTimesHelp: 'سجّل صيامًا مكتملًا لليوم بصيغة HH:MM (24 ساعة). يجب أن تكون النهاية بعد البداية وليست في المستقبل. لن تتغير خطتك أو المؤقت النشط.',
    specialSaveError: 'تعذّر حفظ الصيام. تحقّق من الاتصال وحاول مجددًا.', specialSaving: 'جارٍ الحفظ…',
    account: 'تسجيل الدخول أو إنشاء حساب', email: 'البريد الإلكتروني', password: 'كلمة المرور', displayName: 'اسم العرض', signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب', noAccount: 'ليس لديك حساب؟', haveAccount: 'لديك حساب بالفعل؟', errorRequired: 'يرجى ملء جميع الحقول المطلوبة.', errorInvalidEmail: 'يرجى إدخال بريد إلكتروني صالح.', errorShortPassword: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.', errorEmailInUse: 'هذا البريد الإلكتروني مسجل مسبقاً.', errorWrongPassword: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', signOut: 'تسجيل الخروج',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function isRTL(language: Language): boolean {
  return language === 'he' || language === 'ar';
}

export function planDescriptionKey(id: PlanId): TranslationKey {
  switch (id) {
    case '12-12': return 'gentle';
    case '14-10': return 'flexible';
    case '16-8': return 'balanced';
    case '18-6': return 'longer';
    case '20-4': return 'compact';
    case 'omad': return 'omadDescription';
    case '24-0': return 'fullDay';
    case '5-2': return 'weekly';
    default: return 'customDescription';
  }
}

