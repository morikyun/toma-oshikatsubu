import {translate} from './i18n.js?v=relay-20261127';

// The JPEG links still work without JavaScript or native dialog support.
const viewer=document.querySelector('.relay-viewer');
if(viewer?.showModal){
  const frame=viewer.querySelector('.relay-viewer-frame');
  const label=viewer.querySelector('[data-photo-label]');
  const close=viewer.querySelector('[data-photo-close]');
  const zoom=viewer.querySelector('[data-photo-zoom]');
  const nav=viewer.querySelector('.relay-viewer-nav');
  const position=nav.querySelector('[data-photo-position]');
  const description=nav.querySelector('[data-photo-description]');
  const galleries=Array.from(document.querySelectorAll('[data-photo-gallery]'),
    gallery=>[...gallery.querySelectorAll('.relay-photo-open')]);
  let photos=[],index=0;
  let swipeStart=null,swiped=false;

  function updateZoom(){
    if(!viewer.open)return;
    const photo=frame.firstElementChild;
    zoom.disabled=photo.getAttribute('width')<=frame.clientWidth&&photo.getAttribute('height')<=frame.clientHeight;
    if(zoom.disabled)viewer.classList.remove('is-zoomed');
  }
  window.addEventListener('resize',updateZoom);

  function toggleZoom(x=.5,y=.5){
    if(zoom.disabled)return;
    if(viewer.classList.toggle('is-zoomed')){
      // Keep the chosen face or detail in view at the photo's original size.
      frame.scrollLeft=x*frame.scrollWidth-frame.clientWidth/2;
      frame.scrollTop=y*frame.scrollHeight-frame.clientHeight/2;
    }
  }

  function showPhoto(next){
    index=(next+photos.length)%photos.length;
    const link=photos[index];
    const caption=link.closest('figure').querySelector('figcaption');
    label.textContent=(caption.querySelector('[data-photo-credit]')||caption).textContent;
    const photo=link.querySelector('img').cloneNode();
    photo.loading='eager';
    photo.draggable=false;
    viewer.classList.remove('is-zoomed');
    frame.replaceChildren(photo);
    nav.hidden=photos.length<2;
    position.textContent=`${index+1} / ${photos.length}`;
    description.textContent=photo.alt;
    if(!viewer.open)viewer.showModal();
    updateZoom();
  }

  document.querySelectorAll('.relay-photo-open').forEach(link=>{
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      // The hero opens the same group shot as the final photo in the live gallery.
      photos=galleries.find(group=>group.some(item=>item.href===link.href))||[link];
      showPhoto(photos.findIndex(item=>item.href===link.href));
    });
  });
  nav.querySelector('[data-photo-prev]').addEventListener('click',()=>showPhoto(index-1));
  nav.querySelector('[data-photo-next]').addEventListener('click',()=>showPhoto(index+1));
  viewer.addEventListener('keydown',event=>{
    if(nav.hidden||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();
    showPhoto(index+(event.key==='ArrowRight'?1:-1));
  });

  // At full resolution the browser owns the gesture so the user can pan.
  frame.addEventListener('pointerdown',event=>{
    swipeStart=null;
    swiped=false;
    if(nav.hidden||!event.isPrimary||event.button!==0||viewer.classList.contains('is-zoomed'))return;
    swipeStart={id:event.pointerId,x:event.clientX,y:event.clientY};
    event.target.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointercancel',()=>{swipeStart=null;});
  frame.addEventListener('pointerup',event=>{
    const start=swipeStart;
    swipeStart=null;
    if(!start||start.id!==event.pointerId)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    // Ignore the click following a drag, including short or diagonal gestures.
    swiped=Math.hypot(dx,dy)>10;
    if(Math.abs(dx)>=44&&Math.abs(dx)>Math.abs(dy)*1.5)showPhoto(index+(dx<0?1:-1));
  });
  zoom.addEventListener('click',()=>toggleZoom());
  close.addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',event=>{
    const target=event.target;
    if(swiped&&(target===viewer||frame.contains(target)))return;
    if(target===viewer||target===frame)viewer.close();
    else if(target.tagName==='IMG')toggleZoom(event.offsetX/target.width,event.offsetY/target.height);
  });
}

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
