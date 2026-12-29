'use strict';
const byId=id=>document.getElementById(id);
const $q=byId('search'),$group=byId('group'),$pack=byId('pack'),$only=byId('only'),$rows=byId('rows'),$detail=byId('detail');
const $shader=byId('shader');
const audio=window.USM_SOUNDS, data=window.USM_ASSETS;
const t=(text,values={})=>window.USM_I18N?window.USM_I18N.t(text,values):text?.replace(/\{(\w+)\}/g,(match,key)=>values[key]??match);
const localizedUrl=href=>window.USM_I18N?.url(href)??href;
const format=n=>n.toLocaleString(window.USM_I18N?.language||'en-US');
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const ui=(tag,text,cls)=>el(tag,t(text),cls);
const empty=e=>e.replaceChildren();
const categories=['All categories','Sounds','Aliases','Music','Textures','Models','Animation','UI & fonts','Materials','Packs','Movies','Other'];
const materialIndex=window.USM_MATERIALS,shaderNames=new Set();
const characterParts=new Map();
const characterKey=(pack,name)=>`${pack}/${name.toUpperCase()}`;
for(const [id,character,,variants] of window.USM_CHARACTERS||[]){
  for(const [variant,label,,mesh,pack,,textures] of variants){
    for(const [part,target] of [['Malla principal',mesh],...textures]){
      const key=characterKey(pack,target);
      if(!characterParts.has(key))characterParts.set(key,[]);
      characterParts.get(key).push({character,variantLabel:variants.length>1&&label!==character?label:'',part,href:`characters.html#${id}/${variant}`});
    }
  }
}
if(!audio || !data || !materialIndex){
  const noAssets=()=>{
    byId('found').textContent=t('Asset index unavailable');
    $detail.replaceChildren(ui('p','Keep assets.js, materials.js and sounds.js beside this page, then reload. The written guides still work.','info'));
  };
  document.addEventListener('usm-languagechange',noAssets);
  noAssets();
  throw new Error('Missing asset catalog');
}
const bankMap=new Map(audio.sounds.map(s=>[s.id,s]));
const records=[], sources=new Set();
function push(name,group,type,hash,source,kind,entry,extra=''){
  const meta=kind==='texture'?materialIndex[source+'/'+hash.slice(2)]:null;
  let shaders=[];
  if(meta){
    const [[fmt],refs]=meta;
    shaders=[...new Set(refs.map(v=>v[0]))];
    for(const s of shaders)shaderNames.add(s);
    extra+=' '+fmt+' '+shaders.join(' ')+' '+[...new Set(refs.map(v=>v[2]))].join(' ');
    if(fmt==='IFL'){type='Frame list';kind='';}
  }
  const text=(name+' '+hash+' '+source+' '+type+' '+extra).toLowerCase();
  records.push({name,group,type,hash,source,kind,entry,text,meta,shaders});
  if(source)sources.add(source);
}
const isMusic=s=>s&&(s.group==='MUSIC'||s.name.startsWith('FE_MUSIC_'));
for(const s of audio.sounds){
  push(s.name,isMusic(s)?'Music':'Sounds',isMusic(s)?'Music':s.group.slice(0,1)+s.group.slice(1).toLowerCase(),s.id,s.bank,isMusic(s)?'music':'sound',s,s.path+' '+s.aliases.join(' '));
}
for(const a of audio.aliases){
  const s=bankMap.get(a.wave);
  push(a.name,'Aliases','Alias',a.id,a.banks[0]||'',isMusic(s)?'music':'sound',a,a.wave+' '+a.target+' '+a.banks.join(' '));
}
for(const row of data.rows){
  const [key,name,hash,pack]=row,[type,group,kind]=data.types[key];
  const id=hash?'0x'+hash:'';
  push(name||id,group,type,id,pack,kind,row,pack+(key==='MV'?'.dat':'.pcpack'));
}
const sortOrder=(r)=>r.name==='ALIASED_SOUND_FE_MM_ACCEPT'?-3:r.name==='FE_MM_ACCEPT'?-2:r.name==='US_BODY_HIGH'?-1:0;
const featured=records.filter(r=>sortOrder(r)<0).sort((a,b)=>sortOrder(a)-sortOrder(b));
const all=[...featured,...records.filter(r=>sortOrder(r)===0)];
function option(label,value){const opt=el('option',label);opt.value=value;return opt;}
categories.forEach((v,i)=>$group.append(option(v,i?v:'')));
$shader.append(option('All shaders',''),option('No resolved shader','unknown'));
for(const s of [...shaderNames].sort())$shader.append(option(s,s));
$pack.append(option('All packs & banks',''));
for(const v of [...sources].sort())$pack.append(option(v,v));
const size=12;
let page=0,selected=0,hits=[],timer;
function search(entry=1,record=''){
  const q=$q.value.trim().toLowerCase(),parts=q.split(/\s+/).filter(Boolean),category=$group.value,source=$pack.value,only=$only.checked;
  const exact=[],prefix=[],similar=[];
  for(const r of all){
    if(category&&category!==r.group)continue;
    if(source&&source!==r.source&&!(r.group==='Aliases'&&r.entry.banks.includes(source)))continue;
    if(only&&!r.kind)continue;
    if($shader.value&&(!r.meta||r.entry[0]!=='T1'||($shader.value==='unknown'?r.shaders.length:!r.shaders.includes($shader.value))))continue;
    if(parts.length&& !parts.every(s=>r.text.includes(s)))continue;
    if(q&&(r.name.toLowerCase()===q||r.hash.toLowerCase()===q))exact.push(r);
    else if(q&&r.name.toLowerCase().startsWith(q))prefix.push(r);
    else similar.push(r);
  }
  hits=exact.concat(prefix,similar);
  const preferred=record&&q?exact.findIndex(r=>r.entry[0]===record):-1;
  selected=Number.isSafeInteger(entry)&&entry>0&&entry<=hits.length?entry-1:Math.max(0,preferred);
  page=Math.floor(selected/size);
  draw();
}
function saveSearch(){
  const q=$q.value.trim(),category=$group.value,source=$pack.value,only=$only.checked;
  const state=new URLSearchParams();
  if(q)state.set('q',$q.value.trim());if(category)state.set('type',category);if(source)state.set('pack',source);if($shader.value)state.set('shader',$shader.value);if(only)state.set('targets','1');
  if(selected>0)state.set('entry',selected+1);
  const hash='#'+state.toString();
  if(location.hash!==hash && (hash.length>1||location.hash)){
    try{history.replaceState(null,'',hash)}catch(e){/* The offline browser may restrict file URLs. */}
  }
}
function draw(){
  saveSearch();
  empty($rows);
  byId('found').textContent=t(hits.length===1?'{count} result':'{count} results',{count:format(hits.length)});
  byId('page').textContent=hits.length?format(page+1)+' / '+format(Math.ceil(hits.length/size)):'0 / 0';
  byId('prev').disabled=page===0;byId('next').disabled=(page+1)*size>=hits.length;
  if(!hits.length){
    $rows.append(ui('p','No matches. Try a shorter name or clear the filters.','empty'));
    $detail.replaceChildren(ui('p','Search by a pack name, a sound bank or a hexadecimal ID.','info'));return;
  }
  for(let k=page*size;k<Math.min(hits.length,(page+1)*size);k++){
    const r=hits[k],row=el('button',null,'row'),first=el('span');
    row.setAttribute('aria-current',String(selected===k));
    row.title=[r.name,r.source,t(r.type)].join(' · ');
    first.append(el('b',r.name),el('small',(r.hash===r.name?t('Unresolved name'):r.hash||t(r.group))+'   /   '+t(r.kind||'reference')));
    row.append(first,el('span',r.source||'USMProject'),ui('span',r.type));
    row.onclick=()=>{
      selected=k;saveSearch();for(const node of $rows.children)node.setAttribute('aria-current',String(node===row));
      show(r);
      if(matchMedia('(max-width:760px)').matches)$detail.scrollIntoView({block:'start'});
    };
    $rows.append(row);
  }
  $rows.scrollTop=0;
  show(hits[selected]);
}
function lookup(text){
  $shader.value='';$q.value=text;$group.value='';$pack.value='';$only.checked=false;search();
}
function change(r){
  if(!r.kind)return null;
  const file={sound:'click.wav',music:'music.wav',texture:'texture.png',font:r.name==='remaster'?'font.ttf':'letters.png',ui:'art.png',model:'model.glb',pack:r.name+'.PCPACK',text:r.name+'.json'}[r.kind];
  const entry={kind:r.kind,target:r.name,file};
  if(r.source&&['model','texture','sound'].includes(r.kind)){
    entry.pack=r.group==='Aliases'&&r.entry.banks.length>1?($pack.value||undefined):r.source;
  }
  return entry;
}
const describe={
  sound:'Use a PCM16 WAV, mono or stereo, 8–96 kHz. Press Apply and trigger the effect again. A direct request and an alias for its wave can be separate mod targets.',
  music:'Use your own PCM16 WAV up to 64 MiB. Match the requested track. The game controls when it starts.',
  texture:'Use an RGBA PNG or compatible DDS. Keep the pack to limit this replacement. For a HUD panel texture, use the ui kind with a PNG.',
  ui:'Use a PNG. A mission loading cover takes priority over the global loading image.',
  model:'Export a binary glTF 2.0 mesh with UV0, normals and indexed triangles. Keep the donor rig for characters. Press F6 after edits.',
  font:'For the Remaster font, supply a TTF or OTF. For a bitmap font, pair letters.png with letters.txt in the same folder.',
  pack:'Supply a compatible pack from your own installation. A full pack replacement can affect every resource in the pack.',
  text:'Use a UTF-8 JSON object with numeric text IDs as keys. This change only applies to the selected language.'
};
function manifest(r){
  const m={format:1,id:'local.sample',name:'Local sample',author:'Local',version:'1.0.0',type:r.kind,changes:[change(r)]};
  if(r.kind==='model')m.mode='replace';
  return m;
}
function copyBtn(label,content,cls){
  const b=ui('button',label,cls);
  b.onclick=async()=>{
    let done=false;
    try{await navigator.clipboard.writeText(content);done=true;}catch(e){
      const box=el('textarea');box.value=content;box.style.cssText='position:fixed;top:0;left:-999px';
      document.body.append(box);box.select();try{done=document.execCommand('copy')}catch(err){}box.remove();
    }
    const previous=$detail.querySelector('.manual-copy');
    if(previous)previous.remove();
    if(!done){
      const box=el('textarea',null,'manual-copy');
      box.value=content;
      box.readOnly=true;
      box.setAttribute('aria-label',t('{action} manually',{action:t(label)}));
      b.parentNode.after(box);
      box.focus();box.select();
    }
    b.textContent=t(done?'Copied':'Press Ctrl+C or ⌘C');setTimeout(()=>b.textContent=t(label),2000);
  };
  return b;
}
function field(dl,title,value){
  if(value===''||value==null)return;
  const detail=el('dd');
  if(typeof value==='string'||typeof value==='number')detail.textContent=value;else detail.append(value);
  dl.append(ui('dt',title),detail);
}
function jump(text){const b=el('button',text);b.onclick=()=>lookup(text);return b;}
// Per-texture material references from the PC directories. Group identical
// rendering states so shared city maps stay readable even with thousands of uses.
const surfaceNames={Fall:'Waterfall',Person:'Character',CarGlass:'Vehicle glass',CarPaint:'Vehicle paint',CarMatte:'Matte vehicle parts'};
const surfaceFields=new Set(['usstreet','usfloor','smsimple','ussimpletrilinear','ussimpleprop','usmsimplemorphable','smtranslucent','ustranslucenttrilinear','ussimpleinterior','usmsimplemorphableinterior','ustranslucentinterior']);
function aboutAlpha(use){
  const [s,role,surf,blend,flags,,,pair]=use;
  if(role==='window')return 'The facade’s alpha selects this window image. Preserve its brightness for night lighting.';
  if(role==='sphere')return [flags&8?t('RGB supplies highlights.'):'',flags&16?t('Alpha controls ink strength.'):''].filter(Boolean).join(' ');
  if(s==='usocean2')return 'Wave alpha weights the reflected light and contributes to coverage. Keep the wave mask.';
  if(s==='usocean')return 'Ocean lookup. Check the dedicated water pass before editing.';
  if(s==='us_frontend')return 'Interface artwork. Keep the original alpha and check it over both light and dark panels.';
  if(['usm_building','usbuildingglass'].includes(s)&&pair)return 'Alpha 0 shows the window map. Alpha 255 shows the wall. Intermediate values mix the two.';
  if(flags&128)return ['Body color. Keep shading and highlights separate.','Character cutout. Use 0 for holes and 255 for solid edges.','Character blend with alpha testing. Keep the original opacity gradient.'][blend];
  if(surf==='Water')return 'Preserve the edge mask. Enhanced water discards samples below 35% alpha in the world pass.';
  if(s==='smtranslucent'&&blend===3)return 'Additive light. Alpha weights the light added to the scene. Test on a dark background.';
  if(['smtranslucent','ustranslucenttrilinear','ustranslucentinterior'].includes(s))return 'Translucent pass. Preserve partial opacity and check overlapping faces.';
  if(surfaceFields.has(s)&&blend===1)return 'World cutout. Use 0 or 255 near the silhouette. Original and Remaster use different thresholds.';
  if(surfaceFields.has(s)&&blend===0)return 'Solid surface. Transparent pixels alone cannot cut holes in this material.';
  return 'Keep the original alpha. This reference alone does not establish the final blend state.';
}
function stateGroups(uses){
  const groups=new Map();
  for(const u of uses){
    const key=JSON.stringify([...u.slice(0,7),!!u[7]]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(u);
  }
  return [...groups.values()].sort((a,b)=>b.length-a.length);
}
function renderTexture(info,dl,r){
  const [[formatName,w,h],uses,frames]=r.meta;
  field(dl,'Source',formatName==='IFL'?t('IFL · frame list'):w+' × '+h+' · '+formatName);
  const guide=ui('a','Read the shader guide →');guide.href=localizedUrl('shaders.html');
  const section=el('section',null,'bindings');
  section.append(ui('h3','Shaders & materials'),guide);
  if(formatName==='IFL'){
    section.append(ui('p','This list selects images. Choose a frame below to get its texture target and pack. Each distinct image is listed once.'));
    const list=el('div',null,'frames');
    for(const [source,key,name] of frames){
      const a=el('a',name+' · '+source);a.href=localizedUrl('assets.html#'+new URLSearchParams({q:'0x'+key,type:'Textures',pack:source,targets:'1'}));
      list.append(a);
    }
    section.append(list);
  }
  if(!uses.length){
    section.append(ui('p','No material reference resolved for this pack. UI, particles and special passes can select images directly. Preserve RGBA and test the actual screen or effect.'));
  }else{
    const groups=stateGroups(uses);
    if(groups.length>1)section.append(el('p',t('This image has {count} material configurations. A replacement affects every use of this image in the chosen source pack.',{count:format(groups.length)})));
    if($shader.value)groups.sort((a,b)=>Number(b[0][0]===$shader.value)-Number(a[0][0]===$shader.value));
    for(const [i,items] of groups.entries()){
      const [shader,role,surface,blend,flags,u,v]=items[0];
      const block=el('details',null,'binding'),title=el('summary');
      block.open=i===0;
      title.append(el('b',shader),ui('span',{base:'Base map',window:'Window map',sphere:'Sphere map',fallback:'Name fallback'}[role]));
      block.append(title);
      const props=el('dl');
      field(props,'Remaster',t('{surface} (estimated)',{surface:t(surfaceNames[surface]||surface)}));
      const lines=[];
      if(flags&128){
        if(flags&8)lines.push('highlights');
        if(flags&16)lines.push('ink');
        if(flags&32)lines.push('outline');
      }
      if(flags&64)lines.push('receives shadows');
      if(surfaceFields.has(shader)){
        field(props,'UV','U '+t(flags&1?'clamp':'repeat')+' · V '+t(flags&2?'clamp':'repeat'));
        field(props,'Faces',t(flags&4?'Both sides':'Front only'));
        if(u||v)field(props,'Scroll',u+', '+v+' UV/s');
      }
      if(lines.length)field(props,'Features',lines.map(line=>t(line)).join(', '));
      for(const [idx,label] of [[8,'Frame list'],[7,role==='base'?'Paired map':'Base map']]){
        const choices=[...new Set(items.map(it=>it[idx]).filter(Boolean))];
        if(choices.length===1)field(props,label,jump(choices[0].toUpperCase()));
        if(choices.length>1)field(props,label,t('{count} maps · see uses',{count:format(choices.length)}));
      }
      const refs=el('details',null,'uses');
      refs.append(el('summary',t(items.length===1?'{count} material reference':'{count} material references',{count:format(items.length)})));
      refs.ontoggle=()=>{
        if(!refs.open||refs.children.length>1)return;
        const list=el('ul');
        for(const it of items)list.append(el('li',it[9]+' · '+it[10]+' / T'+it[11]+(it[7]?' · '+it[7]:'')+(it[8]?' via '+it[8]:'')));
        refs.append(list);
      };
      block.append(ui('p',aboutAlpha(items[0])),props,refs);section.append(block);
    }
  }
  info.append(section);
}

function show(r){
  const info=el('div',null,'info'),dl=el('dl'),v=r.entry;
  info.append(el('span',t(r.group)+'   /   '+t(r.type),'category'),el('h2',r.name),dl);
  field(dl,'ID',r.hash);
  if(r.group==='Aliases'){
    field(dl,'Wave',jump(v.target.toUpperCase()));field(dl,'Wave ID',v.wave);field(dl,'Banks',v.banks.join(', '));
    field(dl,'Gain / pitch',v.volume+' / '+v.pitch);field(dl,'Near / far',v.near+' / '+v.far);
    info.append(ui('p',v.directWins?'This name also matches a direct entry. Check the actual playback request.':'This is an alias. Use it for calls made under this name. Different aliases can resolve to the same wave.'));
  }else if(r.group==='Sounds'||r.group==='Music'){
    field(dl,'Bank',v.bank+'.WBK');field(dl,'Entry',v.index+' · '+v.storage);
    field(dl,'Audio',v.rate+' Hz · '+v.channels+' ch · '+v.seconds.toFixed(2)+' s');
    field(dl,'Path',v.path);
    if(v.aliases.length){
      const linkList=el('span');v.aliases.forEach((alias,i)=>{if(i)linkList.append(', ');linkList.append(jump(alias))});field(dl,'Aliases',linkList);
    }
  }else{
    if(v[0]==='MV')field(dl,'Path','Data/movies/pc/'+r.name);
    else if(r.source)field(dl,'Pack',r.source+'.PCPACK');
    if(v[4]>=0&&v[0]!=='P0')field(dl,'Directory',v[0]+' · '+t('row {number}',{number:v[4]}));
    if(v[5])field(dl,'Bytes',format(v[5]));
    if(r.name===r.hash)info.append(ui('p','No verified name. This hexadecimal ID identifies the directory record.'));
  }
  if(r.kind==='texture'||r.kind==='model'){
    const parts=characterParts.get(characterKey(r.source,r.name));
    if(parts){
      const list=el('ul',null,'record-characters');
      for(const part of parts){
        const name=t(part.character)+(part.variantLabel?' · '+t(part.variantLabel):'');
        const row=el('li'),link=el('a',name);
        link.href=localizedUrl(part.href);row.append(link,' · '+t(part.part));list.append(row);
      }
      field(dl,'Personajes',list);
    }
  }
  if(r.meta)renderTexture(info,dl,r);
  else if(r.name==='ALIASED_SOUND_FE_MM_ACCEPT')info.append(ui('p','USMProject calls this name directly for menu confirmation. Try the supplied click from example_sound or put your own click.wav next to mod.json.'));
  else if(r.name==='FE_MM_ACCEPT')info.append(ui('p','Looking for the Mods menu confirmation? Select the wave above. The menu calls ALIASED_SOUND_FE_MM_ACCEPT directly.'));
  else info.append(ui('p',describe[r.kind]||'Directory reference only. Search this pack for a replaceable mesh or texture. An entry in this directory does not guarantee a mod hook.'));
  if(r.kind==='texture')info.append(ui('p','Use an RGBA PNG or compatible DDS. Keep pack to restrict the replacement.'));
  const actions=el('div',null,'actions');
  actions.append(copyBtn(r.kind?'Copy target':'Copy name',r.name,'action'));
  if(r.hash)actions.append(copyBtn('Copy ID',r.hash,'action secondary'));
  info.append(actions);$detail.replaceChildren(info);
  if(r.kind){
    const area=el('div',null,'code'),head=el('div',null,'actions');
    const snippet=JSON.stringify(change(r),null,2),full=JSON.stringify(manifest(r),null,2);
    head.append(el('h3','changes[0]'),copyBtn('Copy mod.json',full));
    const link=ui('a','How to install and test →');link.href=localizedUrl('guide.html#install');
    const fullText=el('details');
    fullText.append(ui('summary','View full mod.json'),el('pre',full));
    area.append(head,el('pre',snippet),copyBtn('Copy change',snippet),fullText,link);$detail.append(area);
  }
}
byId('prev').onclick=()=>go(-1);byId('next').onclick=()=>go(1);
function go(n){page+=n;selected=page*size;draw();if($rows.getBoundingClientRect().top<0)$q.scrollIntoView({block:'center'});}
$q.oninput=()=>{clearTimeout(timer);timer=setTimeout(search,100)};
for(const field of [$group,$pack,$only,$shader])field.onchange=()=>{
  if(field===$shader&&$shader.value)$group.value='Textures';
  if(field===$group&&$group.value&&$group.value!=='Textures')$shader.value='';
  search();
};
for(const b of document.querySelectorAll('.samples button'))b.onclick=()=>lookup(b.id==='reset'?'':b.textContent);
document.addEventListener('keydown',ev=>{if(ev.key==='/'&&document.activeElement!==$q&&!ev.ctrlKey&&!ev.altKey){ev.preventDefault();$q.focus();$q.select()}});
function readState(){
  const params=new URLSearchParams(location.hash.slice(1));
  $shader.value=params.get('shader')||'';$q.value=params.get('q')||'';$group.value=params.get('type')||'';$pack.value=params.get('pack')||'';$only.checked=params.get('targets')==='1';search(Number(params.get('entry')),params.get('record'));
}
window.addEventListener('hashchange',readState);
document.addEventListener('usm-languagechange',()=>{
  categories.forEach((name,index)=>$group.options[index].textContent=t(name));
  $shader.options[0].textContent=t('All shaders');
  $shader.options[1].textContent=t('No resolved shader');
  $pack.options[0].textContent=t('All packs & banks');
  draw();
});
readState();
