/* Bağımsız case study sayfalarında (panel dışında) bölümleri alttan bulanıktan netleşerek göster */
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08, rootMargin: '0px 0px -5% 0px' });
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.rv').forEach(e => io.observe(e)));
})();
