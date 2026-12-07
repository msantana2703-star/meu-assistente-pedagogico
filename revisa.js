/* Biblioteca Revisa Goiás: importa PDFs, extrai códigos/descrições e páginas localmente. */
(() => {
  const $ = id => document.getElementById(id);
  const DB_NAME = 'assistente-pedagogico-revisa';
  const STORE = 'materials';
  let dbPromise;
  const openDB = () => dbPromise ||= new Promise((resolve,reject) => {
    const req = indexedDB.open(DB_NAME,1);
    req.onupgradeneeded = () => { const db=req.result; if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE,{keyPath:'id'}); };
    req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
  });
  async function allMaterials(){const db=await openDB();return new Promise((resolve,reject)=>{const r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
  async function saveMaterial(item){const db=await openDB();return new Promise((resolve,reject)=>{const r=db.transaction(STORE,'readwrite').objectStore(STORE).put(item);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);});}
  async function deleteMaterial(id){const db=await openDB();return new Promise((resolve,reject)=>{const r=db.transaction(STORE,'readwrite').objectStore(STORE).delete(id);r.onsuccess=()=>resolve();r.onerror=()=>reject(r.error);});}
  const norm = s => String(s||'').replace(/\s+/g,' ').trim();
  const escapeHTML = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function setStatus(msg,type=''){const el=$('revisaImportStatus');if(el){el.textContent=msg;el.className=`revisa-status ${type}`;}}
  function parseSkills(text,page,meta){
    const regex=/\(?((?:GO-EM[A-Z]{2,5}\d{2,3}[A-Z]?)|(?:(?:EF|EM|EI)\d{2}[A-Z]{2,5}\d{1,3}[A-Z]?(?:-[A-Z])?))\)?/g;
    const matches=[...text.matchAll(regex)]; const found=[];
    for(let i=0;i<matches.length;i++){
      const m=matches[i], code=m[1].replace(/[.,;:]$/,'');
      let start=m.index+m[0].length, end=i+1<matches.length?matches[i+1].index:Math.min(text.length,start+650);
      let desc=norm(text.slice(start,end)).replace(/^[-–—:*•\s]+/,'').replace(/\s*[•▪]\s*/g,' ');
      desc=desc.replace(/^(?:\*\s*)?/,'').slice(0,650);
      if(desc.length<18) continue;
      if(/^(?:H\d+|Competência|Questão|Atividade)/i.test(desc)) continue;
      found.push({id:`${meta.id}-${page}-${code}-${i}`,code,description:desc,page,year:meta.year,bimester:meta.bimester,grade:meta.grade,subject:meta.subject,material:meta.name,confirmed:false});
    }
    return found;
  }
  async function extractPDF(file,meta){
    if(!window.pdfjsLib) throw new Error('O leitor de PDF não carregou. Conecte-se à internet e tente novamente.');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;
    const skills=[];
    for(let n=1;n<=pdf.numPages;n++){
      const page=await pdf.getPage(n), content=await page.getTextContent();
      const text=content.items.map(x=>x.str).join(' ');
      skills.push(...parseSkills(text,n,meta));
      if(n%10===0) setStatus(`Lendo o PDF: página ${n} de ${pdf.numPages}...`);
    }
    const unique=new Map();skills.forEach(s=>{const key=`${s.page}|${s.code}|${s.description.slice(0,90)}`;if(!unique.has(key))unique.set(key,s);});
    return {pages:pdf.numPages,skills:[...unique.values()]};
  }
  function currentFilters(){return {grade:$('revisaFilterGrade')?.value||'',subject:$('revisaFilterSubject')?.value||'',bimester:$('revisaFilterBimester')?.value||''};}
  async function renderMaterials(){const materials=await allMaterials();$('revisaCount').textContent=materials.length?`${materials.length} material(is) cadastrado(s)`:'Nenhum material importado.';
    $('revisaMaterials').innerHTML=materials.length?materials.map(m=>`<div class="revisa-material"><b>${escapeHTML(m.name)}</b><small>${escapeHTML(m.grade)} · ${escapeHTML(m.subject)} · ${escapeHTML(m.bimester)} / ${m.year}<br>${m.skills.length} habilidade(s) extraída(s) · ${m.pages} páginas</small><button class="secondary-btn" data-delete-material="${escapeHTML(m.id)}">Excluir</button></div>`).join(''):`<div class="games-empty"><div>▣</div><b>Biblioteca vazia</b><p>Importe o PDF do Revisa Goiás para começar.</p></div>`;
    renderSkills();
  }
  async function renderSkills(){const materials=await allMaterials(), f=currentFilters();let skills=materials.flatMap(m=>m.skills).filter(s=>(!f.grade||s.grade===f.grade)&&(!f.subject||s.subject===f.subject)&&(!f.bimester||s.bimester===f.bimester));
    $('revisaSkills').innerHTML=skills.length?skills.map(s=>`<label class="revisa-skill"><input type="checkbox" data-revisa-skill="${escapeHTML(s.id)}"><span><b>${escapeHTML(s.code)}</b><p>${escapeHTML(s.description)}</p><small>${escapeHTML(s.grade)} · ${escapeHTML(s.subject)} · ${escapeHTML(s.bimester)} · página ${s.page} do PDF</small></span></label>`).join(''):`<div class="revisa-empty">Nenhuma habilidade encontrada com esses filtros. Importe o PDF correspondente ou altere os filtros.</div>`;
  }
  async function importPDF(){
    const file=$('revisaPdf').files?.[0];if(!file){setStatus('Selecione um arquivo PDF antes de importar.','error');return;}
    if(file.size>80*1024*1024){setStatus('O arquivo ultrapassa 80 MB. Divida o material ou use uma versão menor.','error');return;}
    const meta={id:`rg-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name:file.name,year:$('revisaYear').value,bimester:$('revisaBimester').value,grade:$('revisaGrade').value,subject:$('revisaSubject').value};
    try{ $('importRevisa').disabled=true;setStatus('Abrindo o PDF e identificando as habilidades...');const result=await extractPDF(file,meta);if(!result.skills.length)throw new Error('Não encontrei códigos de habilidades reconhecíveis. Confira se o PDF contém texto selecionável; PDFs digitalizados como imagem precisam de OCR.');
      await saveMaterial({...meta,pages:result.pages,skills:result.skills,pdf:file,importedAt:new Date().toISOString()});
      let driveNote=''; if(window.DriveIntegration?.isConnected()){ try{await window.DriveIntegration.uploadToFolder(file,'Biblioteca Revisa Goiás');driveNote=' O PDF também foi enviado ao Google Drive.';}catch(err){driveNote=' O envio ao Drive falhou; uma cópia permanece neste navegador.';} } else { driveNote=' O PDF ficou salvo neste navegador; conecte o Drive para sincronizá-lo.'; }
      setStatus(`Importação concluída: ${result.skills.length} ocorrência(s) de habilidades identificadas em ${result.pages} páginas. Confira os resultados antes de usar.${driveNote}`, 'success');$('revisaPdf').value='';await renderMaterials();
    }catch(e){setStatus(e.message||'Não foi possível ler esse PDF.','error');}finally{$('importRevisa').disabled=false;}
  }
  async function getSkills(filters={}){const materials=await allMaterials();return materials.flatMap(m=>m.skills).filter(s=>(!filters.grade||s.grade===filters.grade)&&(!filters.subject||s.subject===filters.subject)&&(!filters.bimester||s.bimester===filters.bimester));}
  async function mountPlannerPicker(){const host=$('revisaPlannerPicker');if(!host)return;const grade=$('f-ano')?.value||'', subject=$('f-disciplina')?.value||'', bimester=$('f-bimestre')?.value||'';const skills=await getSkills({grade,subject,bimester});host.innerHTML=skills.length?`<div class="skill-pick-block"><label class="field-label">Habilidades do Revisa Goiás</label><div class="skill-pick-list">${skills.map(s=>`<label class="skill-pick-item"><input type="checkbox" data-plan-skill="${escapeHTML(s.id)}"><span><b>${escapeHTML(s.code)}</b> — ${escapeHTML(s.description)} <small>(página PDF ${s.page})</small></span></label>`).join('')}</div><p class="skill-pick-help">Selecione as habilidades que deseja incluir. A referência do código e da página será inserida no planejamento.</p></div>`:`<div class="skill-pick-block"><b style="font-size:10px">Nenhuma habilidade cadastrada para esses filtros.</b><p class="skill-pick-help">Importe o PDF correspondente na Biblioteca Revisa Goiás. Você ainda pode preencher as habilidades manualmente abaixo.</p></div>`;}
  async function selectedPlannerText(){const ids=[...document.querySelectorAll('[data-plan-skill]:checked')].map(x=>x.dataset.planSkill);const all=await getSkills();return all.filter(s=>ids.includes(s.id)).map(s=>`${s.code} — ${s.description} (Revisa Goiás, p. ${s.page})`).join('\n');}
  document.addEventListener('DOMContentLoaded',()=>{
    $('importRevisa')?.addEventListener('click',importPDF);
    ['revisaFilterGrade','revisaFilterSubject','revisaFilterBimester'].forEach(id=>$(id)?.addEventListener('change',renderSkills));
    $('revisaMaterials')?.addEventListener('click',async e=>{const id=e.target?.dataset?.deleteMaterial;if(id&&confirm('Excluir este material e as habilidades extraídas dele?')){await deleteMaterial(id);await renderMaterials();}});
    renderMaterials().catch(e=>setStatus(e.message,'error'));
  });
  window.RevisaLibrary={getSkills,mountPlannerPicker,selectedPlannerText};
})();
