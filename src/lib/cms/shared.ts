/* Used by the server and the browser alike. */
export type Changed = { words: Record<string, string>; pics: Record<string, string> };
/** the wordings used only in the browser, so that the editor can list them */
export const BROWSER_TEXTS: [string, string][] = [
  ['Your email app will open with your application ready. Please attach your CV and cover letter before sending.', 'سيفتح تطبيق البريد لديك وطلبك جاهز. يرجى إرفاق السيرة الذاتية ورسالة التقديم قبل الإرسال.'],
  ['Your email app will open with your message ready to send.', 'سيفتح تطبيق البريد لديك والرسالة جاهزة للإرسال.'],
  ['Show less', 'عرض أقل'], ['Read more', 'اقرأ المزيد'], ['Menu', 'القائمة'], ['Close', 'إغلاق'],
];
