/* Studio Orofacial · v4 · petróleo, mármore e pérola.
   Carregamento com progresso real → vinheta (o implante se abre; o disco vira o planeta do horizonte) →
   abertura centralizada: o texto sai por cima e o implante nasce de trás do horizonte e se monta com a rolagem →
   galeria curva dos tratamentos → detalhe que se expande da carta → agendamento em etapas.
   Sem GSAP/Lenis (rede fora) tudo aparece e funciona; com movimento reduzido, nada se move. */
(function () {
  'use strict';
  const D = window.ORO, doc = document, raiz = doc.documentElement;
  const $ = (s, c = doc) => c.querySelector(s), $$ = (s, c = doc) => [...c.querySelectorAll(s)];
  const G = window.gsap, ST = window.ScrollTrigger, temGSAP = !!(G && ST);
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqEstreito = matchMedia('(max-width: 760px)'), estreito = mqEstreito.matches;
  const semVinheta = /[?&]sem-vinheta\b/.test(location.search);
  const wa = (msg) => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`;
  const dois = (n) => String(n).padStart(2, '0');
  let lenis = null;
  if (temGSAP) G.registerPlugin(ST);
  const comMovimento = temGSAP && !reduz;
  // sem movimento: a abertura não fica presa e o cursor volta a ser o do sistema
  if (!comMovimento) raiz.classList.remove('mov', 'mouse');

  /* =============================================================== conteúdo a partir do data.js */
  $('#faixa-trilho').innerHTML = D.itens.map((it) => `<span>${it.nome}</span>`).join('').repeat(4);
  // palavras em spans: manifesto (revela na rolagem) e títulos (revelam por palavra)
  function porPalavra(el, cls, mascara) {
    [...el.childNodes].forEach((n) => {
      const frag = doc.createDocumentFragment();
      const embrulha = (txt, em) => {
        const s = doc.createElement(em ? 'em' : 'span'); s.textContent = txt;
        if (mascara) { const m = doc.createElement('span'); m.className = cls; const dentro = doc.createElement('span'); dentro.appendChild(s); m.appendChild(dentro); return m; }
        s.className = cls; return s;
      };
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach((p) => { if (p) frag.appendChild(/^\s+$/.test(p) ? doc.createTextNode(p) : embrulha(p, false)); });
      else if (n.nodeType === 1) n.textContent.split(/(\s+)/).forEach((p) => { if (p) frag.appendChild(/^\s+$/.test(p) ? doc.createTextNode(p) : embrulha(p, n.tagName === 'EM')); });
      n.replaceWith(frag);
    });
  }
  porPalavra($('#mani-txt'), 'w', false);
  $$('.tit').forEach((t) => porPalavra(t, 'pw', true));

  const caps = $('#caps');
  caps.insertAdjacentHTML('beforeend', D.capitulos.map((c) => `<button class="cap" type="button" data-cap="${c.id}" aria-pressed="false">${c.nome}</button>`).join(''));
  const ordem = {}; D.itens.forEach((it, i) => { ordem[it.id] = i; });
  const nomeCap = (id) => D.capitulos.find((c) => c.id === id).nome;
  const foto = (it, sizes, carga) => `<img src="assets/tratamentos/${it.id}-800.webp" srcset="assets/tratamentos/${it.id}-800.webp 800w, assets/tratamentos/${it.id}-1200.webp 1200w" sizes="${sizes}" alt="" width="800" height="1000" loading="${carga}" decoding="async" style="object-position:${it.foco}">`;
  $('#anel').innerHTML = D.itens.map((it, i) => `
    <a class="card${i === 0 ? ' frente' : ''}" href="#${it.id}" data-id="${it.id}" data-cap="${it.cap}" style="--i:${i}">
      <span class="card-foto" aria-hidden="true">${foto(it, '(max-width: 760px) 260px, 480px', 'lazy')}</span>
      <span class="card-cab"><span class="card-n" aria-hidden="true">${dois(i + 1)}</span><span class="card-nome">${it.nome}</span></span>
      <span class="card-pe"><span class="card-cap">${nomeCap(it.cap)}</span><span class="card-mais" aria-hidden="true"></span></span>
    </a>`).join('');

  const cores = ['t-a', 't-c', 't-b']; let k = 0;
  $('#bolhas').innerHTML = D.temas.map((t, i) => {
    const cls = t.foto ? 't-foto' : cores[k++ % cores.length];
    const img = t.foto ? `<img src="assets/fotos/${t.foto}" alt="${t.alt}" width="700" height="800" loading="lazy" decoding="async">` : '';
    return `<article class="bolha" style="--d:${60 + t.n * 26}px"><div class="bolha-in ${cls}" style="--t:${5 + (i % 3) * 1.3}s;--atraso:-${i * 0.9}s">${img}<p class="tema-n">${t.n}</p><p class="tema-leg">avaliações citam</p><p class="tema-nome">${t.nome}</p></div></article>`;
  }).join('');

  /* =============================================================== tema claro e escuro: a troca abre em círculo */
  const FUNDO = { escuro: '#071D22', claro: '#F6F5F2' };
  const btnModo = $('#modo'), corTema = $('meta[name="theme-color"]');
  const marcaModo = () => {
    const esc = raiz.dataset.modo === 'escuro';
    btnModo.setAttribute('aria-label', esc ? 'Usar a versão clara' : 'Usar a versão escura');
    corTema.content = esc ? FUNDO.escuro : FUNDO.claro;
  };
  const aplicarModo = (novo) => {
    raiz.dataset.modo = novo;
    try { localStorage.setItem('sof-modo', novo); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
    marcaModo();
  };
  // um véu na cor do fundo novo cresce do botão, o tema muda por baixo e o véu se desfaz (só transform/opacity)
  let trocando = false;
  btnModo.addEventListener('click', () => {
    const novo = raiz.dataset.modo === 'escuro' ? 'claro' : 'escuro';
    if (!temGSAP || reduz) { aplicarModo(novo); return; }
    if (trocando) return; trocando = true;
    const r = btnModo.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const veu = doc.createElement('i'); veu.className = 'tema-veu'; veu.setAttribute('aria-hidden', 'true');
    veu.style.background = FUNDO[novo];
    doc.body.appendChild(veu);
    const d = veu.offsetWidth, alvo = (2 * Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20) / d;
    G.set(veu, { x: x - d / 2, y: y - d / 2, scale: 0, transformOrigin: '50% 50%' });
    G.timeline({ onComplete: () => { veu.remove(); trocando = false; } })
      .to(veu, { scale: alvo, duration: 0.55, ease: 'power3.in' })
      .add(() => aplicarModo(novo))
      .to(veu, { opacity: 0, duration: 0.45, ease: 'power2.out' }, '+=0.04');
  });
  marcaModo();

  /* =============================================================== rolagem suave */
  if (window.Lenis && !reduz) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    if (temGSAP) { lenis.on('scroll', ST.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
    else { const quadro = (t) => { lenis.raf(t); requestAnimationFrame(quadro); }; requestAnimationFrame(quadro); }
    window.lenis = lenis;
  }
  // trava a rolagem sem mexer no overflow da página (mexer força recalcular a página inteira); sem Lenis, cai no overflow
  const travar = (sim) => { if (lenis) (sim ? lenis.stop() : lenis.start()); else raiz.style.overflow = sim ? 'hidden' : ''; };

  /* =============================================================== barra do topo: seção atual e menu do celular */
  const menu = $('#menu'), pilulaMenu = $('#menu-pilula'), linksMenu = $$('#menu a[data-sec]'), linksPainel = $$('#painel a[data-sec]');
  let secAtual = 'inicio';
  function marcarSecao(id) {
    secAtual = id;
    let alvo = null;
    linksMenu.forEach((a) => { const on = a.dataset.sec === id; a.classList.toggle('on', on); if (on) { alvo = a; a.setAttribute('aria-current', 'location'); } else a.removeAttribute('aria-current'); });
    linksPainel.forEach((a) => a.classList.toggle('on', a.dataset.sec === id));
    menu.classList.toggle('ativo', !!alvo);
    if (alvo) pilulaMenu.style.transform = `translateX(${alvo.offsetLeft}px)`;
  }
  const mapaSecao = { inicio: 'inicio', manifesto: 'inicio', clinica: 'clinica', tratamentos: 'tratamentos', avaliacoes: 'avaliacoes', agendar: 'agendar', onde: 'onde' };
  const ioSecao = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) marcarSecao(mapaSecao[en.target.id] || en.target.id); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-secao]').forEach((s) => ioSecao.observe(s));
  addEventListener('resize', () => marcarSecao(secAtual));

  const btnMenu = $('#abre-menu'), painel = $('#painel');
  function abrirMenu(abrir) {
    btnMenu.setAttribute('aria-expanded', String(abrir));
    btnMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    if (abrir) { painel.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => painel.classList.add('aberto'))); }
    else { painel.classList.remove('aberto'); painel.hidden = true; }
    travar(abrir);
  }
  btnMenu.addEventListener('click', () => abrirMenu(painel.hidden));

  doc.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-ir]'); if (!a) return;
    const h = a.getAttribute('href'), alvo = h && h[0] === '#' ? $(h) : null; if (!alvo) return;
    e.preventDefault();
    if (!painel.hidden) abrirMenu(false);
    const y = h === '#inicio' ? 0 : alvo.getBoundingClientRect().top + scrollY - 84;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: reduz ? 'auto' : 'smooth' });
    alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true });
  });

  /* =============================================================== implante 3D: quadros pré-renderizados */
  const N = 96, capa = $('#inicio'), palco = $('#palco'), canvas = $('#imp-canvas'), poster = $('#imp-poster');
  const capaTxt = $('#capa-txt'), passosEl = $('#passos'), passos = $$('li', passosEl);
  // o texto da montagem: as frases acendem em sequência e ficam acesas até a abertura sair (só a tela larga as esconde antes)
  const impTxt = $('#imp-txt'), frases = $$('.fr', impTxt);
  const marcarFrases = (p) => {
    impTxt.classList.toggle('vivo', p > 0.2);
    const n = Math.min(frases.length, p > 0.5 ? 2 : p > 0.2 ? 1 : 0);
    frases.forEach((s, j) => { s.classList.toggle('on', j < n); s.classList.toggle('agora', j === n - 1); });
  };
  // na tela estreita o texto é uma faixa que sobe por cima da abertura no fim do trilho: a montagem termina antes dela
  const faixaImp = () => (getComputedStyle(impTxt).position === 'sticky' ? 0 : impTxt.offsetHeight);
  // ao lado do implante só quando a tela é larga e o bloco inteiro cabe acima do horizonte (senão vira a faixa)
  const blocoImp = $('.imp-bloco', impTxt), planeta = $('#planeta');
  function decidirLado() {
    const antes = raiz.classList.contains('imp-lado'), margemAntes = impTxt.style.marginTop;
    impTxt.style.marginTop = '';
    raiz.classList.add('imp-lado');
    const cabe = innerWidth > 1000 && blocoImp.offsetTop + blocoImp.offsetHeight + 24 <= planeta.offsetTop;
    raiz.classList.toggle('imp-lado', cabe);
    if (!cabe) {
      blocoImp.style.transform = ''; blocoImp.style.opacity = '';
      // trecho preso (montagem + faixa subindo) em até 1,45 tela: a montagem fica com o que sobra (no mínimo 0,6 tela)
      const ih = innerHeight, sobra = Math.max(0, capa.offsetHeight - ih);
      impTxt.style.marginTop = `${Math.round(Math.max(0.6 * ih, 1.45 * ih - sobra - impTxt.offsetHeight))}px`;
    }
    return antes !== cabe || margemAntes !== impTxt.style.marginTop;
  }
  // saída da cena: o bloco fica parado abaixo da barra do topo e se apaga até o horizonte chegar embaixo dele
  // (nunca passa por trás da barra de vidro)
  const saidaImp = () => Math.max(40, planeta.offsetTop - (blocoImp.offsetTop + blocoImp.offsetHeight) - 8);
  function sairBloco(s) {
    if (!raiz.classList.contains('imp-lado')) return;
    blocoImp.style.transform = s.progress > 0 ? `translateY(${(s.progress * saidaImp()).toFixed(1)}px)` : '';
    blocoImp.style.opacity = s.progress > 0 ? String(Math.max(0, 1 - s.progress).toFixed(3)) : '';
  }
  const pastaQ = estreito ? 720 : 1280;
  const srcQ = (i) => `assets/implante/${pastaQ}/q${String(i + 1).padStart(3, '0')}.webp`;
  const imgs = new Array(N).fill(null), pronto = new Array(N).fill(false);
  const maisPerto = (q) => { for (let d = 0; d < N; d++) { if (q - d >= 0 && pronto[q - d]) return q - d; if (q + d < N && pronto[q + d]) return q + d; } return -1; };
  function ajustar(cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  }
  function pintar(cv, q) {
    const i = maisPerto(q); if (i < 0) return -1;
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(imgs[i], 0, 0, cv.width, cv.height);
    return i;
  }
  let qAlvo = 0, qDesenhado = -1;
  function desenhar() {
    const i = maisPerto(qAlvo); if (i < 0 || i === qDesenhado) return;
    qDesenhado = pintar(canvas, qAlvo); palco.classList.add('pronto');
  }
  // fila: primeiro e último quadro, depois 1 em cada 3 (a vinheta e a rolagem grossa), depois o resto
  const prioridade = [0, N - 1]; for (let i = 3; i < N - 1; i += 3) prioridade.push(i);
  const resto = []; for (let i = 0; i < N; i++) if (!prioridade.includes(i)) resto.push(i);
  let aoCarregar = () => {};
  function carregar(lista, simultaneos = 6) {
    return new Promise((fim) => {
      let p = 0, ativos = 0, feitos = 0;
      const proximo = () => {
        if (feitos === lista.length) { fim(); return; }
        while (ativos < simultaneos && p < lista.length) {
          const i = lista[p++]; ativos++;
          const im = new Image(); im.decoding = 'async'; im.src = srcQ(i); imgs[i] = im;
          im.decode().then(() => { pronto[i] = true; qDesenhado = -2; desenhar(); }).catch(() => {}).finally(() => { ativos--; feitos++; aoCarregar(); proximo(); });
        }
      };
      proximo();
    });
  }
  // a montagem começa quando o texto já saiu e termina antes do fim do trilho (respiro para ler o implante pronto)
  const fase = (p) => Math.min(1, Math.max(0, (p - 0.15) / 0.8));
  const marcarPasso = (f) => { const i = f < 0.34 ? 0 : f < 0.67 ? 1 : 2; passos.forEach((li, j) => li.classList.toggle('on', j === i)); };
  if (!comMovimento) {
    const fimQ = String(N).padStart(3, '0');   // sem rolagem presa: o implante aparece montado, de pé no horizonte
    poster.srcset = `assets/implante/720/q${fimQ}.webp 720w, assets/implante/1280/q${fimQ}.webp 1280w`; poster.src = `assets/implante/1280/q${fimQ}.webp`;
  } else {
    marcarPasso(0); ajustar(canvas); decidirLado();
    // no celular a barra de endereço muda só a altura ao rolar: aí não se refaz a conta (a página não pula)
    let tLado = 0, larguraLado = innerWidth;
    const toque = matchMedia('(pointer: coarse)').matches;
    addEventListener('resize', () => {
      ajustar(canvas); qDesenhado = -2; desenhar();
      if (toque && innerWidth === larguraLado) return;
      larguraLado = innerWidth;
      clearTimeout(tLado); tLado = setTimeout(() => { if (decidirLado()) ST.refresh(); }, 200);
    });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { if (decidirLado()) ST.refresh(); });
    // sem pin: a abertura é sticky dentro do trilho (CSS); a linha do tempo só lê o progresso.
    // O texto sobe e sai por cima (sem sumir no lugar); o implante sobe de trás do planeta e se monta.
    // começo: a coroa fica logo abaixo da linha do horizonte (escondida atrás do planeta); fim: o implante inteiro acima dele
    const yIni = () => (mqEstreito.matches ? 80 : 56), yFim = () => (mqEstreito.matches ? -50 : -36);
    G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#capa-trilho', start: 'top top', end: () => `bottom bottom+=${faixaImp()}`, scrub: true, invalidateOnRefresh: true,
        onUpdate: (s) => {
          const p = s.progress, f = fase(p);
          qAlvo = Math.round(f * (N - 1)); desenhar(); marcarPasso(f); marcarFrases(p);
          capa.classList.toggle('andou', p > 0.03); passosEl.classList.toggle('vivos', p > 0.2);
        },
      },
    })
      .fromTo(capaTxt, { y: 0 }, { y: () => -(capaTxt.offsetTop + capaTxt.offsetHeight + 40), ease: 'power1.in', duration: 0.32 }, 0)
      .fromTo(palco, { yPercent: yIni }, { yPercent: yFim, ease: 'power2.out', duration: 0.45 }, 0)
      .to({}, { duration: 0.55 }, 0.45);
    ST.create({ trigger: '#capa-trilho', start: 'bottom bottom', end: () => `bottom bottom-=${saidaImp()}`, invalidateOnRefresh: true, onUpdate: sairBloco, onLeave: sairBloco, onLeaveBack: sairBloco });
  }
  // o texto da abertura aparece quando as fontes chegam (até lá fica debaixo do carregamento)
  (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(() => raiz.classList.remove('carregando'));
  const cargaPrioridade = comMovimento ? carregar(prioridade) : Promise.resolve();
  cargaPrioridade.then(() => { if (comMovimento) carregar(resto, 4); });

  /* =============================================================== galeria curva (côncava) dos tratamentos, sem fim */
  const palcoAnel = $('#anel-palco'), anel = $('#anel'), cartas = $$('.card', anel), NC = cartas.length;
  const pilulaCaps = $('#caps-pilula'), botoesCap = $$('.cap', caps), contaAnel = $('#anel-conta'), bAnt = $('#anel-ant'), bProx = $('#anel-prox');
  const estado = { p: 0 };   // posição contínua, em cartas; a carta i está na frente quando p = i (módulo NC)
  let PASSO = 18, RAIO = 950, VIS = 2.55, frente = -1;   // VIS: quantas cartas de cada lado ainda caem dentro do painel
  const lerGeo = () => { const cs = getComputedStyle(palcoAnel); PASSO = parseFloat(cs.getPropertyValue('--passo')) || 18; RAIO = parseFloat(cs.getPropertyValue('--r')) || 950; VIS = parseFloat(cs.getPropertyValue('--vis')) || 2.55; };
  const mod = (a, n) => ((a % n) + n) % n;
  function marcarCap(id) {
    botoesCap.forEach((b) => {
      const on = b.dataset.cap === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
      if (on) pilulaCaps.style.transform = `translateX(${b.offsetLeft - 5}px)`;
    });
  }
  // as cartas ficam na parede de um cilindro em volta de quem olha: a da frente no plano, as vizinhas mais perto e viradas
  // para o centro. Cada carta se coloca pela distância até a frente (dando a volta), então sempre há cartas dos dois lados;
  // a que troca de lado passa escondida no fundo.
  function pintarAnel() {
    cartas.forEach((c, i) => {
      const off = mod(i - estado.p + NC / 2, NC) - NC / 2;
      c.style.transform = `rotateY(${(-off * PASSO).toFixed(3)}deg) translateZ(${-RAIO}px)`;
      c.classList.toggle('longe', Math.abs(off) > VIS);
    });
    const f = mod(Math.round(estado.p), NC);
    if (f !== frente) {
      frente = f;
      cartas.forEach((c, i) => c.classList.toggle('frente', i === f));
      marcarCap(cartas[f].dataset.cap); contaAnel.textContent = dois(f + 1);
    }
  }
  function irPos(alvo, dur = 0.8) {
    if (comMovimento && dur > 0.02) G.to(estado, { p: alvo, duration: dur, ease: 'power3.out', onUpdate: pintarAnel, overwrite: true });
    else { if (temGSAP) G.killTweensOf(estado); estado.p = alvo; pintarAnel(); }
  }
  const girarPara = (i, dur) => irPos(i + NC * Math.round((estado.p - i) / NC), dur);   // pelo caminho mais curto
  lerGeo(); pintarAnel();
  addEventListener('resize', () => { lerGeo(); pintarAnel(); marcarCap(cartas[frente].dataset.cap); });
  let arr = null, arrastou = false;
  const cartasPorPx = () => 1 / (cartas[0].offsetWidth * 0.9);
  palcoAnel.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    arr = { x: e.clientX, p: estado.p, v: 0, ux: e.clientX, ut: performance.now() }; arrastou = false;
    if (temGSAP) G.killTweensOf(estado);
  });
  addEventListener('pointermove', (e) => {
    if (!arr) return;
    const dx = e.clientX - arr.x;
    if (!arrastou && Math.abs(dx) > 6) { arrastou = true; palcoAnel.classList.add('arrastando'); }
    if (!arrastou) return;
    const agora = performance.now(); arr.v = (e.clientX - arr.ux) / Math.max(1, agora - arr.ut); arr.ux = e.clientX; arr.ut = agora;
    estado.p = arr.p - dx * cartasPorPx(); pintarAnel();
  });
  const soltar = () => {
    if (!arr) return;
    palcoAnel.classList.remove('arrastando');
    if (arrastou) irPos(Math.round(estado.p - arr.v * 160 * cartasPorPx()), 0.7);
    else if (temGSAP && Math.abs(estado.p - Math.round(estado.p)) > 0.001) irPos(Math.round(estado.p), 0.4);
    arr = null;
  };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
  const offDe = (i) => mod(i - estado.p + NC / 2, NC) - NC / 2;
  // com a galeria andando, o Chrome pode entregar o clique ao palco (testa contra a posição anterior da carta):
  // aí vale a carta visível sob o ponto, a mais perto do centro
  const cartaNoPonto = (x, y) => cartas
    .filter((k) => !k.classList.contains('longe'))
    .filter((k) => { const r = k.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; })
    .sort((a, b) => Math.abs(offDe(cartas.indexOf(a))) - Math.abs(offDe(cartas.indexOf(b))))[0] || null;
  palcoAnel.addEventListener('click', (e) => {
    if (arrastou) { arrastou = false; e.preventDefault(); return; }
    const c = e.target.closest('.card') || cartaNoPonto(e.clientX, e.clientY); if (!c) return;
    e.preventDefault();
    // vale a carta que está visualmente no centro, mesmo com a galeria ainda andando (entrada ou fim de um arraste)
    const i = cartas.indexOf(c), off = offDe(i);
    if (Math.abs(off) >= 0.75) { girarPara(i); return; }   // 3/4 de passo: com a galeria andando, a carta clicada ainda é "a do centro"
    if (Math.abs(off) > 0.001) girarPara(i, 0);
    abrir(i, true);
  });
  cartas.forEach((c, i) => c.addEventListener('focus', () => { if (i !== frente) girarPara(i, 0.6); }));
  bAnt.addEventListener('click', () => irPos(Math.round(estado.p) - 1));
  bProx.addEventListener('click', () => irPos(Math.round(estado.p) + 1));
  caps.addEventListener('click', (e) => { const b = e.target.closest('.cap'); if (b) girarPara(cartas.findIndex((c) => c.dataset.cap === b.dataset.cap)); });

  /* =============================================================== bolhas: arrastar com o mouse */
  const bolhas = $('#bolhas');
  let arrB = null;
  bolhas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') arrB = { x: e.clientX, s: bolhas.scrollLeft, mexeu: false }; });
  addEventListener('pointermove', (e) => {
    if (!arrB) return;
    const dx = e.clientX - arrB.x;
    if (!arrB.mexeu && Math.abs(dx) > 5) { arrB.mexeu = true; bolhas.classList.add('arrastando'); }
    if (arrB.mexeu) bolhas.scrollLeft = arrB.s - dx;
  });
  addEventListener('pointerup', () => { if (arrB) { arrB = null; bolhas.classList.remove('arrastando'); } });
  // setas e "arraste", como na vitrine; somem quando todas as bolhas cabem na tela
  const ctrlB = $('#bolhas-ctrl'), bAntB = $('#bolhas-ant'), bProxB = $('#bolhas-prox');
  $('#bolhas-dica').innerHTML = `arraste para ver os <b>${D.temas.length}</b> temas`;
  const marcarPontasB = () => {
    const max = bolhas.scrollWidth - bolhas.clientWidth;
    ctrlB.hidden = max <= 4;
    bAntB.disabled = bolhas.scrollLeft <= 4; bProxB.disabled = bolhas.scrollLeft >= max - 4;
  };
  const andarB = (lado) => bolhas.scrollBy({ left: lado * Math.max(160, bolhas.clientWidth * 0.6), behavior: reduz ? 'auto' : 'smooth' });
  bAntB.addEventListener('click', () => andarB(-1));
  bProxB.addEventListener('click', () => andarB(1));
  bolhas.addEventListener('scroll', marcarPontasB, { passive: true });
  addEventListener('resize', marcarPontasB);
  marcarPontasB();

  /* =============================================================== cursor próprio: pílula de luz que vira rótulo (só mouse) */
  const cursor = $('#cursor'), cTxt = $('#cursor-txt');
  let limparCursor = () => {};   // ao abrir ou fechar o detalhe o que está sob o mouse muda sem ele se mexer
  if (comMovimento && raiz.classList.contains('mouse')) {
    G.set(cursor, { xPercent: -50, yPercent: -50 });
    cursor.classList.add('fora');
    const qx = G.quickTo(cursor, 'x', { duration: 0.16, ease: 'power3' }), qy = G.quickTo(cursor, 'y', { duration: 0.16, ease: 'power3' });
    let rotAtual = '', primeiro = true;
    const rotular = (el) => {
      let txt = '', sobre = false;
      const card = el.closest('.card');
      if (card) txt = card.classList.contains('frente') ? 'Abrir' : 'Girar';
      else { const d = el.closest('[data-cursor]'); if (d) txt = d.dataset.cursor; else if (el.closest('a, button, label, [role="button"]')) sobre = true; }
      if (txt !== rotAtual) { rotAtual = txt; if (txt) cTxt.textContent = txt; cursor.classList.toggle('rotulo', !!txt); }
      cursor.classList.toggle('sobre', sobre);
      cursor.classList.toggle('fora', !!el.closest('input[type="text"]'));
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (primeiro) { primeiro = false; G.set(cursor, { x: e.clientX, y: e.clientY }); }
      qx(e.clientX); qy(e.clientY);
      if (e.target && e.target.closest) rotular(e.target);
    }, { passive: true });
    limparCursor = () => { rotAtual = ''; cursor.classList.remove('rotulo', 'sobre'); };
    raiz.addEventListener('mouseleave', () => cursor.classList.add('fora'));
    raiz.addEventListener('mouseenter', () => cursor.classList.remove('fora'));
  }

  /* =============================================================== animações paradas fora da tela */
  const pausar = (el) => new IntersectionObserver(([en]) => el.classList.toggle('parada', !en.isIntersecting)).observe(el);
  pausar($('#faixa')); pausar(bolhas); pausar(capa);

  /* =============================================================== detalhe: a carta da frente se expande até a tela cheia */
  const ficha = $('#ficha'), placa = $('#ficha-placa'), tituloBase = doc.title, NI = D.itens.length;
  const camadas = () => [$('#ficha-in'), $('#f-x'), $('.ficha-nav')];
  let atual = -1, origem = null, empurrou = false;
  function preencher(i) {
    const it = D.itens[i];
    ficha.style.setProperty('--clara', it.cores[0]); ficha.style.setProperty('--forte', it.cores[1]);
    $('#f-cap').textContent = `${dois(i + 1)} · ${nomeCap(it.cap)}`;
    const nome = $('#f-nome'); nome.textContent = it.nome; porPalavra(nome, 'pw', true);
    $('#f-desc').textContent = it.desc;
    $('#f-dest').innerHTML = it.destaques.map((d) => `<li>${d}</li>`).join('');
    $('#f-met').hidden = !it.metodo; $('#f-met-txt').textContent = it.metodo || '';
    $('#f-preco').textContent = D.preco;
    $('#f-nota').textContent = D.notaEspecialidades;
    $('#f-foto').innerHTML = foto(it, '(max-width: 760px) 100vw, 460px', 'eager');
    $('#f-wa').href = wa(`Olá! Vim pelo site do Studio Orofacial e quero saber sobre ${it.nome}.`);
    // vizinhos pelo nome, nos cantos, e a linha de progresso no meio
    $('#f-ant-nome').textContent = D.itens[(i - 1 + NI) % NI].nome;
    $('#f-prox-nome').textContent = D.itens[(i + 1) % NI].nome;
    $('#f-conta').textContent = `${dois(i + 1)} / ${dois(NI)}`;
    $('#f-prog').style.transform = `scaleX(${(i + 1) / NI})`;
    doc.title = `${it.nome} · Studio Orofacial`;
    atual = i;
  }
  function caixaDe(i) {
    const c = cartas[i], r = c && c.getBoundingClientRect();
    if (r && r.width > 40 && r.bottom > 0 && r.top < innerHeight) return r;
    return { left: innerWidth / 2 - 120, top: innerHeight / 2 - 170, width: 240, height: 340 };
  }
  const placaDe = (r) => ({ x: r.left + 180, y: r.top + 180, scaleX: r.width / (innerWidth + 360), scaleY: r.height / (innerHeight + 360) });
  function entrarConteudo() {
    if (!comMovimento) { camadas().forEach((c) => { c.style.opacity = 1; }); return; }
    G.fromTo(camadas(), { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' });
    G.fromTo('#f-foto', { scale: 0.92 }, { scale: 1, duration: 0.8, ease: 'power3.out' });
    G.fromTo('#f-nome .pw > span', { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'power4.out', stagger: 0.06 });
    G.fromTo('#f-dest li', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.07, delay: 0.15 });
  }
  function abrir(i, empurrar) {
    if (i < 0 || i >= NI) return;
    if (atual < 0) origem = doc.activeElement;
    preencher(i); limparCursor();
    ficha.hidden = false; travar(true);
    if (comMovimento) {
      G.set(camadas(), { opacity: 0 });
      G.fromTo(placa, placaDe(caixaDe(i)), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.75, ease: 'power3.inOut', onComplete: entrarConteudo });
    } else { placa.style.transform = 'none'; entrarConteudo(); }
    ficha.classList.add('aberta');
    setTimeout(() => $('#f-nome').focus({ preventScroll: true }), 60);
    if (empurrar) { history.pushState({ ficha: D.itens[i].id }, '', `#${D.itens[i].id}`); empurrou = true; }
  }
  function fechar(voltarHistorico) {
    if (atual < 0) return;
    const i = atual; atual = -1; doc.title = tituloBase; ficha.classList.remove('aberta'); limparCursor();
    const fim = () => { if (atual < 0) { ficha.hidden = true; travar(false); } };
    if (comMovimento) {
      G.to(camadas(), { opacity: 0, duration: 0.2 });
      G.to(placa, { ...placaDe(caixaDe(i)), duration: 0.6, ease: 'power3.inOut', delay: 0.12, onComplete: fim });
    } else fim();
    if (voltarHistorico) {
      if (empurrou) { empurrou = false; history.back(); }
      else history.replaceState(null, '', location.pathname + location.search);
    }
    if (origem && origem.focus) origem.focus({ preventScroll: true });
  }
  function irItem(i) {
    i = (i + NI) % NI;
    if (i === atual) return;
    const lado = i === (atual + 1) % NI ? 1 : -1;
    preencher(i); history.replaceState({ ficha: D.itens[i].id }, '', `#${D.itens[i].id}`);
    if (comMovimento) {
      G.fromTo('#ficha-in', { opacity: 0.2, x: 30 * lado }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' });
      G.fromTo('#f-nome .pw > span', { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'power4.out', stagger: 0.05 });
      G.fromTo('#f-foto', { scale: 0.95 }, { scale: 1, duration: 0.6, ease: 'power3.out' });
    }
    girarPara(i, 0);
  }
  $('#f-x').addEventListener('click', () => fechar(true));
  $('#f-ant').addEventListener('click', () => irItem(atual - 1));
  $('#f-prox').addEventListener('click', () => irItem(atual + 1));
  let toque = null;   // deslizar o dedo para o lado troca de tratamento
  ficha.addEventListener('touchstart', (e) => { const t = e.touches[0]; toque = { x: t.clientX, y: t.clientY }; }, { passive: true });
  ficha.addEventListener('touchend', (e) => {
    if (!toque) return;
    const t = e.changedTouches[0], dx = t.clientX - toque.x, dy = t.clientY - toque.y; toque = null;
    if (Math.abs(dx) > 60 && Math.abs(dy) < 50) irItem(atual + (dx < 0 ? 1 : -1));
  }, { passive: true });
  addEventListener('popstate', () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id in ordem) { if (atual !== ordem[id]) { empurrou = false; girarPara(ordem[id], 0); abrir(ordem[id], false); } }
    else if (atual >= 0) { empurrou = false; fechar(false); }
  });
  doc.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (atual >= 0) fechar(true); else if (!painel.hidden) { abrirMenu(false); btnMenu.focus(); } }
    if (atual >= 0 && e.key === 'ArrowRight') irItem(atual + 1);
    if (atual >= 0 && e.key === 'ArrowLeft') irItem(atual - 1);
    if (atual < 0 && doc.activeElement && doc.activeElement.closest && doc.activeElement.closest('#anel-palco') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault(); const d = e.key === 'ArrowRight' ? 1 : -1; irPos(Math.round(estado.p) + d); cartas[mod(frente + d, NC)].focus({ preventScroll: true });
    }
    if (atual >= 0 && e.key === 'Tab') {               // o foco não sai do detalhe aberto
      const foc = $$('a[href], button', ficha).filter((el) => el.offsetParent !== null);
      const pri = foc[0], ult = foc[foc.length - 1];
      if (e.shiftKey && (doc.activeElement === pri || !ficha.contains(doc.activeElement))) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && doc.activeElement === ult) { e.preventDefault(); pri.focus(); }
    }
  });

  /* =============================================================== agendamento em etapas (nada fica guardado no site) */
  const form = $('#ag-form'), etapas = $$('.ag-passo', form), btnSeguir = $('#ag-seguir'), btnVoltar = $('#ag-voltar'), barraF = $('#ag-barra'), trilha = $$('.ag-trilha li'), erro = $('#ag-erro');
  const opcoes = [{ id: 'avaliacao', nome: 'Avaliação', sub: 'primeira conversa' }].concat(D.itens.map((it) => ({ id: it.id, nome: it.nome })));
  $('#ag-oque').innerHTML = opcoes.map((o) => `<label><input type="radio" name="oque" value="${o.id}"><span>${o.nome}${o.sub ? `<small>${o.sub}</small>` : ''}</span></label>`).join('');
  $('#ag-quando').innerHTML = D.periodos.map((p) => `<label><input type="radio" name="quando" value="${p.id}"><span>${p.nome}<small>${p.faixa}</small></span></label>`).join('');
  let etapa = 0;
  function montarMensagem() {
    const oque = form.elements.oque.value, per = D.periodos.find((p) => p.id === form.elements.quando.value), nome = $('#ag-nome').value.trim();
    const item = D.itens.find((it) => it.id === oque);
    const msg = `Olá! Vim pelo site do Studio Orofacial. Meu nome é ${nome} e quero agendar ${item ? `uma avaliação para ${item.nome}` : 'uma avaliação'}, de preferência no período da ${per.nome.toLowerCase()} (${per.faixa}).`;
    $('#ag-msg').textContent = msg; $('#ag-wa').href = wa(msg);
  }
  function irEtapa(n) {
    etapa = n;
    etapas.forEach((f, i) => { f.hidden = i !== n; });
    barraF.style.transform = `scaleX(${(n + 1) / etapas.length})`;
    trilha.forEach((li, i) => li.classList.toggle('on', i <= n));
    btnVoltar.hidden = n === 0; btnSeguir.hidden = n === etapas.length - 1; erro.textContent = '';
    if (n === etapas.length - 1) montarMensagem();
    if (comMovimento) G.fromTo(etapas[n], { x: 26, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' });
    const primeiro = etapas[n].querySelector('input, a'); if (primeiro && n > 0) primeiro.focus({ preventScroll: true });
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (etapa === 0 && !form.elements.oque.value) { erro.textContent = 'Escolha uma opção para continuar.'; return; }
    if (etapa === 1 && !form.elements.quando.value) { erro.textContent = 'Escolha um período para continuar.'; return; }
    if (etapa === 2 && $('#ag-nome').value.trim().length < 2) { erro.textContent = 'Escreva o seu nome para continuar.'; $('#ag-nome').focus(); return; }
    irEtapa(Math.min(etapa + 1, etapas.length - 1));
  });
  btnVoltar.addEventListener('click', () => irEtapa(Math.max(0, etapa - 1)));
  form.addEventListener('change', () => { erro.textContent = ''; });

  /* =============================================================== entrada da abertura: a grade se desenha, o título sobe */
  function entradaCapa() {
    if (!comMovimento) return;
    G.timeline()
      .fromTo('.capa .g-v', { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0%', duration: 1.3, ease: 'power3.inOut' }, 0)
      .fromTo('.capa .g-h', { scaleX: 0 }, { scaleX: 1, transformOrigin: '50% 50%', duration: 1.3, ease: 'power3.inOut' }, 0.1)
      .fromTo('.capa .marca-c', { opacity: 0 }, { opacity: 0.7, duration: 0.6 }, 0.8)
      .fromTo('.capa-h1 .sobe', { yPercent: 105 }, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: 0.1 }, 0)
      .fromTo('.selo, .capa-p, .capa-btns', { y: 20, opacity: 0.01 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, 0.2)
      .fromTo('.nums > div', { y: 24, opacity: 0.01 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, 0.45)
      .fromTo('.topo-barra', { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.1);
  }

  /* =============================================================== carregamento (progresso real) + vinheta */
  const vin = $('#vinheta');
  const marco = (nome) => { window.__marcos = Object.assign(window.__marcos || {}, { [nome]: Math.round(performance.now()) }); };   // marcos de tempo da página
  const fimVinheta = () => { if (vin && vin.isConnected) vin.remove(); travar(false); marco('vinhetaFim'); try { sessionStorage.setItem('sof-vinheta', '1'); } catch (e) { /* sem armazenamento */ } };
  const jaViu = raiz.classList.contains('ja-viu');
  if (!vin) entradaCapa();
  else if (jaViu || semVinheta || !temGSAP) { vin.remove(); marco('vinhetaFim'); requestAnimationFrame(() => requestAnimationFrame(entradaCapa)); }
  else if (reduz) { G.to(vin, { opacity: 0, duration: 0.5, onComplete: fimVinheta }); }
  else {
    travar(true);
    vin.style.animation = 'none';   // a trava do CSS (some sozinha) só vale se este script não rodar
    const disco = $('#vi-disco'), vcanvas = $('#vi-canvas'), cont = $('#vi-cont'), barra = $('#vi-barra');
    // o disco (tamanho fixo no CSS, 3 × o maior lado) nasce no centro da tela e só se move por transform: nada de CLS
    const d0 = disco.offsetWidth;
    G.set(disco, { x: innerWidth / 2 - d0 / 2, y: innerHeight / 2 - d0 / 2, transformOrigin: '50% 50%' });
    // destino do disco: o planeta do horizonte da abertura (mesmo centro e mesmo tamanho)
    const pr = $('#planeta').getBoundingClientRect();
    const noPlaneta = pr.top < innerHeight && pr.bottom > 0
      ? { x: pr.left + pr.width / 2 - d0 / 2, y: pr.top + pr.height / 2 - d0 / 2, scale: pr.width / d0 }
      : { scale: 0.2, opacity: 0 };
    // o implante da vinheta, do tamanho do implante da abertura, fica logo acima da linha onde o planeta vai parar;
    // no fim ele afunda atrás do horizonte (recortado na linha) até o lugar do implante da página, também escondido
    const rp = palco.getBoundingClientRect();
    const horizonte = noPlaneta.opacity === 0 ? null : pr.top;
    const topo0 = horizonte !== null ? horizonte - rp.height * 0.9 : innerHeight / 2 - rp.height / 2;
    Object.assign(vcanvas.style, { left: rp.left + 'px', top: topo0 + 'px', width: rp.width + 'px', height: rp.height + 'px' });
    ajustar(vcanvas);
    const cortar = () => {
      if (horizonte === null) return;
      const fundo = topo0 + G.getProperty(vcanvas, 'y') + rp.height;
      vcanvas.style.clipPath = `inset(0 0 ${Math.max(0, fundo - horizonte).toFixed(1)}px 0)`;
    };
    // progresso real: fontes, a imagem da abertura e os quadros prioritários (vinheta + rolagem)
    const total = 2 + prioridade.length; let feitos = 0;
    const marca = () => { feitos++; };
    aoCarregar = marca;
    (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(marca);
    (poster.decode ? poster.decode() : Promise.resolve()).catch(() => {}).then(marca);
    const mostrado = { v: 0 };
    G.fromTo('.vi-sobe', { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'power4.out' });
    G.fromTo('.vi-etq', { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.2 });
    const t0 = performance.now();
    const pronto2Quadros = () => new Promise((r) => requestAnimationFrame((a) => requestAnimationFrame((b) => r(b - a < 50))));
    const esperarCarga = new Promise((fim) => {
      const passo = async () => {
        const real = Math.min(1, feitos / total);
        mostrado.v += (real - mostrado.v) * 0.18;
        cont.textContent = String(Math.round(mostrado.v * 100)).padStart(3, '0');
        barra.style.transform = `scaleX(${mostrado.v})`;
        const passou = performance.now() - t0;
        if ((real >= 1 && mostrado.v > 0.985 && passou > 700) || passou > 2500) {
          cont.textContent = '100'; barra.style.transform = 'scaleX(1)';
          // espera dois quadros lisos para a animação não engasgar, mas com prazo: num aparelho lento (ou com a
          // máquina carregada) os quadros nunca ficam abaixo de 50 ms e a vinheta ficava presa no "100"
          if (passou > 4000 || await pronto2Quadros()) fim(); else requestAnimationFrame(passo);
          return;
        }
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    const vq = { q: N - 1 };
    let linha = null, encerrado = false;
    const mostrarCapa = () => { qAlvo = 0; qDesenhado = -2; desenhar(); entradaCapa(); };
    const encerrar = () => {
      if (encerrado) return; encerrado = true;
      if (linha) linha.kill();
      G.to(disco, { ...noPlaneta, duration: 0.5, ease: 'power3.inOut' });
      G.to(disco, { opacity: 0, duration: 0.3, delay: 0.45 });
      G.to('.vi-carga, .vi-pecas, .vi-pular, #vi-canvas', { opacity: 0, duration: 0.3 });
      mostrarCapa();
      G.delayedCall(0.76, fimVinheta);
    };
    $('#vi-pular').addEventListener('click', encerrar);
    // vigia: o script desliga a trava do CSS (que some sozinha aos 3 s); se algo travar a vinheta, ela sai como no "Pular"
    setTimeout(() => { if (vin.isConnected) encerrar(); }, 9000);
    esperarCarga.then(() => {
      if (encerrado) return;
      aoCarregar = () => {}; marco('cargaFim');
      linha = G.timeline({ onComplete: () => { encerrado = true; fimVinheta(); } })
        .to('.vi-carga', { opacity: 0, y: -30, duration: 0.35, ease: 'power2.in' }, 0)
        .fromTo(vcanvas, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out', onStart: () => { pintar(vcanvas, N - 1); cortar(); } }, 0.35)
        .to(vq, { q: 0, duration: 1.4, ease: 'power2.inOut', onUpdate: () => pintar(vcanvas, Math.round(vq.q)) }, 0.45)
        .fromTo('.vi-pecas span', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.28 }, 0.65)
        .to('.vi-pecas span', { opacity: 0, duration: 0.25 }, 1.85)
        .to('.vi-pular', { opacity: 0, duration: 0.25 }, 1.8)
        // o disco petróleo desce e encolhe até virar o planeta; o implante afunda atrás do horizonte
        .to(disco, { ...noPlaneta, duration: 0.9, ease: 'power3.inOut' }, 1.8)
        .to(vcanvas, { y: rp.top - topo0, duration: 0.9, ease: 'power3.inOut', onUpdate: cortar }, 1.8)
        .add(mostrarCapa, 2.5)   // o título só sobe quando o implante já está atrás do horizonte
        .to(vcanvas, { opacity: 0, duration: 0.15 }, 2.65)
        .to(disco, { opacity: 0, duration: 0.3 }, 2.7);
    });
  }

  /* =============================================================== entradas na rolagem: uma por seção, ligadas ao conceito */
  if (comMovimento) {
    const titulo = (sel) => G.fromTo(`${sel} .tit .pw > span`, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.05, scrollTrigger: { trigger: sel, start: 'top 85%', once: true } });
    // manifesto: a grade se desenha, a frase acende palavra por palavra e as cápsulas sobem em velocidades diferentes
    G.fromTo('.manifesto .g-v', { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top 85%', end: 'top 10%', scrub: true } });
    G.fromTo('.mani-txt .w', { opacity: 0.12, y: 18 }, { opacity: 1, y: 0, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.mani-txt', start: 'top 92%', end: 'center 58%', scrub: true } });
    if (!estreito) {
      [['.k1', -90], ['.k2', -160], ['.k3', -50]].forEach(([s, d]) => G.fromTo(s, { y: 60 }, { y: d, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: true } }));
      G.fromTo('.nota-fio', { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out', stagger: 0.18, scrollTrigger: { trigger: '.manifesto', start: 'top 55%', once: true } });
    }
    // a clínica: o título sobe por palavra, o círculo gira para o lugar, a placa de mármore chega e as tecnologias entram uma a uma
    titulo('.clinica');
    G.fromTo('.cl-foto', { rotate: -14, scale: 0.86 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.cl-foto', start: 'top bottom', end: 'center 60%', scrub: true } });
    G.fromTo('.cl-placa', { y: 70 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.cl-placa', start: 'top bottom', end: 'top 45%', scrub: true } });
    G.fromTo('.cl-tec li', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.cl-tec', start: 'top bottom', once: true } });
    G.fromTo('.cl-dia li', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.cl-dia', start: 'top bottom', once: true } });
    // tratamentos: o painel cresce ao chegar, o título sobe por palavra e a galeria passa diante de quem olha
    G.fromTo('.trat-painel', { scale: 0.94, y: 50 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.trat', start: 'top bottom', end: 'top 25%', scrub: true } });
    titulo('.trat');
    G.fromTo('.caps', { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.caps', start: 'top 92%', once: true } });
    // a varredura de entrada só quando a galeria chega rolando de baixo; quem pula direto (menu, link) a encontra parada
    ST.create({ trigger: '#anel-palco', start: 'top 85%', once: true, onEnter: () => {
      if (frente === 0 && !arr && atual < 0 && palcoAnel.getBoundingClientRect().top > innerHeight * 0.55) { estado.p = 2.6; pintarAnel(); irPos(0, 1.5); }
    } });
    // avaliações: as bolhas chegam rolando e quicam
    titulo('.prova');
    G.fromTo('.bolha', { x: -220, scale: 0.5, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: 1, ease: 'back.out(1.4)', stagger: 0.09, onComplete: marcarPontasB, scrollTrigger: { trigger: '#bolhas', start: 'top 88%', once: true } });
    // agendar: o cartão cresce ao chegar e a foto gira para o lugar
    titulo('.agendar');
    G.fromTo('.ag-card', { scale: 0.9, y: 60 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.agendar', start: 'top bottom', end: 'top 50%', scrub: true } });
    // os passos da primeira avaliação entram um a um, como uma trilha
    G.fromTo('.ag-passos li', { x: 28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: '.ag-passos', start: 'top bottom', once: true } });
    // rodapé: a fachada aproxima e o nome gigante sobe
    titulo('.rod');
    G.fromTo('.onde-foto img', { scale: 1.06 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.rod', start: 'top bottom', end: 'center center', scrub: true } });
    G.fromTo('.rod-col', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.rod-inst', start: 'top bottom', once: true } });
    G.fromTo('.rod-nome span', { yPercent: 60 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.rod-nome', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => ST.refresh());
  }

  // endereço #tratamento na chegada: abre o detalhe
  const inicial = decodeURIComponent(location.hash.slice(1));
  if (inicial in ordem) { girarPara(ordem[inicial], 0); abrir(ordem[inicial], false); }
})();
