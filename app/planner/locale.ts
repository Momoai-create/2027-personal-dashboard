// The same app runs on Pages and from a downloaded file. Language is a view
// preference in the URL. Switching it never rewrites the journal or its keys.
const root = typeof document === 'undefined' ? null : document.documentElement;
const requested = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('lang');
export const en = requested === 'en' || (requested !== 'zh' && root?.lang === 'en');
export const t = <C extends string, E extends string>(zh: C, english: E): C | E => (en ? english : zh);
export const dashboardTitle = '2027 Personal Dashboard';
if (root) {
  root.lang = t('zh-CN', 'en');
  document.title = dashboardTitle;
}

export function switchLanguage() {
  const url = new URL(location.href);
  url.searchParams.set('lang', en ? 'zh' : 'en');
  location.assign(url.href);
}
