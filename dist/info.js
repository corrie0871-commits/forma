// Both translations are part of the document. No consent, storage or network calls are needed.
(() => {
  const english = new URLSearchParams(location.search).get('lang') === 'en';
  const file = location.pathname.split('/').pop();
  if (file === 'plan.html') {
    location.replace('guide.html' + (english ? '?lang=en' : ''));
    return;
  }
  if (!english) return;
  document.documentElement.lang = 'en';
  const canonical = document.querySelector('link[hreflang="en"]').href;
  document.querySelector('link[rel="canonical"]').href = canonical;
  document.querySelector('meta[property="og:url"]').content = canonical;
  document.querySelector('meta[property="og:locale"]').content = 'en_US';
  document.querySelector('meta[property="og:locale:alternate"]').content = 'zh_CN';
  document.title = document.querySelector('title').dataset.en;
  for (const field of document.querySelectorAll('meta[data-en]')) field.content = field.dataset.en;
  const data = document.querySelector('script[type="application/ld+json"]');
  const schema = JSON.parse(data.textContent);
  schema.name = document.title;
  schema.description = document.querySelector('meta[name="description"]').content;
  schema.url = canonical;
  schema.inLanguage = 'en';
  data.textContent = JSON.stringify(schema);
  document.addEventListener('DOMContentLoaded', () => {
    for (const el of document.querySelectorAll('[aria-label][data-en]')) {
      el.setAttribute('aria-label',el.dataset.en);
    }
  });
})();
