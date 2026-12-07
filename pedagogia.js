(() => {
  const $ = (id) => document.getElementById(id);
  const escapeHTML = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toolOptions = [
    ['planejamento','Planejamento de aula'],['sequencia','Sequência didática'],['avaliacao','Prova ou simulado'],
    ['atividade','Atividade para impressão'],['mapa','Mapa mental'],['flashcards','Flashcards'],['infografico','Infográfico'],['slides','Apresentação de slides']
  ];
  const fields = {
    planejamento: [['periodo','Periodicidade','select','Semanal|Quinzenal|Mensal|Aula única'],['ano','Série / ano','text','Ex.: 8º ano'],['area','Área do conhecimento','select','Matemática|Ciências da Natureza|Linguagens|Ciências Humanas|Interdisciplinar'],['disciplina','Disciplina','text','Ex.: Matemática'],['bimestre','Bimestre','select','1º Bimestre|2º Bimestre|3º Bimestre|4º Bimestre'],['habilidades','Habilidades BNCC (opcional)','textarea','Cole os códigos e descrições das habilidades'],['topicos','Conteúdo / tópico','text','Separe vários conteúdos por vírgula'],['paginas','Página do material de referência','text','Ex.: 33–35'],['objetivos','Objetivos de aprendizagem','textarea','O que os estudantes deverão aprender?'],['metodologia','Metodologia / desenvolvimento','textarea','Descreva as etapas da aula'],['recursos','Recursos didáticos','text','Materiais necessários'],['avaliacao','Avaliação da aprendizagem','textarea','Como será verificada a aprendizagem?']],
    sequencia: [['ano','Série / ano','text','Ex.: 7º ano'],['disciplina','Disciplina','text','Ex.: Matemática'],['topicos','Tema da sequência','text','Tema central'],['aulas','Quantidade de aulas','number','4'],['objetivos','Objetivos','textarea','Objetivos da sequência'],['metodologia','Etapas / atividades','textarea','Descreva as atividades em ordem'],['avaliacao','Avaliação','textarea','Como acompanhar a aprendizagem?']],
    avaliacao: [['titulo','Título da avaliação','text','Ex.: Avaliação de Matemática'],['ano','Série / ano','text','Ex.: 8º ano'],['disciplina','Disciplina','text','Matemática'],['topicos','Conteúdos avaliados','text','Conteúdos separados por vírgula'],['instrucoes','Instruções aos estudantes','textarea','Leia atentamente cada questão.'],['questoes','Questões','textarea','Digite cada questão, separando-as por uma linha em branco.'],['gabarito','Gabarito (opcional)','textarea','Respostas esperadas']],
    atividade: [['titulo','Título da atividade','text','Ex.: Revisão de polígonos'],['ano','Série / ano','text','Ex.: 7º ano'],['disciplina','Disciplina','text','Matemática'],['topicos','Conteúdo','text','Tema da atividade'],['instrucoes','Orientações','textarea','Leia e resolva as questões.'],['questoes','Atividades / questões','textarea','Digite os enunciados e exercícios.']],
    mapa: [['titulo','Tema central','text','Ex.: Números racionais'],['subtopicos','Ramos e conceitos','textarea','Digite um conceito por linha.']],
    flashcards: [['titulo','Tema dos cartões','text','Ex.: Tabela periódica'],['cartoes','Cartões (frente | verso)','textarea','Um cartão por linha. Separe frente e verso com |']],
    infografico: [['titulo','Título do infográfico','text','Tema principal'],['subtitulo','Subtítulo','text','Uma frase explicativa'],['topicos','Informações principais','textarea','Um tópico por linha']],
    slides: [['titulo','Título da apresentação','text','Ex.: Introdução à proporcionalidade'],['ano','Série / ano','text','Ex.: 8º ano'],['slides','Conteúdo dos slides','textarea','Um slide por bloco. Use a primeira linha como título e as seguintes como conteúdo. Separe slides com uma linha contendo ---']]
  };
  const fieldHTML = ([id,label,type,placeholder]) => {
    const common = `id="f-${id}" name="${id}"`;
    if (type === 'select') return `<label class="field-label" for="f-${id}">${label}</label><select class="text-field" ${common}>${placeholder.split('|').map(v=>`<option>${escapeHTML(v)}</option>`).join('')}</select>`;
    if (type === 'textarea') return `<label class="field-label" for="f-${id}">${label}</label><textarea class="text-field tool-textarea" ${common} placeholder="${escapeHTML(placeholder)}"></textarea>`;
    return `<label class="field-label" for="f-${id}">${label}</label><input class="text-field" ${common} type="${type}" placeholder="${escapeHTML(placeholder)}">`;
  };
  const pageIntro = (title, desc) => `<div class="page-intro"><div class="eyebrow">CRIAÇÃO PEDAGÓGICA</div><h1>${title}</h1><p>${desc}</p></div>`;
  function mount(id, title, desc, defaultKind) {
    const el = $(id); if (!el) return;
    el.innerHTML = pageIntro(title,desc) + `<div class="creator-layout"><div class="creator-form"><div class="creator-form-head"><span class="module-symbol lilac-bg">✦</span><div><h2>Configurar material</h2><p>Preencha os campos e gere um arquivo para visualizar, imprimir ou guardar.</p></div></div><label class="field-label" for="toolType">Tipo de material</label><select class="text-field" id="toolType">${toolOptions.map(([v,l])=>`<option value="${v}" ${v===defaultKind?'selected':''}>${l}</option>`).join('')}</select><div id="toolFields"></div><button class="primary-btn" id="generateMaterial">Gerar material</button><p class="field-help">Esta versão monta o documento a partir das informações preenchidas. A geração de conteúdo por IA será uma integração posterior.</p></div><div class="creator-preview"><div class="preview-head"><div><h2>Pré-visualização</h2><p id="previewStatus">Seu material aparecerá aqui.</p></div><button class="secondary-btn" id="downloadMaterial" disabled>Baixar HTML</button></div><iframe id="materialPreview" title="Pré-visualização do material" sandbox="allow-same-origin"></iframe></div></div>`;
    const type = $("toolType");
    const renderFields = () => { $("toolFields").innerHTML = (fields[type.value] || []).map(fieldHTML).join(''); if(type.value==='planejamento'){ const h=$('f-habilidades'); if(h){ const picker=document.createElement('div'); picker.id='revisaPlannerPicker'; h.parentNode.insertBefore(picker,h); window.RevisaLibrary?.mountPlannerPicker(); } ['f-ano','f-disciplina','f-bimestre'].forEach(id => $(id)?.addEventListener('change', () => window.RevisaLibrary?.mountPlannerPicker())); } };
    type.addEventListener('change', renderFields); renderFields();
    $("generateMaterial").addEventListener('click', () => generate(type.value));
  }
  let latestHTML = '';
  function get(id) { return $(`f-${id}`)?.value?.trim() || ''; }
  function doc(title, body, extra='') {
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(title)}</title><style>*{box-sizing:border-box}body{font:16px Arial,sans-serif;color:#202437;margin:0;background:#f2f3f8}.sheet{max-width:900px;margin:24px auto;background:white;padding:42px 48px;min-height:90vh;box-shadow:0 3px 20px #0001}h1{font-size:27px;color:#304c83;margin:0 0 8px}h2{font-size:18px;color:#304c83;margin:24px 0 8px}.meta{color:#68738a;font-size:13px;border-bottom:1px solid #ddd;padding-bottom:16px;margin-bottom:20px}.content{line-height:1.6;white-space:pre-wrap}.item{padding:12px 0;border-bottom:1px solid #e5e7ed;line-height:1.55}.card-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.card{border:1px solid #cdd5e5;border-radius:10px;padding:18px;min-height:110px;break-inside:avoid}.card b{display:block;color:#304c83;margin-bottom:9px}.mind{display:flex;flex-wrap:wrap;gap:10px}.mind span{background:#eef0ff;border:1px solid #d8dafa;border-radius:20px;padding:10px 15px}.slide{min-height:360px;border:1px solid #dce0eb;border-radius:12px;padding:35px;margin:20px 0;page-break-after:always}.slide h2{font-size:28px;margin-top:0}.slide p{white-space:pre-wrap;line-height:1.6}@media print{body{background:white}.sheet{margin:0;box-shadow:none;max-width:none;padding:20mm}.no-print{display:none}}@media(max-width:600px){.sheet{margin:0;padding:25px 20px}.card-grid{grid-template-columns:1fr}}</style></head><body><main class="sheet">${body}${extra}</main></body></html>`;
  }
  async function generate(kind) {
    const title = get('titulo') || (kind==='planejamento'?'Planejamento de aula':kind==='sequencia'?'Sequência didática':'Material pedagógico');
    let body = `<h1>${escapeHTML(title)}</h1>`;
    const meta = [get('ano'),get('disciplina'),get('periodo'),get('bimestre')].filter(Boolean).join(' · ');
    if(meta) body += `<div class="meta">${escapeHTML(meta)}</div>`;
    const section = (label,value) => value ? `<h2>${label}</h2><div class="content">${escapeHTML(value)}</div>` : '';
    if(kind==='planejamento' || kind==='sequencia') {
      const picked = kind==='planejamento' && window.RevisaLibrary ? await window.RevisaLibrary.selectedPlannerText() : '';
      const habilidades = [picked,get('habilidades')].filter(Boolean).join('\n\n');
      body += section('Área do conhecimento',get('area')) + section('Conteúdos / tópicos',get('topicos')) + section('Habilidades do Revisa Goiás / BNCC',habilidades) + section('Objetivos de aprendizagem',get('objetivos')) + section('Metodologia e desenvolvimento',get('metodologia')) + section('Recursos didáticos',get('recursos')) + section('Avaliação da aprendizagem',get('avaliacao')) + section('Material de referência — páginas',get('paginas'));
    } else if(kind==='avaliacao' || kind==='atividade') {
      body += section('Conteúdos',get('topicos')) + section('Orientações',get('instrucoes'));
      const qs = get('questoes').split(/\n\s*\n/).filter(Boolean);
      body += qs.map((q,i)=>`<div class="item"><b>${i+1}.</b> ${escapeHTML(q)}</div>`).join('');
      if(kind==='avaliacao') body += section('Gabarito do professor',get('gabarito'));
    } else if(kind==='mapa') {
      body += `<div class="mind"><span><b>${escapeHTML(title)}</b></span>${get('subtopicos').split('\n').filter(Boolean).map(x=>`<span>${escapeHTML(x)}</span>`).join('')}</div>`;
    } else if(kind==='flashcards') {
      const cards=get('cartoes').split('\n').filter(Boolean).map(line=>{const [a,...b]=line.split('|');return `<div class="card"><b>${escapeHTML(a.trim())}</b>${escapeHTML(b.join('|').trim()||'Adicione o verso deste cartão.')}</div>`}).join('');
      body += `<div class="card-grid">${cards}</div>`;
    } else if(kind==='infografico') {
      body += section(' ',get('subtitulo')) + `<div class="card-grid">${get('topicos').split('\n').filter(Boolean).map((x,i)=>`<div class="card"><b>${i+1}. ${escapeHTML(x.split(':')[0])}</b>${escapeHTML(x.includes(':')?x.slice(x.indexOf(':')+1):'')}</div>`).join('')}</div>`;
    } else if(kind==='slides') {
      const slides=get('slides').split(/\n---\s*\n/).filter(Boolean);
      body += slides.map((s,i)=>{const lines=s.split('\n');return `<section class="slide"><div class="meta">SLIDE ${i+1}</div><h2>${escapeHTML(lines[0]||`Slide ${i+1}`)}</h2><p>${escapeHTML(lines.slice(1).join('\n'))}</p></section>`}).join('');
    }
    latestHTML=doc(title,body);
    $('materialPreview').srcdoc=latestHTML;
    $('previewStatus').textContent='Material gerado. Você pode baixar e imprimir.';
    $('downloadMaterial').disabled=false;
  }
  document.addEventListener('click', e => {
    if(e.target?.id==='downloadMaterial' && latestHTML){
      const blob=new Blob([latestHTML],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='material-pedagogico.html';a.click();URL.revokeObjectURL(url);
    }
  });
  mount('page-planejamento','Planejamentos','Configure planos de aula e sequências didáticas.','planejamento');
  mount('page-avaliacoes','Avaliações','Monte provas, simulados e atividades para impressão.','avaliacao');
  mount('page-materiais','Materiais didáticos','Crie materiais de síntese e apoio para suas aulas.','atividade');
})();
