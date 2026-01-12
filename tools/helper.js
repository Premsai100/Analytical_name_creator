(() => {
  const isVisible = (el) => {
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    return (rect.width > 0 || rect.height > 0) && 
           style.display !== 'none' && 
           style.visibility !== 'hidden' &&
           style.opacity !== '0';
  };

  const isInteractive = (el) => {
    const tagName = el.tagName.toLowerCase();
    const role = el.getAttribute('role');
    const interactiveTags = ['a', 'button', 'input', 'textarea', 'select'];
    const interactiveRoles = ['button', 'link', 'menuitem', 'tab', 'checkbox', 'radio', 'switch'];
    
    if (interactiveTags.includes(tagName) || interactiveRoles.includes(role)) return true;
    if (el.onclick || el.getAttribute('onclick') || el.getAttribute('ng-click') || el.hasAttribute('@click')) return true;
    
    const style = window.getComputedStyle(el);
    return style.cursor === 'pointer';
  };

  const getText = (el) => {
    return (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || el.placeholder || el.value || '').trim();
  };

  const getAnalyticalName = (el) => {
    const segments = [];

    // 1. Zone Discovery
    const zoneEl = el.closest('header, nav, footer, main, aside, section, [role="main"], .hero, .banner, .footer, .header');
    let zone = 'Body';
    if (zoneEl) {
      zone = zoneEl.tagName.toLowerCase();
      const cls = (zoneEl.className || '').toString().toLowerCase();
      if (cls.includes('hero')) zone = 'Hero';
      else if (cls.includes('footer')) zone = 'Footer';
      else if (cls.includes('nav') || zone === 'nav') zone = 'Navigation';
      else if (zone === 'header') zone = 'Header';
    }
    segments.push(zone.toUpperCase());

   
    const compEl = el.closest('article, .card, .teaser, .carousel-item, form, .modal, [class*="cmp-"], [class*="container"]');
    if (compEl) {
      const heading = compEl.querySelector('h1, h2, h3, h4, h5');
      let compName = heading ? heading.innerText.trim().substring(0, 25) : '';
      
      if (!compName) {
        const className = (compEl.className || '').toString().split(' ')[0];
  
        const safeChars = new RegExp('[^a-zA-Z0-9 ]', 'g');
        compName = className.replace(safeChars, '');
      }
      
      if (compName) segments.push(compName.substring(0, 30));
    }


    const rawText = getText(el);
    const lineBreaks = new RegExp('\\n', 'g');
    const specialChars = new RegExp('[^a-zA-Z0-9 ]', 'g');
    
    let actionText = rawText ? rawText.substring(0, 40).replace(lineBreaks, ' ') : 'Interaction';
    actionText = actionText.replace(specialChars, '').trim();
    const type = el.tagName.toLowerCase();
    
    segments.push(`${actionText || 'Click'} (${type})`);

    return segments.join(' > ');
  };


  const candidates = Array.from(document.querySelectorAll('a, button, input, select, textarea, [role], [onclick], div[class*="button"], span[class*="button"]'));
  const seen = new Set();

  const elements = candidates
    .filter(isVisible)
    .filter(isInteractive)
    .filter(el => {
      if (seen.has(el)) return false;
      seen.add(el);
      return true;
    })
    .map(el => {
      const rect = el.getBoundingClientRect();
      const text = getText(el);
      
      let priority = 3;
      const cls = (el.className || '').toString().toLowerCase();
      if (el.tagName === 'BUTTON' || cls.includes('cta') || cls.includes('primary')) priority = 1;
      else if (el.tagName === 'A' && !el.closest('footer')) priority = 2;

      return {
        analyticalName: getAnalyticalName(el),
        priorityScore: priority,
        text: text.substring(0, 200),
        type: el.tagName.toLowerCase(),
        href: el.getAttribute('href') || el.getAttribute('action') || '',
        position: {
          x: Math.round(rect.x),
          y: Math.round(rect.y),
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        },
        inViewport: rect.top < window.innerHeight && rect.bottom > 0
      };
    })
    .filter(el => el.text || el.href || el.type === 'input');

  return {
    metadata: {
      url: window.location.href,
      title: document.title,
      capturedAt: new Date().toISOString(),
      elementCount: elements.length
    },
    actions: elements.sort((a, b) => a.priorityScore - b.priorityScore)
  };
})();