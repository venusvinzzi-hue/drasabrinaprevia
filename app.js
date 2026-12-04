const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wa = message => 'https://wa.me/5532988384575?text=' + encodeURIComponent(message);
const form = $('#contact');
const reasons = {
  'Tratamento de canal': 'Você pode conversar sobre a indicação recebida e consultar os horários para avaliação.',
  'Dente com canal já tratado': 'Você pode agendar uma avaliação com a Dra. Sabrina e trazer os exames anteriores, se tiver.',
  'Consulta de rotina': 'Consulte um horário para conversar sobre os cuidados com seu sorriso.',
  'Atendimento infantil': 'A equipe pode orientar você sobre a primeira consulta da criança.',
  'Outro motivo': 'Conte à equipe o que trouxe você até aqui.'
};
function selectReason(reason) {
  form.elements.motivo.value = reason;
  all('[data-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === reason)));
  $('#hint').textContent = reasons[reason] || '';
  $('#choiceContact').textContent = reason ? 'Consultar horários para avaliação' : 'Ver horários pelo WhatsApp';
  all('[data-wa]').forEach(link => {
    const motive = link.dataset.service || reason;
    link.href = wa(motive ? 'oi vim pelo site e gostaria de consultar os horários disponíveis.\nMotivo da consulta: ' + motive + '.' : 'oi vim pelo site e gostaria de agendar uma avaliação com a Dra. Sabrina.');
  });
}
all('[data-choice]').forEach(button => button.addEventListener('click', () => selectReason(button.dataset.choice)));
form.elements.motivo.addEventListener('change', e => selectReason(e.target.value));
selectReason(form.elements.motivo.value);
form.addEventListener('submit', e => {
  e.preventDefault();
  const {nome,motivo,periodo,mensagem} = form.elements;
  const lines = ['oi vim pelo site e gostaria de consultar os horários disponíveis.', 'Meu nome é ' + nome.value.trim() + '.', 'Motivo da consulta: ' + motivo.value + '.', periodo.value && 'Tenho preferência pelo período da ' + periodo.value.toLowerCase() + '.', mensagem.value.trim()];
  window.open(wa(lines.filter(Boolean).join('\n')), '_blank', 'noopener');
});
const menu = $('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') === 'false');
$('#nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => { if(e.key === 'Escape' && $('#nav').classList.contains('open')) {toggleMenu(false);menu.focus();} });
const mobile = matchMedia('(max-width:720px)');
const expand = $('#expand');
function showReview(open) {
  $('#reviewmore').hidden = mobile.matches && !open;
  expand.hidden = !mobile.matches;
  expand.setAttribute('aria-expanded', String(open));
  expand.textContent = open ? 'Recolher avaliação' : 'Ler avaliação completa';
}
expand.onclick = () => showReview(expand.getAttribute('aria-expanded') !== 'true');
mobile.addEventListener('change', () => showReview(false));
showReview(false);
try {
  if (!sessionStorage.getItem('sabrina-abertura') && !reduced.matches) {
    sessionStorage.setItem('sabrina-abertura','1');
    const intro = $('#intro');
    intro.hidden = false;
    const box = $('.brand .seal').getBoundingClientRect();
    const dx = box.x + box.width/2 - innerWidth/2;
    const dy = box.y + box.height/2 - innerHeight/2;
    all('#intro i').forEach((i,n) => i.animate([{transform:'translateX('+(n?8:-8)+'px)'},{transform:'none'}],350));
    intro.firstElementChild.animate([{transform:'scale(2)'},{transform:'scale(2)',offset:.4},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:920,easing:'ease-in-out',fill:'forwards'});
    intro.animate([{backgroundColor:'#faf7f2',offset:0},{backgroundColor:'#faf7f2',offset:.4},{backgroundColor:'transparent'}],{duration:920,fill:'forwards'}).finished.finally(() => intro.hidden = true);
  }
} catch { $('#intro').hidden = true; }
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => target.classList.toggle('visible',isIntersecting)),{threshold:.4});
  all('.step').forEach(step => {step.classList.add('ready');observer.observe(step);});
}
// Cadastre somente pares autorizados, com o mesmo enquadramento.
// Campos por caso: antes, depois (caminhos das imagens), procedimento e legenda.
const casosAutorizados = [
  {
    "antes": "img/caso-1-antes.webp",
    "depois": "img/caso-1-depois.webp",
    "procedimento": "Comparativo 1",
    "legenda": "Arraste o divisor para comparar as fotos."
  },
  {
    "antes": "img/caso-2-antes.webp",
    "depois": "img/caso-2-depois.webp",
    "procedimento": "Comparativo 2",
    "legenda": "Arraste o divisor para comparar as fotos."
  }
];
for (const caso of casosAutorizados) {
  if (!caso.antes || !caso.depois || !caso.procedimento) continue;
  const card = document.createElement('article');
  card.innerHTML = '<div class="compare"><img><img class="after"><i class="divider"></i><small>Antes</small><small>Depois</small><input type="range" min="0" max="100" value="50"></div><p></p>';
  const images = [...card.querySelectorAll('img')];
  Promise.all(images.map((img,i) => new Promise((resolve,reject) => {
    img.onload = resolve; img.onerror = reject;
    img.alt = caso.procedimento + (i ? ', depois' : ', antes');
    img.src = i ? caso.depois : caso.antes;
  }))).then(() => {
    card.querySelector('p').textContent = caso.legenda || '';
    $('#comparacoes').append(card);
    $('#casos').hidden = false;
    $('[href="#casos"]').hidden = false;
    const slider = card.querySelector('input');
    const panel = slider.parentElement;
    slider.setAttribute('aria-label','Comparar antes e depois: '+caso.procedimento);
    let frame;
    slider.oninput = () => {cancelAnimationFrame(frame); panel.style.setProperty('--pos',slider.value+'%');};
    if (!reduced.matches && 'IntersectionObserver' in window) {
      const watcher = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        watcher.disconnect();
        const start = performance.now();
        function demo(t) {
          const phase = Math.min(1,(t-start)/720);
          panel.style.setProperty('--pos',(50+8*Math.sin(phase*Math.PI))+'%');
          if (phase<1) frame=requestAnimationFrame(demo);
        }
        frame=requestAnimationFrame(demo);
      });
      watcher.observe(panel);
    }
  }).catch(() => {});
}

if ('IntersectionObserver' in window && !reduced.matches) {
  const revealReview = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate([{opacity: .6, translate: '0 16px'}, {opacity: 1, translate: '0 0'}],
        {duration: 480, easing: 'ease-out'});
      revealReview.unobserve(entry.target);
    }
  }, {threshold: .15});
  all('.quotes blockquote').forEach(card => revealReview.observe(card));
}
