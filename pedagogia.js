(() => {
  let activeRoot = document;
  const $ = (id) => activeRoot.querySelector('#' + id);
  const AI_ENDPOINT = 'https://meu-assistente-ia.msantana2703.workers.dev/';
  const escapeHTML = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toolOptions = [
    ['planejamento','Planejamento de aula'],['sequencia','Sequência didática'],['avaliacao','Prova ou simulado'],
    ['atividade','Atividade para impressão'],['mapa','Mapa mental'],['flashcards','Flashcards'],['infografico','Infográfico'],['slides','Apresentação de slides']
  ];
  const fields = {
    planejamento: [['ano','Série / ano','select','6º ano|7º ano|8º ano|9º ano|1ª série do Ensino Médio|2ª série do Ensino Médio|3ª série do Ensino Médio'],['bimestre','Bimestre','select','1º Bimestre|2º Bimestre|3º Bimestre|4º Bimestre'],['aulas','Quantidade de aulas','number','15'],['topicos','Conteúdos','content-picker','Selecione um ou mais conteúdos'],['orientacoes','Orientações adicionais (opcional)','textarea','Ex.: priorizar atividades práticas e resolução de problemas']],
    sequencia: [['ano','Série / ano','text','Ex.: 7º ano'],['disciplina','Disciplina','text','Ex.: Matemática'],['topicos','Tema da sequência','text','Tema central'],['aulas','Quantidade de aulas','number','4'],['objetivos','Objetivos','textarea','Objetivos da sequência'],['metodologia','Etapas / atividades','textarea','Descreva as atividades em ordem'],['avaliacao','Avaliação','textarea','Como acompanhar a aprendizagem?']],
    avaliacao: [['titulo','Título da avaliação','text','Ex.: Avaliação de Matemática'],['ano','Série / ano','text','Ex.: 8º ano'],['disciplina','Disciplina','text','Matemática'],['topicos','Conteúdos avaliados','text','Conteúdos separados por vírgula'],['instrucoes','Instruções aos estudantes','textarea','Leia atentamente cada questão.'],['questoes','Questões','textarea','Digite cada questão, separando-as por uma linha em branco.'],['gabarito','Gabarito (opcional)','textarea','Respostas esperadas']],
    atividade: [['configuracao','Configuração da atividade','activity-config','']],
    mapa: [['titulo','Tema central','text','Ex.: Números racionais'],['subtopicos','Ramos e conceitos','textarea','Digite um conceito por linha.']],
    flashcards: [['titulo','Tema dos cartões','text','Ex.: Tabela periódica'],['cartoes','Cartões (frente | verso)','textarea','Um cartão por linha. Separe frente e verso com |']],
    infografico: [['titulo','Título do infográfico','text','Tema principal'],['subtitulo','Subtítulo','text','Uma frase explicativa'],['topicos','Informações principais','textarea','Um tópico por linha']],
    slides: [['titulo','Título da apresentação','text','Ex.: Introdução à proporcionalidade'],['ano','Série / ano','text','Ex.: 8º ano'],['slides','Conteúdo dos slides','textarea','Um slide por bloco. Use a primeira linha como título e as seguintes como conteúdo. Separe slides com uma linha contendo ---']]
  };
  const fieldHTML = ([id,label,type,placeholder]) => {
    const common = `id="f-${id}" name="${id}"`;
    if (type === 'select') return `<label class="field-label" for="f-${id}">${label}</label><select class="text-field" ${common}>${placeholder.split('|').map(v=>`<option>${escapeHTML(v)}</option>`).join('')}</select>`;
    if(type==='activity-config') return `<div class="activity-builder">
<section class="activity-section"><h3>1. Nível de ensino</h3><div class="activity-grid activity-levels">${['6º ano','7º ano','8º ano','9º ano','1ª série do Ensino Médio','2ª série do Ensino Médio','3ª série do Ensino Médio'].map((v,i)=>'<label class="activity-choice"><input type="radio" name="act-grade" value="'+v+'" '+(!i?'checked':'')+'><span>'+v+'</span></label>').join('')}</div></section>
<section class="activity-section"><h3>2. Formato e estilo</h3><label class="field-label">Tipo de material</label><div class="activity-grid activity-types">${['Ficha de atividades','Apostila visual','Infográfico','Atividade para colorir','Tirinhas e charges','Caça-palavras','Cruzadinha','Pontilhado para traçar','Flashcards','Diagrama científico','Tabela comparativa','Mapa mental','Jogo educativo','Pôster / cartaz','Matemática visual'].map((v,i)=>'<label class="activity-choice"><input type="radio" name="act-type" value="'+v+'" '+(!i?'checked':'')+'><span>'+v+'</span></label>').join('')}</div>
<label class="field-label">Estilo visual</label><div class="activity-grid activity-styles">${['Cartoon educacional','Clássico escolar','Ilustrativo científico','Colorido e lúdico','Preto e branco (econômico)','Futurista / tech','Mão desenhada'].map((v,i)=>'<label class="activity-choice"><input type="radio" name="act-style" value="'+v+'" '+(!i?'checked':'')+'><span>'+v+'</span></label>').join('')}</div>
<label class="field-label">Paleta de cores</label><div class="activity-grid activity-colors">${['Multicolorido','Preto e branco','Tons de azul','Tons de verde','Vermelho e rosa','Amarelo e laranja','Roxo e violeta','Tons pastéis'].map((v,i)=>'<label class="activity-choice"><input type="radio" name="act-colors" value="'+v+'" '+(!i?'checked':'')+'><span>'+v+'</span></label>').join('')}</div></section>
<section class="activity-section"><h3>3. Identificação e conteúdo</h3><div class="activity-controls activity-bottom-fields"><div><label class="field-label">Instituição</label><input class="text-field" id="act-school" value="Colegio estadual antensina alves santana"></div><div><label class="field-label">Professor(a)</label><input class="text-field" id="act-teacher" value="Marcos"></div></div><label class="field-label">Assunto / tema principal *</label><input class="text-field" id="act-topic" placeholder="Ex.: Operações com números racionais"><label class="field-label">Texto de referência (opcional)</label><textarea class="text-field tool-textarea" id="act-reference" placeholder="Cole um texto-base..."></textarea><label class="field-label">Objetivos de aprendizagem (opcional)</label><textarea class="text-field tool-textarea" id="act-objectives" placeholder="O que os alunos devem aprender?"></textarea>
<div class="activity-controls"><div><label class="field-label">Tipo de questões</label><label><input type="checkbox" id="act-objective" checked> Objetivas</label> <label><input type="checkbox" id="act-discursive"> Discursivas</label></div><div><label class="field-label">Dificuldade</label><select class="text-field" id="act-difficulty"><option>Fácil</option><option selected>Médio</option><option>Difícil</option><option>Progressiva</option></select></div><div><label class="field-label">Nº de questões</label><input class="text-field" type="number" id="act-count" min="1" max="30" value="10"></div></div>
<div class="activity-controls activity-bottom-fields"><div><label class="field-label">Código BNCC (opcional)</label><input class="text-field" id="act-bncc" placeholder="Ex.: EF07MA05"></div><div><label class="field-label">Instruções adicionais</label><input class="text-field" id="act-extra" placeholder="Detalhes extras"></div></div></section>
<section class="activity-section"><h3>4. Tamanho e impressão</h3><div class="activity-grid activity-paper">${['A4','A3','A5','A6 (flashcard)'].map((v,i)=>'<label class="activity-choice"><input type="radio" name="act-paper" value="'+v+'" '+(!i?'checked':'')+'><span>'+v+'</span></label>').join('')}</div></section></div>`;
    if (type === 'content-picker') return `<label class="field-label">${label}</label><label class="field-label planner-mode-label" for="plannerContentMode">Como deseja informar o conteúdo?</label><select class="text-field" id="plannerContentMode"><option value="lista">Selecionar conteúdos da lista</option><option value="manual">Digitar o conteúdo manualmente</option></select><div id="plannerContentPicker" class="planner-content-picker"><p class="planner-content-empty">Escolha a série e o bimestre para carregar os conteúdos disponíveis.</p></div><textarea class="text-field tool-textarea planner-custom-content" id="f-topicos-custom" placeholder="Digite o conteúdo que deseja trabalhar." style="display:none"></textarea>`;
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
  async function plannerContentOptions(grade,bimester,db){
    const g=normGrade(grade), b=normGrade(bimester);
    const revisa=(db.revisa_goias?.habilidades||[]).filter(x=>gradeMatches(x,grade)&&normGrade(x.bimestre)===b&&x.disciplina==='Matemática');
    if(revisa.length && g.includes('2') && b.includes('4')){
      return [
        'Perímetro de figuras planas',
        'Áreas de figuras planas (quadriláteros, triângulos e círculos)',
        'Características dos sólidos geométricos: prismas, pirâmides e corpos redondos',
        'Áreas totais e volumes de prismas, pirâmides e corpos redondos',
        'Faces, vértices e arestas de prismas e pirâmides',
        'Medidas de grandezas e conversões: comprimento, capacidade, massa, tempo e volume',
        'Capacidade de recipientes e equivalências entre litro e unidades cúbicas',
        'Circunferência e área do círculo',
        'Princípio de Cavalieri',
        'Polinômios associados a modelos geométricos',
        'Problemas com medidas de grandezas em situações cotidianas e comunitárias'
      ];
    }
    const imported=window.RevisaLibrary?await window.RevisaLibrary.getSkills({subject:'Matemática',bimester}):[];
    const matching=imported.filter(x=>gradeMatches({ano_serie:x.grade},grade));
    return [...new Set(matching.map(x=>String(x.description||'').trim()).filter(Boolean))];
  }
  async function renderPlannerContentPicker(){
    const host=$('plannerContentPicker'); if(!host)return;
    const manual=$('plannerContentMode')?.value==='manual';
    host.style.display=manual?'none':'grid';
    const custom=$('f-topicos-custom'); if(custom) custom.style.display=manual?'block':'none';
    if(manual) return;
    const grade=get('ano'), bimester=get('bimestre');
    if(!grade||!bimester){host.innerHTML='<p class="planner-content-empty">Escolha a série e o bimestre para carregar os conteúdos disponíveis.</p>';return;}
    try{
      const db=await loadCurriculum();
      const options=await plannerContentOptions(grade,bimester,db);
      if(!options.length){host.innerHTML='<p class="planner-content-empty">Ainda não há conteúdos do Revisa cadastrados para essa combinação. Importe o PDF correspondente na Biblioteca Revisa Goiás ou informe outro conteúdo abaixo.</p>';return;}
      host.innerHTML=options.map((value,i)=>'<label class="planner-content-option"><input type="checkbox" name="planner-content" value="'+escapeHTML(value)+'"><span>'+escapeHTML(value)+'</span></label>').join('');
    }catch(error){host.innerHTML='<p class="planner-content-empty">Não foi possível carregar os conteúdos. Você pode informar o tema manualmente abaixo.</p>';}
  }
  function updatePlannerSourceStatus(){
    const el=$('plannerSourceStatus'); if(!el) return;
    el.textContent=!get('ano')?'Escolha a série. As referências de Matemática serão relacionadas automaticamente ao conteúdo informado.':'Pronto para relacionar habilidades curriculares de Matemática e, quando houver material cadastrado, referências do Revisa Goiás.';
  }
  function rankReferences(items, topic, limit) {
    const stop=new Set(['para','com','sem','sobre','entre','dos','das','que','uma','uns','por','nas','nos','ano','serie','aula','aulas','de','da','do','e','ou','em','no','na','as','os','ao','aos','um','uma']);
    const terms=String(topic||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').match(/[a-z0-9]+/g)||[];
    const keywords=[...new Set(terms.filter(x=>x.length>2&&!stop.has(x)))];
    return items.map(item=>{
      const text=String(item.habilidade||item.objetivo_aprendizagem||item.description||'').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
      const code=String(item.codigo||item.code||'').toLowerCase();
      let score=keywords.reduce((n,k)=>n+(text.includes(k)?(k.length>5?3:2):0),0);
      if(keywords.length && keywords.every(k=>text.includes(k))) score+=5;
      if(keywords.some(k=>code.includes(k))) score+=1;
      return {item,score};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.item);
  }
  async function plannerReferenceContext(){
    const grade=get('ano'), topic=[...activeRoot.querySelectorAll('[name="planner-content"]:checked')].map(x=>x.value).concat($('f-topicos-custom')?.value?.trim()||'').join(' ');
    const db=await loadCurriculum();
    const all=[...(db.curriculo.ensino_fundamental||[]).filter(x=>gradeMatches(x,grade)),...(db.curriculo.ensino_medio_habilidades_bncc||[]).filter(x=>gradeMatches(x,grade)),...(db.curriculo.ensino_medio_objetivos_goias||[]).filter(x=>gradeMatches(x,grade))];
    const records=rankReferences(all,topic,4);
    const allRevisa=window.RevisaLibrary?await window.RevisaLibrary.getSkills({grade,subject:'Matemática',bimester:get('bimestre')}):[];
    const revisa=rankReferences(allRevisa.map(x=>({codigo:x.code,habilidade:x.description,pagina_pdf:x.page,material:x.material,ano_serie:x.grade,bimestre:x.bimester,origem:'Revisa Goiás'})),topic,2);
    return {curriculum:records.map(x=>({codigo:x.codigo,descricao:String(x.habilidade||x.objetivo_aprendizagem||'').slice(0,260),origem:x.origem,ano_serie:x.ano_serie,status_revisao:x.status_revisao,pagina_pdf:x.pagina_pdf})),revisa:revisa.map(x=>({codigo:x.codigo,descricao:String(x.habilidade||'').slice(0,260),pagina_pdf:x.pagina_pdf,material:x.material,ano_serie:x.ano_serie,bimestre:x.bimestre})),note:'Referências filtradas automaticamente por série e proximidade com o tema. Banco curricular em revisão. Use somente os itens fornecidos; não invente códigos, descritores, páginas, grupos ou atividades.'};
  }
  const pageIntro = (title, desc) => `<div class="page-intro"><div class="eyebrow">CRIAÇÃO PEDAGÓGICA</div><h1>${title}</h1><p>${desc}</p></div>`;
  function mount(id, title, desc, defaultKind) {
    const el = document.getElementById(id); if (!el) return;
    activeRoot = el;
    el.innerHTML = (id==='page-materiais' ? '' : pageIntro(title,desc)) + `<div class="creator-layout"><div class="creator-form"><div class="creator-form-head"><span class="module-symbol lilac-bg">✦</span><div><h2>Configurar material</h2><p>Informe os dados básicos. A IA elaborará o material completo para você revisar.</p></div></div><label class="field-label" for="toolType">Tipo de material</label><select class="text-field" id="toolType">${toolOptions.map(([v,l])=>`<option value="${v}" ${v===defaultKind?'selected':''}>${l}</option>`).join('')}</select><div id="toolFields"></div><button class="primary-btn" id="generateMaterial">Gerar material</button><p class="field-help">A geração é feita por IA. Confira habilidades, datas e informações antes de utilizar.</p></div><div class="creator-preview"><div class="preview-head"><div><h2>Pré-visualização</h2><p id="previewStatus">Seu material aparecerá aqui.</p></div><div class="preview-actions"><button class="secondary-btn" id="restorePlanner" type="button" hidden>Retomar último planejamento</button><button class="secondary-btn" id="downloadMaterial" disabled>Imprimir / Salvar PDF</button></div></div><iframe id="materialPreview" title="Pré-visualização do material" sandbox="allow-same-origin allow-modals"></iframe></div></div>`;
    const type = $("toolType");
    const renderFields = () => { activeRoot=el; const isPlan=type.value==='planejamento'; $("toolFields").innerHTML = (fields[type.value] || []).map(fieldHTML).join('') + (isPlan ? '<div id="plannerSourceStatus" class="planner-source-status">As referências curriculares serão relacionadas automaticamente ao gerar o planejamento.</div>' : ''); if(isPlan){ ['f-ano','f-bimestre'].forEach(id => $(id)?.addEventListener('change', () => { activeRoot=el; updatePlannerSourceStatus(); renderPlannerContentPicker(); updateRestoreButton(); })); $('plannerContentMode')?.addEventListener('change', () => { activeRoot=el; renderPlannerContentPicker(); }); updatePlannerSourceStatus(); renderPlannerContentPicker(); updateRestoreButton(); } };
    type.addEventListener('change', () => { activeRoot=el; renderFields(); }); renderFields();
    $("generateMaterial").addEventListener('click', () => { activeRoot=el; generate(type.value); }); $("restorePlanner")?.addEventListener('click', () => { activeRoot=el; restorePlanner(); });
  }
  let latestHTML = '';
  const plannerStorageKey=grade=>'meu-assistente-planejamento-'+encodeURIComponent(grade||'sem-serie');
  function readSavedPlanner(grade){try{return JSON.parse(localStorage.getItem(plannerStorageKey(grade))||'null');}catch{return null;}}
  function writeSavedPlanner(record){try{localStorage.setItem(plannerStorageKey(record.grade),JSON.stringify(record));}catch(error){console.warn('Falha ao salvar planejamento localmente.',error);}}
  function updateRestoreButton(){const btn=$('restorePlanner');if(!btn)return;const saved=readSavedPlanner(get('ano'));btn.hidden=!saved;btn.textContent=saved?'Retomar último planejamento ('+(saved.completed?.length||0)+' concluídas)':'Retomar último planejamento';}
  function restorePlanner(){const saved=readSavedPlanner(get('ano'));if(!saved?.html)return;latestHTML=saved.html;$('materialPreview').srcdoc=latestHTML;$('previewStatus').textContent='Último planejamento recuperado.';$('downloadMaterial').disabled=false;}
  function savePlannerProgress(){const d=$('materialPreview')?.contentDocument;if(!d)return;const grade=get('ano');const saved=readSavedPlanner(grade)||{grade,completed:[]};saved.html='<!doctype html>'+d.documentElement.outerHTML;saved.completed=[...d.querySelectorAll('[data-complete-lesson="true"][data-completed="true"]')].map(el=>Number(el.dataset.lessonIndex));if(saved.lessons)saved.lessons=saved.lessons.map((lesson,i)=>({...lesson,completed:saved.completed.includes(i)}));saved.updatedAt=new Date().toISOString();writeSavedPlanner(saved);updateRestoreButton();}
  function get(id) { return $(`f-${id}`)?.value?.trim() || ''; }
  function doc(title, body, extra='') {
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(title)}</title><style>*{box-sizing:border-box}body{font:16px Arial,sans-serif;color:#202437;margin:0;background:#f2f3f8}.sheet{max-width:900px;margin:24px auto;background:white;padding:42px 48px;min-height:90vh;box-shadow:0 3px 20px #0001}h1{font-size:27px;color:#304c83;margin:0 0 8px}h2{font-size:18px;color:#304c83;margin:24px 0 8px}.meta{color:#68738a;font-size:13px;border-bottom:1px solid #ddd;padding-bottom:16px;margin-bottom:20px}.content{line-height:1.6;white-space:pre-wrap}.item{padding:12px 0;border-bottom:1px solid #e5e7ed;line-height:1.55}.card-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}.card{border:1px solid #cdd5e5;border-radius:10px;padding:18px;min-height:110px;break-inside:avoid}.card b{display:block;color:#304c83;margin-bottom:9px}.mind{display:flex;flex-wrap:wrap;gap:10px}.mind span{background:#eef0ff;border:1px solid #d8dafa;border-radius:20px;padding:10px 15px}.slide{min-height:360px;border:1px solid #dce0eb;border-radius:12px;padding:35px;margin:20px 0;page-break-after:always}.slide h2{font-size:28px;margin-top:0}.slide p{white-space:pre-wrap;line-height:1.6}.lesson-card{border:1px solid #dce1eb;border-radius:10px;padding:16px;margin:14px 0;break-inside:avoid}.lesson-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.lesson-card-head button{border:1px solid #d9ddeb;border-radius:7px;background:#fff;padding:7px 9px;font-size:12px;cursor:pointer}.lesson-editor{width:100%;min-height:150px;margin-top:12px;padding:10px;border:1px solid #d9ddeb;border-radius:8px}.lesson-content{line-height:1.55}.lesson-card h2{margin-top:12px}@media print{body{background:white}.sheet{margin:0;box-shadow:none;max-width:none;padding:20mm}.no-print{display:none}}@media(max-width:600px){.sheet{margin:0;padding:25px 20px}.card-grid{grid-template-columns:1fr}}</style></head><body><main class="sheet">${body}${extra}</main></body></html>`;
  }
  function markdownToHTML(text) {
    const lines=escapeHTML(text).replace(/\r/g,'').split('\n');
    const out=[]; let list=[];
    const inline=value=>value.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*(.*?)\*/g,'<em>$1</em>');
    const flush=()=>{if(list.length){out.push('<ul>'+list.map(x=>'<li>'+x+'</li>').join('')+'</ul>');list=[];}};
    for(const raw of lines){
      const line=raw.trim();
      if(!line){flush();continue;}
      const item=line.match(/^[-*]\s+(.+)$/);
      if(item){list.push(inline(item[1]));continue;}
      flush();
      const heading=line.match(/^(#{1,3})\s+(.+)$/);
      if(heading){const level=heading[1].length;out.push('<h'+level+'>'+inline(heading[2])+'</h'+level+'>');continue;}
      out.push('<p>'+inline(line)+'</p>');
    }
    flush();
    return out.join('');
  }
  function buildActivityPrompt(data) {
    const template = `Atue como designer instrucional e especialista em materiais didáticos de Matemática. Crie uma atividade visual completa, adequada para impressão, seguindo rigorosamente as configurações e regras abaixo.

CONFIGURAÇÕES ESCOLHIDAS
- Instituição: {{INSTITUICAO}}
- Professor(a): {{PROFESSOR}}
- Nível de ensino: {{NIVEL}}
- Disciplina: Matemática
- Tipo de material: {{MATERIAL}}
- Tema: {{TEMA}}
- Estilo visual: {{ESTILO}}
- Paleta de cores: {{CORES}}
- Formato do papel: {{PAPEL}}
- Orientação: {{ORIENTACAO}}
- Quantidade de questões/itens: {{QUANTIDADE}}
- Tipos de questão: {{TIPOS}}
- Dificuldade: {{DIFICULDADE}}
- Objetivos: {{OBJETIVOS}}
- Texto de referência: {{REFERENCIA}}
- Código BNCC informado: {{BNCC}}
- Instruções adicionais: {{EXTRAS}}

REGRAS PEDAGÓGICAS FIXAS
1. Produza conteúdo exclusivamente de Matemática e estritamente relacionado ao tema informado.
2. Ajuste linguagem, exemplos, complexidade e pré-requisitos ao nível de ensino selecionado.
3. Elabore todas as questões. Nunca peça ao professor para digitar enunciados.
4. Respeite exatamente a quantidade solicitada e os tipos de questão selecionados.
5. Cada enunciado deve apresentar um comando claro antes das alternativas. Não deixe símbolos ou operações soltos.
6. Quando houver múltipla escolha, escreva alternativas completas, identificadas por A, B, C e D (ou E quando necessário), sem opções vazias, abreviadas ou com reticências. Garanta uma única resposta correta, salvo instrução diferente.
7. Não inclua conteúdos de outros temas, disciplinas ou tópicos não solicitados. Não inclua frações, porcentagens ou operações se não fizerem parte do tema.
8. Em atividades de associação, apresente as duas colunas próximas, alinhadas e sem linhas de ligação preenchidas. Deixe a associação para o estudante.
9. Deixe espaços de resposta realmente vazios. Não marque alternativas nem resolva as atividades para o aluno.
10. Confira a coerência entre enunciados, figuras, quantidades e respostas. Conte os elementos ilustrados quando houver contagem.
11. Revise ortografia, acentuação, cálculos, alternativas e gabarito antes de concluir.
12. Inclua gabarito separado ao final do material, claramente identificado como "Gabarito do professor", sem misturá-lo à folha do estudante.

DIREÇÃO DE ARTE E DIAGRAMAÇÃO
- Crie uma folha didática com aparência profissional, clara e visualmente atraente, inspirada em materiais editoriais de educação, sem copiar marcas ou layouts proprietários.
- Aplique de verdade o estilo visual e a paleta escolhidos. Não apenas mencione essas escolhas no texto.
- Use ilustrações pertinentes ao tema, integradas aos exercícios; não use imagens decorativas sem função pedagógica.
- Organize os exercícios em blocos numerados, com hierarquia visual, margens seguras e espaços adequados para escrita.
- Cabeçalho: escreva o nome da instituição exatamente como informado, seguido de "PROFESSOR(A): {{PROFESSOR}}". Inclua campos em branco para nome do(a) aluno(a), data e turma.
- Inclua título curto e atrativo, introdução breve, atividades e um desafio final quando couber ao tipo de material.
- Rodapé: inclua uma dica pedagógica curta relacionada ao tema, quando apropriado.
- Não invente brasões, selos, escudos, logotipos ou assinaturas.
- Respeite o tamanho e a orientação do papel. Todos os elementos devem permanecer dentro da área segura de impressão, com margem mínima de 1,5 cm.
- Priorize legibilidade. Evite fontes minúsculas, excesso de informação e elementos cortados.
- Não use lorem ipsum, marcas d'água ou texto fictício.

SAÍDA SOLICITADA
Crie o material completo em português brasileiro. Estruture a resposta para que o sistema possa diagramar o conteúdo em uma folha pronta para impressão. Separe claramente o conteúdo do estudante e o gabarito do professor. Não explique o processo de criação.

Se alguma informação opcional não foi fornecida, não a invente. Use as instruções adicionais do professor como prioridade, desde que não contrariem as regras pedagógicas essenciais.`;
    const values = {
      INSTITUICAO: data['Instituição'] || 'Não informada',
      PROFESSOR: data['Professor(a)'] || 'Não informado',
      NIVEL: data['Nível de ensino'] || 'Não informado',
      MATERIAL: data['Tipo de material'] || 'Ficha de atividades',
      TEMA: data['Assunto / tema'] || 'Não informado',
      ESTILO: data['Estilo visual'] || 'Clássico escolar',
      CORES: data['Paleta de cores'] || 'Multicolorido',
      PAPEL: data['Formato de papel'] || 'A4',
      ORIENTACAO: data['Orientação'] || 'Retrato',
      QUANTIDADE: data['Quantidade de questões'] || '10',
      TIPOS: [data['Questões objetivas']==='Sim'?'Objetivas':'',data['Questões discursivas']==='Sim'?'Discursivas':''].filter(Boolean).join(' e ') || 'Variadas conforme o material',
      DIFICULDADE: data['Dificuldade'] || 'Médio',
      OBJETIVOS: data['Objetivos de aprendizagem'] || 'Definir a partir do tema e do nível',
      REFERENCIA: data['Texto de referência'] || 'Nenhum texto fornecido',
      BNCC: data['Código BNCC'] || 'Não informado',
      EXTRAS: data['Instruções adicionais'] || 'Nenhuma'
    };
    return template.replace(/\\{\\{([A-Z_]+)\\}\\}/g,(_,key)=>String(values[key]??''));
  }

  function collectFields(kind) {
    const data={};
    if(kind==='atividade'){
      const val=n=>activeRoot.querySelector('[name="'+n+'"]:checked')?.value||'';
      Object.assign(data,{'Instituição':$('act-school')?.value?.trim()||'Colegio estadual antensina alves santana','Professor(a)':$('act-teacher')?.value?.trim()||'Marcos','Nível de ensino':val('act-grade'),'Tipo de material':val('act-type'),'Estilo visual':val('act-style'),'Paleta de cores':val('act-colors'),'Assunto / tema':$('act-topic')?.value?.trim()||'','Texto de referência':$('act-reference')?.value?.trim()||'','Objetivos de aprendizagem':$('act-objectives')?.value?.trim()||'','Questões objetivas':$('act-objective')?.checked?'Sim':'Não','Questões discursivas':$('act-discursive')?.checked?'Sim':'Não','Dificuldade':$('act-difficulty')?.value||'Médio','Quantidade de questões':$('act-count')?.value||'10','Código BNCC':$('act-bncc')?.value?.trim()||'','Instruções adicionais':$('act-extra')?.value?.trim()||'','Formato de papel':val('act-paper'),'Orientação':'Retrato'});return data;
    }
    (fields[kind]||[]).forEach(([id,label])=>{let value=get(id);if(kind==='planejamento'&&id==='topicos'){if($('plannerContentMode')?.value==='manual')value=$('f-topicos-custom')?.value?.trim()||'';else value=[...activeRoot.querySelectorAll('[name="planner-content"]:checked')].map(x=>x.value).join('; ');}if(value)data[label]=value;});
    return data;
  }
  async function generate(kind) {
    const elForFrame=activeRoot;
    const button=$('generateMaterial'),status=$('previewStatus'),download=$('downloadMaterial'),data=collectFields(kind);
    const title=get('titulo')||(kind==='planejamento'?'Planejamento de aulas':kind==='sequencia'?'Sequência didática':(toolOptions.find(x=>x[0]===kind)?.[1]||'Material pedagógico'));
    if(kind==='planejamento'&&(!get('ano')||!data['Conteúdos']||!(Number(get('aulas'))>0))){status.textContent='Confira a série, a quantidade de aulas e selecione pelo menos um conteúdo ou digite o tema.';return;}
    if(kind!=='planejamento'&&!Object.keys(data).length){status.textContent='Preencha ao menos o tema ou conteúdo.';return;}
    try{
      button.disabled=true;button.textContent='Gerando com IA...';status.textContent='Relacionando o conteúdo às referências e organizando as aulas...';download.disabled=true;
      if(kind==='atividade'){
        if(!data['Assunto / tema']) throw new Error('Informe o assunto ou tema principal.');
        if(data['Questões objetivas']==='Não'&&data['Questões discursivas']==='Não') throw new Error('Selecione questões objetivas, discursivas ou ambas.');
        data['Prompt-base preenchido']=buildActivityPrompt(data);
        data['Formato obrigatório da resposta']='Siga integralmente o campo "Prompt-base preenchido". Gere o conteúdo da atividade de forma estruturada, clara e pronta para a etapa de diagramação. Não ignore nenhuma configuração selecionada.';
      }
      if(kind==='planejamento'){
        data['Quantidade de aulas']=String(Math.min(40,Math.max(1,Number(get('aulas'))||1)));
        const previous=readSavedPlanner(get('ano'));if(previous?.lessons?.some(x=>x.completed)){data['Continuidade do planejamento anterior']='Aulas efetivamente ministradas e marcadas como concluídas: '+previous.lessons.filter(x=>x.completed).map(x=>x.title).join('; ')+'. Não repita esses conteúdos. Continue a sequência a partir do próximo conteúdo, respeitando o tema e o bimestre informados agora.';}data['Referências curriculares disponíveis']=await plannerReferenceContext();
        data['Formato obrigatório da resposta']='Gere exatamente a quantidade de aulas solicitada. Responda em português, em Markdown, com cada aula em um bloco independente. PADRÃO PEDAGÓGICO OBRIGATÓRIO: o planejamento deve ser simples, realista e de baixa preparação. Considere uma sala de aula comum e recursos básicos: quadro, giz ou pincel, caderno, livro didático quando disponível e explicação oral do professor. Não pressuponha que o professor tenha materiais extras. NÃO proponha por padrão impressão de fichas, cartolinas, materiais de papelaria, jogos com peças, experimentos, laboratórios, computadores, celulares, internet, projetor, vídeos, aplicativos, plataformas, visitas, convidados ou materiais que precisem ser comprados/preparados. NÃO transforme toda aula em trabalho em grupo, projeto, dinâmica ou competição. Use principalmente explicação objetiva no quadro, exemplos resolvidos pelo professor, resolução individual de exercícios no caderno, perguntas orais e correção comentada. Proponha trabalho em duplas/grupos, jogos, atividades práticas especiais ou recursos digitais somente quando o professor pedir expressamente nas orientações adicionais ou quando forem indispensáveis ao conteúdo; se forem indispensáveis, explique uma alternativa simples com recursos básicos. Metodologia de cada aula: descreva de 2 a 4 etapas claras, executáveis e coerentes com o conteúdo, sem atividades genéricas ou recursos inventados. As orientações adicionais do professor, quando preenchidas, prevalecem sobre este padrão. Estrutura de cada bloco: ## Aula N — Título; **Habilidades:** código e descrição das habilidades curriculares mais pertinentes, escolhidas das referências fornecidas; **Conteúdos:** conteúdos específicos; **Matriz SAEB:** descritor relacionado somente se houver correspondência segura; **Revisa:** nome do material, série, bimestre, grupo, atividade e página somente quando esses dados existirem nas referências; **Metodologia:** etapas práticas detalhadas e simples; **Avaliação:** verificação por participação, respostas orais, resolução no caderno e correção comentada, conforme o objetivo da aula. Se não houver referência segura, escreva "Não localizado nas fontes disponíveis". Não invente códigos, descritores, páginas, grupos ou atividades. Distribua o conteúdo progressivamente. Não inclua introdução ou conclusão.';
      }
      const apiTypes={planejamento:'planejamento',sequencia:'sequência didática',avaliacao:'avaliação',atividade:'atividade',mapa:'mapa mental',flashcards:'flashcards',infografico:'infográfico',slides:'slides'};
      let requestData={tipo:apiTypes[kind],dados:data};
      let requestBody=JSON.stringify(requestData);
      if(kind==='planejamento'){
        const byteLength=value=>new TextEncoder().encode(value).length;
        while(byteLength(requestBody)>5000 && (data['Referências curriculares disponíveis'].curriculum.length||data['Referências curriculares disponíveis'].revisa.length)){
          const refs=data['Referências curriculares disponíveis'];
          if(refs.curriculum.length>=refs.revisa.length && refs.curriculum.length) refs.curriculum.pop();
          else if(refs.revisa.length) refs.revisa.pop();
          requestBody=JSON.stringify(requestData);
        }
        if(byteLength(requestBody)>5000) throw new Error('Os campos preenchidos ainda ultrapassam o limite de envio. Reduza as orientações adicionais ou o texto do conteúdo.');
      }
      let response,result,lastError;
      for(let attempt=0;attempt<3;attempt++){
        try{
          response=await fetch(AI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:requestBody});
          result=await response.json().catch(()=>({}));
          if(response.ok&&result.success&&result.texto) break;
          lastError=result.error||result.message||('Falha HTTP '+response.status);
          const temporary=response.status===429||response.status>=500||/high demand|overload|temporar|try again later|503|502|504/i.test(lastError);
          if(!temporary||attempt===2) throw new Error(lastError);
        }catch(err){
          lastError=err.message||'Falha de conexão';
          const temporary=/high demand|overload|temporar|try again later|503|502|504|failed to fetch|network/i.test(lastError);
          if(!temporary||attempt===2) throw new Error(lastError);
        }
        status.textContent='O serviço de IA está ocupado. Tentativa automática '+(attempt+2)+' de 3...';
        await new Promise(resolve=>setTimeout(resolve,1800*(attempt+1)));
      }
      if(!result?.success||!result?.texto) throw new Error(lastError||'Não foi possível gerar o material.');
      const meta=[get('ano'),kind==='planejamento'?'Matemática':'',get('bimestre')].filter(Boolean).join(' · ');
      let body;
      if(kind==='planejamento'){
        const blocks=result.texto.split(/(?=^##\s*Aula\s+\d+)/gim).filter(x=>/^##\s*Aula\s+\d+/im.test(x.trim()));
        if(blocks.length){const cards=blocks.map((block,n)=>'<section class="lesson-card"><div class="lesson-card-head"><b>'+escapeHTML('Aula '+(n+1))+'</b><button type="button" class="secondary-btn lesson-complete" data-complete-lesson="true" data-lesson-index="'+n+'">Marcar como concluída</button><button type="button" class="secondary-btn lesson-edit" data-edit-lesson="'+n+'">✏️ Editar</button></div><textarea class="lesson-editor" data-lesson-editor="'+n+'" hidden>'+escapeHTML(block.trim())+'</textarea><div class="lesson-content">'+markdownToHTML(block.trim())+'</div></section>').join('');body='<h1>'+escapeHTML(title)+'</h1><div class="meta">'+escapeHTML(meta)+'</div><div class="lesson-list">'+cards+'</div>';}
        else body='<h1>'+escapeHTML(title)+'</h1><div class="meta">'+escapeHTML(meta)+'</div><article class="content">'+markdownToHTML(result.texto)+'</article><p class="field-help">A IA não separou a resposta em blocos de aula. Tente gerar novamente.</p>';
      }else body='<h1>'+escapeHTML(title)+'</h1>'+(meta?'<div class="meta">'+escapeHTML(meta)+'</div>':'')+'<article class="content ai-content">'+markdownToHTML(result.texto)+'</article>';
      latestHTML=doc(title,body);
      const paper=kind==='atividade'?(data['Formato de papel']||'A4'):'A4';
      const paperSize=({'A3':'297mm 420mm','A4':'210mm 297mm','A5':'148mm 210mm','A6 (flashcard)':'105mm 148mm'})[paper]||'210mm 297mm';
      if(kind==='atividade'){
        const palettes={
          'Multicolorido':['#7654c8','#f0eaff','#e5dcff','#33264f'],
          'Preto e branco':['#222222','#ffffff','#eeeeee','#111111'],
          'Tons de azul':['#2563a6','#edf5ff','#d8e9ff','#173b62'],
          'Tons de verde':['#287a55','#edf8f1','#d8efe1','#174c36'],
          'Vermelho e rosa':['#bd456c','#fff0f4','#f8dce6','#74263f'],
          'Amarelo e laranja':['#bd681d','#fff6e8','#ffe6c7','#713b12'],
          'Roxo e violeta':['#7041a6','#f5efff','#e7dafa','#45256b'],
          'Tons pastéis':['#8871a8','#fbf4fa','#f0e5f3','#574363']
        };
        const [accent,soft,line,ink]=palettes[data['Paleta de cores']]||palettes['Multicolorido'];
        const visual={
          'Cartoon educacional':'.sheet{border-top:9px solid var(--accent)}h1{border:2px solid var(--accent);border-radius:16px;padding:12px 16px;background:var(--soft)}h2{border-radius:10px;background:var(--soft);padding:7px 10px}p,li{line-height:1.65}.content h2{border-left:6px solid var(--accent)}',
          'Clássico escolar':'.sheet{font-family:Georgia,serif}h1,h2{font-family:Georgia,serif;border-bottom:2px solid var(--accent);padding-bottom:7px}.content{font-size:15px;line-height:1.75}',
          'Ilustrativo científico':'.sheet{border-top:5px solid var(--accent)}h1{letter-spacing:.3px}h2{border-left:5px solid var(--accent);background:var(--soft);padding:8px 10px}.content p{padding:5px 0;border-bottom:1px solid var(--line)}',
          'Colorido e lúdico':'h1{background:var(--soft);border-radius:12px;padding:14px}h2{color:var(--accent);background:var(--soft);padding:8px 10px;border-radius:9px}.content li{margin:7px 0}',
          'Preto e branco (econômico)':'*{color:#111!important;background-color:transparent!important;box-shadow:none!important}.sheet{border:1px solid #222}h1,h2{border-bottom:2px solid #222;padding-bottom:6px}.content p{line-height:1.7}',
          'Futurista / tech':'.sheet{border-top:5px solid var(--accent)}h1{letter-spacing:1px;text-transform:uppercase;border-bottom:2px solid var(--accent);padding-bottom:10px}h2{border-left:4px solid var(--accent);padding:7px 10px;background:var(--soft);font-family:Arial,sans-serif}',
          'Mão desenhada':'.sheet{border:2px dashed var(--accent);border-radius:8px}h1,h2{border-bottom:2px dashed var(--accent);padding-bottom:7px}.content li{margin:8px 0}'
        };
        const chosenStyle=visual[data['Estilo visual']]||visual['Cartoon educacional'];
        const themeCSS=':root{--accent:'+accent+';--soft:'+soft+';--line:'+line+';--ink:'+ink+'}body{color:var(--ink)}h1,h2,.card b{color:var(--accent)}.meta{border-color:var(--line)}.content h2{color:var(--accent)}.content ul{padding-left:24px}.content li{padding:3px 0}'+chosenStyle;
        latestHTML=latestHTML.replace('</style>',themeCSS+' </style>');
      }
      latestHTML=latestHTML.replace('</style>','@page{size:'+paperSize+';margin:12mm} @media print{.sheet{max-width:none;min-height:0;margin:0;padding:0;box-shadow:none}body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.lesson-card,.card,.item{break-inside:avoid}} </style>');const frame=$('materialPreview');frame.onload=()=>{activeRoot=elForFrame;const d=frame.contentDocument;if(!d)return;d.addEventListener('click',ev=>{const done=ev.target.closest('[data-complete-lesson]');if(done){const complete=done.dataset.completed!=='true';done.dataset.completed=String(complete);done.textContent=complete?'✓ Concluída':'Marcar como concluída';done.style.background=complete?'#e8f5ec':'';done.style.color=complete?'#287344':'';savePlannerProgress();return;}const btn=ev.target.closest('[data-edit-lesson]');if(!btn)return;const n=btn.dataset.editLesson,area=d.querySelector('[data-lesson-editor="'+n+'"]'),content=area?.nextElementSibling;if(!area||!content)return;if(area.hidden){area.hidden=false;content.hidden=true;btn.textContent='Salvar edição';}else{content.innerHTML=markdownToHTML(area.value);area.hidden=true;content.hidden=false;btn.textContent='✏️ Editar';latestHTML='<!doctype html>'+d.documentElement.outerHTML;savePlannerProgress();}});};frame.srcdoc=latestHTML;status.textContent='Material gerado. Marque as aulas conforme forem ministradas.';download.disabled=false;if(kind==='planejamento'){const lessons=blocks.map((block,n)=>({title:(block.match(/^##\s*(.+)$/m)||[])[1]||'Aula '+(n+1),completed:false}));writeSavedPlanner({grade:get('ano'),bimester:get('bimestre'),topics:data['Conteúdos'],title,html:latestHTML,lessons,completed:[],updatedAt:new Date().toISOString()});updateRestoreButton();}
    }catch(error){status.textContent='Erro na geração: '+(error.message||'Verifique sua conexão e tente novamente.');}
    finally{button.disabled=false;button.textContent='Gerar material';}
  }
  document.addEventListener('click', e => {
    if(e.target?.id==='downloadMaterial' && latestHTML){
      const frame=activeRoot.querySelector('#materialPreview');
      if(!frame?.contentWindow){const status=activeRoot.querySelector('#previewStatus');if(status)status.textContent='A pré-visualização ainda está carregando. Tente novamente.';return;}
      frame.contentWindow.focus();
      frame.contentWindow.print();
    }
  });
  mount('page-planejamento','Planejamentos','Configure planos de aula e sequências didáticas.','planejamento');
  mount('page-avaliacoes','Avaliações','Monte provas, simulados e atividades para impressão.','avaliacao');
  mount('page-materiais','Materiais didáticos','Crie materiais de síntese e apoio para suas aulas.','atividade');
})();
