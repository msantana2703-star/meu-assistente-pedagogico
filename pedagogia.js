(() => {
  const $ = (id) => document.getElementById(id);
  const AI_ENDPOINT = 'https://meu-assistente-ia.msantana2703.workers.dev/';
  const escapeHTML = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toolOptions = [
    ['planejamento','Planejamento de aula'],['sequencia','Sequência didática'],['avaliacao','Prova ou simulado'],
    ['atividade','Atividade para impressão'],['mapa','Mapa mental'],['flashcards','Flashcards'],['infografico','Infográfico'],['slides','Apresentação de slides']
  ];
  const fields = {
    planejamento: [['ano','Série / ano','text','Ex.: 7º ano'],['area','Disciplina','select','Matemática|Ciências da Natureza|Linguagens|Ciências Humanas|Interdisciplinar'],['bimestre','Bimestre','select','1º Bimestre|2º Bimestre|3º Bimestre|4º Bimestre'],['aulas','Quantidade de aulas','number','15'],['topicos','Conteúdo / tema','text','Ex.: Números racionais e operações'],['orientacoes','Orientações adicionais (opcional)','textarea','Ex.: priorizar atividades práticas e resolução de problemas']],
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

  let curriculumPromise;
  const loadCurriculum = () => curriculumPromise ||= fetch('./banco_curricular_matematica_goias.json').then(r => { if(!r.ok) throw new Error('Banco curricular indisponível'); return r.json(); });
  const normGrade = value => String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
  const gradeMatches = (record, value) => {
    const g=normGrade(value), r=normGrade(record.ano_serie);
    if(!g) return false;
    if(r.includes('etapa ensino medio')) return /ensino medio|[123].*serie/.test(g);
    const n=(g.match(/[1-9]/)||[])[0];
    return !!n && (r.includes(n+'º ano') || r.includes(n+' ano') || r.includes(n+'ª serie') || r.includes(n+'a serie') || r.includes(n+' serie'));
  };
  async function mountCurriculumPicker(){
    const host=$('curriculumPicker'); if(!host) return;
    const grade=get('ano'), area=get('area');
    if(!area.toLowerCase().includes('matem')) { host.innerHTML='<p class="field-help">O banco curricular de Goiás está disponível aqui para Matemática.</p>'; return; }
    host.innerHTML='<p class="field-help">Carregando banco curricular...</p>';
    try{
      const db=await loadCurriculum();
      const groups=[
        ['DC-GO Ampliado — habilidades',(db.curriculo.ensino_fundamental||[]).filter(x=>gradeMatches(x,grade)),'codigo','habilidade'],
        ['DC-GOEM — habilidades BNCC',(db.curriculo.ensino_medio_habilidades_bncc||[]).filter(x=>gradeMatches(x,grade)),'codigo','habilidade'],
        ['DC-GOEM — objetivos de aprendizagem de Goiás',(db.curriculo.ensino_medio_objetivos_goias||[]).filter(x=>gradeMatches(x,grade)),'codigo','objetivo_aprendizagem'],
        ['Revisa Goiás — habilidades do material',(db.revisa_goias?.habilidades||[]).filter(x=>gradeMatches(x,grade)),'codigo','descricao']
      ];
      host._curriculumGroups=groups;
      host.innerHTML='<div class="skill-pick-block"><label class="field-label">Habilidades e objetivos curriculares de Goiás</label><p class="skill-pick-help">Marque os itens que deseja incluir no planejamento. No Ensino Médio, o DC-GOEM não distribui os registros por série; eles são apresentados como etapa.</p>'+groups.map(([title,items,ck,tk],gi)=>'<details class="curriculum-group" open><summary>'+escapeHTML(title)+' ('+items.length+')</summary>'+(items.length?items.map((x,i)=>'<label class="skill-pick-item"><input type="checkbox" data-curriculum-item="'+gi+'-'+i+'"><span><b>'+escapeHTML(x[ck])+'</b> — '+escapeHTML(x[tk])+' <small>('+escapeHTML(x.origem||'Revisa Goiás')+(x.pagina_pdf?' · p. '+x.pagina_pdf:'')+')</small></span></label>').join(''):'<p class="skill-pick-help">Nenhum registro encontrado para este filtro.</p>')+'</details>').join('')+'</div>';
    }catch(e){host.innerHTML='<p class="field-help">Não foi possível carregar o JSON. Verifique se o arquivo está na pasta principal do projeto.</p>';}
  }
  function updatePlannerSourceStatus(){
    const el=$('plannerSourceStatus'); if(!el) return;
    el.textContent=(!get('ano')||!get('area'))?'Informe série e disciplina. As referências compatíveis serão consultadas automaticamente.':'Pronto para relacionar habilidades curriculares e, quando houver material cadastrado, referências do Revisa Goiás. Nenhuma seleção manual será necessária.';
  }
  async function plannerReferenceContext(){
    const grade=get('ano'), area=get('area');
    if(!area.toLowerCase().includes('matem')) return {curriculum:[],revisa:[],note:'O banco curricular integrado contém apenas Matemática. Não invente códigos ou referências de outras disciplinas.'};
    const db=await loadCurriculum();
    const records=[...(db.curriculo.ensino_fundamental||[]).filter(x=>gradeMatches(x,grade)),...(db.curriculo.ensino_medio_habilidades_bncc||[]).filter(x=>gradeMatches(x,grade)),...(db.curriculo.ensino_medio_objetivos_goias||[]).filter(x=>gradeMatches(x,grade))];
    const revisa=window.RevisaLibrary?await window.RevisaLibrary.getSkills({grade,subject:'Matemática',bimester:get('bimestre')}):[];
    return {curriculum:records.map(x=>({codigo:x.codigo,descricao:x.habilidade||x.objetivo_aprendizagem,origem:x.origem,ano_serie:x.ano_serie,status_revisao:x.status_revisao,pagina_pdf:x.pagina_pdf})),revisa:revisa.map(x=>({codigo:x.code,descricao:x.description,pagina_pdf:x.page,material:x.material,ano_serie:x.grade,bimestre:x.bimester})),note:'Selecione apenas referências semanticamente relacionadas ao tema. Banco curricular em revisão. Não invente códigos, descritores, páginas, grupos ou atividades.'};
  }
  async function selectedCurriculumText(){
    const host=$('curriculumPicker'); if(!host?._curriculumGroups) return '';
    const chosen=[...host.querySelectorAll('[data-curriculum-item]:checked')].map(x=>x.dataset.curriculumItem);
    return host._curriculumGroups.flatMap(([title,items,ck,tk],gi)=>items.filter((x,i)=>chosen.includes(gi+'-'+i)).map(x=>title+': '+x[ck]+' — '+x[tk]+' ('+(x.origem||'Revisa Goiás')+(x.pagina_pdf?', p. '+x.pagina_pdf:'')+')')).join('\n');
  }
  const pageIntro = (title, desc) => `<div class="page-intro"><div class="eyebrow">CRIAÇÃO PEDAGÓGICA</div><h1>${title}</h1><p>${desc}</p></div>`;
  function mount(id, title, desc, defaultKind) {
    const el = $(id); if (!el) return;
    el.innerHTML = pageIntro(title,desc) + `<div class="creator-layout"><div class="creator-form"><div class="creator-form-head"><span class="module-symbol lilac-bg">✦</span><div><h2>Configurar material</h2><p>Informe os dados básicos. A IA elaborará o material completo para você revisar.</p></div></div><label class="field-label" for="toolType">Tipo de material</label><select class="text-field" id="toolType">${toolOptions.map(([v,l])=>`<option value="${v}" ${v===defaultKind?'selected':''}>${l}</option>`).join('')}</select><div id="toolFields"></div><button class="primary-btn" id="generateMaterial">Gerar material</button><p class="field-help">A geração é feita por IA. Confira habilidades, datas e informações antes de utilizar.</p></div><div class="creator-preview"><div class="preview-head"><div><h2>Pré-visualização</h2><p id="previewStatus">Seu material aparecerá aqui.</p></div><button class="secondary-btn" id="downloadMaterial" disabled>Baixar HTML</button></div><iframe id="materialPreview" title="Pré-visualização do material" sandbox="allow-same-origin"></iframe></div></div>`;
    const type = $("toolType");
    const renderFields = () => { const isPlan=type.value==='planejamento'; $("toolFields").innerHTML = (fields[type.value] || []).map(fieldHTML).join('') + (isPlan ? '<div id="plannerSourceStatus" class="planner-source-status">As referências curriculares serão relacionadas automaticamente ao gerar o planejamento.</div>' : ''); if(isPlan){ ['f-ano','f-area','f-bimestre'].forEach(id => $(id)?.addEventListener('change', updatePlannerSourceStatus)); updatePlannerSourceStatus(); } };
    type.addEventListener('change', renderFields); renderFields();
    $("generateMaterial").addEventListener('click', () => generate(type.value));
  }
  let latestHTML = '';
  function get(id) { return $(`f-${id}`)?.value?.trim() || ''; }
  function doc(title, body, extra='') {
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(title)}</title><style>*{box-sizing:border-box}body{font:16px Arial,sans-serif;color:#202437;margin:0;background:#f2f3f8}.sheet{max-width:900px;margin:24px auto;background:white;padding:42px 48px;min-height:90vh;box-shadow:0 3px 20px #0001}h1{font-size:27px;color:#304c83;margin:0 0 8px}h2{font-size:18px;color:#304c83;margin:24px 0 8px}.meta{color:#68738a;font-size:13px;border-bottom:1px solid #ddd;padding-bottom:16px;margin-bottom:20px}.content{line-height:1.6;white-space:pre-wrap}.item{padding:12px 0;border-bottom:1px solid #e5e7ed;line-height:1.55}.card-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.card{border:1px solid #cdd5e5;border-radius:10px;padding:18px;min-height:110px;break-inside:avoid}.card b{display:block;color:#304c83;margin-bottom:9px}.mind{display:flex;flex-wrap:wrap;gap:10px}.mind span{background:#eef0ff;border:1px solid #d8dafa;border-radius:20px;padding:10px 15px}.slide{min-height:360px;border:1px solid #dce0eb;border-radius:12px;padding:35px;margin:20px 0;page-break-after:always}.slide h2{font-size:28px;margin-top:0}.slide p{white-space:pre-wrap;line-height:1.6}@media print{body{background:white}.sheet{margin:0;box-shadow:none;max-width:none;padding:20mm}.no-print{display:none}}@media(max-width:600px){.sheet{margin:0;padding:25px 20px}.card-grid{grid-template-columns:1fr}}</style></head><body><main class="sheet">${body}${extra}</main></body></html>`;
  }
  function markdownToHTML(text) {
    const safe = escapeHTML(text);
    return safe.replace(/^### (.+)$/gm, '<h3>$1</h3>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/^[-*] (.+)$/gm, '<li>$1</li>')
      .replace(/(?:<li>.*<\/li>\n?)+/g, m => '<ul>' + m + '</ul>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }
  function collectFields(kind) {
    const data = {};
    (fields[kind] || []).forEach(([id,label]) => { const value = get(id); if (value) data[label] = value; });
    return data;
  }
  async function generate(kind) {
    const button=$('generateMaterial'),status=$('previewStatus'),download=$('downloadMaterial'),data=collectFields(kind);
    const title=get('titulo')||(kind==='planejamento'?'Planejamento de aulas':kind==='sequencia'?'Sequência didática':(toolOptions.find(x=>x[0]===kind)?.[1]||'Material pedagógico'));
    if(kind==='planejamento'&&(!get('ano')||!get('area')||!get('topicos')||!(Number(get('aulas'))>0))){status.textContent='Informe série, disciplina, quantidade de aulas e conteúdo.';return;}
    if(kind!=='planejamento'&&!Object.keys(data).length){status.textContent='Preencha ao menos o tema ou conteúdo.';return;}
    try{
      button.disabled=true;button.textContent='Gerando com IA...';status.textContent='Relacionando o conteúdo às referências e organizando as aulas...';download.disabled=true;
      if(kind==='planejamento'){
        data['Quantidade de aulas']=String(Math.min(40,Math.max(1,Number(get('aulas'))||1)));
        data['Referências curriculares disponíveis']=await plannerReferenceContext();
        data['Formato obrigatório da resposta']='Gere exatamente a quantidade de aulas solicitada. Responda em português, em Markdown, com cada aula em um bloco independente. Estrutura de cada bloco: ## Aula N — Título; **Habilidades:** código e descrição das habilidades curriculares mais pertinentes, escolhidas das referências fornecidas; **Conteúdos:** conteúdos específicos; **Matriz SAEB:** descritor relacionado somente se houver correspondência segura; **Revisa:** nome do material, série, bimestre, grupo, atividade e página somente quando esses dados existirem nas referências; **Metodologia:** etapas práticas detalhadas; **Avaliação:** critérios observáveis. Se não houver referência segura, escreva "Não localizado nas fontes disponíveis". Não invente códigos, descritores, páginas, grupos ou atividades. Distribua o conteúdo progressivamente. Não inclua introdução ou conclusão.';
      }
      const apiTypes={planejamento:'planejamento',sequencia:'sequência didática',avaliacao:'avaliação',atividade:'atividade',mapa:'mapa mental',flashcards:'flashcards',infografico:'infográfico',slides:'slides'};
      const response=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tipo:apiTypes[kind],dados:data})});
      const result=await response.json().catch(()=>({}));if(!response.ok||!result.success||!result.texto)throw new Error(result.error||'Não foi possível gerar o material.');
      const meta=[get('ano'),get('area'),get('bimestre')].filter(Boolean).join(' · ');
      let body;
      if(kind==='planejamento'){
        const blocks=result.texto.split(/(?=^##\\s*Aula\\s+\\d+)/gim).filter(x=>/^##\\s*Aula\\s+\\d+/im.test(x.trim()));
        if(blocks.length){const cards=blocks.map((block,n)=>'<section class="lesson-card"><div class="lesson-card-head"><b>'+escapeHTML('Aula '+(n+1))+'</b><button type="button" class="secondary-btn lesson-edit" data-edit-lesson="'+n+'">✏️ Editar</button></div><textarea class="lesson-editor" data-lesson-editor="'+n+'" hidden>'+escapeHTML(block.trim())+'</textarea><div class="lesson-content">'+markdownToHTML(block.trim())+'</div></section>').join('');body='<h1>'+escapeHTML(title)+'</h1><div class="meta">'+escapeHTML(meta)+'</div><div class="lesson-list">'+cards+'</div>';}
        else body='<h1>'+escapeHTML(title)+'</h1><div class="meta">'+escapeHTML(meta)+'</div><article class="content">'+markdownToHTML(result.texto)+'</article><p class="field-help">A IA não separou a resposta em blocos de aula. Tente gerar novamente.</p>';
      }else body='<h1>'+escapeHTML(title)+'</h1>'+(meta?'<div class="meta">'+escapeHTML(meta)+'</div>':'')+'<article class="content ai-content">'+markdownToHTML(result.texto)+'</article>';
      latestHTML=doc(title,body);const frame=$('materialPreview');frame.onload=()=>{const d=frame.contentDocument;if(!d)return;d.addEventListener('click',ev=>{const btn=ev.target.closest('[data-edit-lesson]');if(!btn)return;const n=btn.dataset.editLesson,area=d.querySelector('[data-lesson-editor="'+n+'"]'),content=area?.nextElementSibling;if(!area||!content)return;if(area.hidden){area.hidden=false;content.hidden=true;btn.textContent='Salvar edição';}else{content.innerHTML=markdownToHTML(area.value);area.hidden=true;content.hidden=false;btn.textContent='✏️ Editar';latestHTML='<!doctype html>'+d.documentElement.outerHTML;}});};frame.srcdoc=latestHTML;status.textContent='Material gerado. Revise as referências e edite cada aula antes de baixar.';download.disabled=false;
    }catch(error){status.textContent='Erro na geração: '+(error.message||'Verifique sua conexão e tente novamente.');}
    finally{button.disabled=false;button.textContent='Gerar material';}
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
