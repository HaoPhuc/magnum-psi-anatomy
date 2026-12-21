await settle();
const by=id=>document.getElementById(id);
const click=id=>by(id).click();
ok(document.documentElement.dataset.theme==='lab'&&!A.state.cut && !A.state.explode,'workbench opens assembled in Colour');
ok(Object.keys(window.PART_ART?.dark||{}).length===A.docs.PARTS.length && !!document.querySelector('.ti .thumb'),'every part has generated dark thumbnail art');
ok(Object.keys(window.PART_ART?.greyscale||{}).length===A.docs.PARTS.length && Object.keys(window.PART_ART?.blueprint||{}).length===A.docs.PARTS.length,'every part has greyscale and blueprint thumbnails');
for(const theme of ['greyscale','blueprint','dark','lab']){
 click('bLook');document.querySelector('#looks button[data-look="'+theme+'"]').click();await settle();
 ok(document.documentElement.dataset.theme===theme && A.linkOf().includes('theme='+theme),'theme menu switches to '+theme);
 const visibleArt=selector=>{
   const svg=document.querySelector(selector);
   return svg?.getBoundingClientRect().width>0 && svg.getBBox().height>0 && getComputedStyle(svg).visibility==='visible';
 };
 ok(visibleArt('.brand .coil-mark') && visibleArt('#inspBody .winding'),theme+' shows header and overview artwork');
}
const guide=await (await fetch(by('tsDocs').href)).arrayBuffer();
ok(new TextDecoder().decode(guide.slice(0,5))==='%PDF-'&&guide.byteLength>15000,'Documentation downloads the PDF guide');
for(const id of ['bSettings','bHelp','tSources']){
 click(id);ok(!by('dialog').open&&by('inspBody').querySelector('h2')&&by('inspBody').textContent.includes(id==='tSources'?'Sources and scope':'Settings'),id+' opens in the inspector');
}
for(const id of ['bVoice','bHand']){
 click(id);ok(by('dialog').open&&by('contents').children.length,id+' opens without hardware access');click('closeDialog');
}
click('bFind');by('search').value='cascaded arc';by('search').dispatchEvent(new Event('input'));
ok(document.querySelector('[data-part=source]'),'component search finds the arc source');
by('search').value='';by('search').dispatchEvent(new Event('input'));
by('compFilter').value='field';by('compFilter').dispatchEvent(new Event('change'));
ok(document.querySelectorAll('#list .tg').length===1 && document.querySelector('[data-part=coils]'),'group filter limits the tree');
document.querySelector('[data-part=coils] .eye').click();await settle();
ok(A.linkOf().includes('hide=coils')&&!A.piecesOf.get('coils').some(p=>p.children.some(m=>m.visible)),'visibility toggles affect the model and link');
document.querySelector('[data-part=coils] .eye').click();
click('bViews');document.querySelector('button[data-view=front]').click();await settle();
ok(A.goal.el===0&&A.goal.az===-90,'camera dock sets a front view');
click('bHome');click('bPanels');await settle();
ok(!by('openInsp').hidden,'inspector can be folded and reopened');
click('openInsp');click('tsInstall');
ok(!by('install').hidden&&by('instNote').textContent.includes('assumed')&&A.install.pick.size===17,'Install opens the full reference with assumed joints');
const ids=[...A.install.pick];
ok(new Set(ids).size===17&&A.kitOf(ids).filter(k=>k.total===192).length===2,'16 models each have 12 illustrative nuts and bolts');
click('instNone');
ok(!A.install.pick.size&&by('instDoc').textContent.includes('Tick joints'),'Clear empties kit');
const check=by('instList').querySelector('input');check.click();
const link=A.linkOf();
ok(A.kitOf([...A.install.pick]).some(k=>k.total===12)&&link.includes('pick='+check.dataset.joint),'one selected window contributes 12 bolts');
click('instAll');A.applyLink(link);
ok(A.install.pick.size===1,'Install link restores selection');
A.buildPack();
ok(by('instPack').children.length===2&&[...by('instPack').children].every(n=>n.textContent.includes('Reference only')),'print pack includes kit and labelled sheet');
const csv=A.csvOf([...A.install.pick]);
ok(csv.includes('Awaiting owner data')&&csv.includes('Assumed')&&!csv.includes('null')&&!csv.includes('SPM1'),'CSV keeps evidence and unknowns');
by('instList').querySelector('button').click();by('instDoc').querySelector('.is-acts button:last-child').click();await settle();
ok(A.iso.part==='ports'&&A.iso.focus===A.piecesOf.get('ports')[0]&&A.iso.apart,'Show in 3D opens the chosen port');
click('tsExplore');click('tRun');by('inspBody').querySelector('.actions button:last-child').click();await settle();
ok(A.iso.part==='target' && A.iso.apart && by('record').isConnected,'Run guide reaches the target breakdown');
click('bSheets');A.keep('Cooling block');await settle();
ok(document.querySelector('#hud .sheet')?.offsetWidth>0,'keeping a sheet brings the sheet back into view');
click('bFoldAll');ok(!!document.querySelector('.sheet.folded'),'fold sheets');
click('bFoldAll');A.keep('Test sample');await settle();
ok(by('nSheets').textContent==='2','keep a second sheet');
click('bCloseAll');ok(!A.iso.pins.length,'close all sheets');
click('bFind');by('compFilter').value='';by('search').value='12 bolts';by('search').dispatchEvent(new Event('input'));
by('list').querySelector('[data-part=ports]').click();await settle();
ok(A.iso.part==='ports'&&A.iso.pins.includes('12 bolts'),'sheet search opens the result in inspection');
return out;
