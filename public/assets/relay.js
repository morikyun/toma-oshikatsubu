import {translate} from './i18n.js?v=relay-20261127';

const status=document.querySelector('[data-relay-copy-status]');
document.querySelectorAll('[data-relay-copy]').forEach(button=>{
  const target=document.getElementById(button.dataset.relayCopy);
  if(!target)return;
  button.hidden=false;
  button.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(target.innerText.trim());
      status.textContent=translate('コピーしました。あなたの言葉に変えて、いつものSNSに投稿してください。');
      button.textContent=translate('コピーしました');
    } catch {
      const range=document.createRange();range.selectNodeContents(target);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      status.textContent=translate('コピーできなかったため、文章を選択しました。手動でコピーしてください。');
      button.textContent=translate('文章を選択しました');
    }
  });
});

// The two mobile editors share one in-page draft. Do not replace the active
// textarea's value while the user is typing or composing Japanese text.
const composers=[...document.querySelectorAll('[data-relay-composer]')].map(section=>{
  const button=section.querySelector('[data-relay-copy]');
  section.querySelector('[data-relay-editor]').hidden=false;
  return {
    note:section.querySelector('textarea'),
    message:section.querySelector('[data-relay-message]'),
    button,label:button.textContent
  };
});
if(composers.length){
  function syncDraft(source){
    for(const {note,message,button,label} of composers){
      if(note!==source)note.value=source.value;
      message.textContent=source.value.trim();
      button.textContent=label;
    }
    status.textContent='';
  }
  function restoreDraft(){
    const current=composers.find(({note})=>note.value)||composers[0];
    syncDraft(current.note);
  }
  for(const {note} of composers)note.addEventListener('input',()=>syncDraft(note));
  window.addEventListener('pageshow',restoreDraft);
  restoreDraft();
}

const shareButton=document.querySelector('[data-relay-share]');
if(shareButton){
  // Use the public, localized canonical URL even on a PR preview or localhost.
  const canonical=document.querySelector('link[rel="canonical"]')?.href;
  if(canonical){
    const shareUrl=new URL(canonical);shareUrl.hash='relay-talks';
    const shareStatus=document.querySelector('[data-relay-share-status]');
    shareButton.hidden=false;
    shareButton.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(shareUrl.href);
        shareStatus.textContent=translate('紹介欄のURLをコピーしました。');
      }catch{
        shareStatus.textContent=translate('コピーできない場合は、このURLを選択してコピーしてください。')+' '+shareUrl.href;
      }
    });
  }
}

// Native scrolling keeps every video reachable without JavaScript. The buttons
// and keyboard shortcuts move only on request, so playback is never interrupted.
const slider=document.querySelector('[data-relay-slider]');
if(slider){
  const controls=document.querySelector('[data-relay-slider-controls]');
  const previous=controls.querySelector('[data-relay-prev]');
  const next=controls.querySelector('[data-relay-next]');
  const cards=[...slider.querySelectorAll('.relay-talk-card')];
  const limit=()=>Math.max(0,slider.scrollWidth-slider.clientWidth);
  const update=()=>{
    previous.disabled=slider.scrollLeft<=2;
    next.disabled=slider.scrollLeft>=limit()-2;
  };
  const move=direction=>{
    const positions=cards.map(card=>Math.max(0,Math.min(limit(),card.getBoundingClientRect().left-slider.getBoundingClientRect().left+slider.scrollLeft)));
    const left=direction>0
      ?positions.find(position=>position>slider.scrollLeft+2)??limit()
      :positions.reverse().find(position=>position<slider.scrollLeft-2)??0;
    slider.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  previous.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  slider.addEventListener('scroll',update,{passive:true});
  slider.addEventListener('keydown',event=>{
    if(event.target!==slider||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    if(event.key==='Home'||event.key==='End')slider.scrollTo({left:event.key==='Home'?0:limit(),behavior:'instant'});
    else move(event.key==='ArrowRight'?1:-1);
  });
  window.addEventListener('resize',update);
  // Date-limited pickups start hidden. Recheck controls when the section is shown.
  if('ResizeObserver' in window)new ResizeObserver(update).observe(slider);
  controls.hidden=false;
  update();
}
