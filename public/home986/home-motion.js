(() => {
  if (CSS.supports('animation-timeline: view()') ||
      !('IntersectionObserver' in window) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('home-motion-entered');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  document.querySelectorAll('#main :is(.home-section-title, .booking-steps li, .hd-method-card, .hd-role-link, .hd-quote-track)')
    .forEach(element => observer.observe(element));
})();
