(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();

  const revealItems = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(item => item.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  }

  // Decorative falling petals are disabled when reduced motion is requested.
  if (!reduceMotion) {
    const symbols = ['✿', '♡', '✧'];
    let count = 0;
    const makePetal = () => {
      if (document.hidden || count > 16) return;
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      petal.style.left = `${Math.random() * 100}vw`;
      petal.style.fontSize = `${10 + Math.random() * 12}px`;
      petal.style.setProperty('--drift', `${-60 + Math.random() * 120}px`);
      const duration = 9 + Math.random() * 8;
      petal.style.animationDuration = `${duration}s`;
      document.body.appendChild(petal);
      window.setTimeout(() => petal.remove(), duration * 1000);
      count++;
      window.setTimeout(() => { count = Math.max(0, count - 1); }, duration * 1000);
    };
    for (let i = 0; i < 7; i++) window.setTimeout(makePetal, i * 850);
    window.setInterval(makePetal, 2200);
  }
})();
