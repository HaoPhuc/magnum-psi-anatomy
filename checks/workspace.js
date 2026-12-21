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
by('tsDocs').onclick();
const guide=await (await fetch(by('tsDocs').href)).text();
ok(guide.includes('Magnum-PSI')&&guide.includes('Cooling block')&&guide.includes('Awaiting owner data')&&!guide.includes('SPM1'),'downloaded guide uses Magnum-PSI evidence and preserves gaps');
for(const id of ['bSettings','bVoice','bHand','bHelp','tSources']){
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
ok(by('dialog').open && by('contents').textContent.includes('illustrative'),'Install opens a study reference');
click('closeDialog');click('tRun');by('inspBody').querySelectorAll('button.primary')[3].click();await settle();
ok(A.iso.part==='target' && A.iso.apart && by('record').isConnected,'Run guide reaches the target breakdown');
click('bSheets');A.keep('Cooling block');await settle();
ok(document.querySelector('#record .sheet')?.offsetWidth>0,'keeping a sheet brings the sheet back into view');
return out;
