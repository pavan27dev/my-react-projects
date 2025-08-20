import React, { useImperativeHandle, forwardRef, useEffect } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import Tesseract from 'tesseract.js';
import { runSearchInPages } from '../utils/searchUtils';

GlobalWorkerOptions.workerSrc = '//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const PdfScanner = forwardRef(({ onStart, onPageDone, onComplete, contentRef, pagesText, matches, currentMatch }, ref) => {
  useImperativeHandle(ref, ()=>({}));

  const handleFile = async (file) => {
    if (!file) return;
    onStart && onStart(0);
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const total = pdf.numPages;
    onStart && onStart(total);

    const concurrency = 3;
    const tasks = [];
    for(let i=1;i<=total;i++){
      tasks.push(()=>processPage(pdf,i));
    }
    let index = 0;
    const results = [];
    async function worker(){
      while(index < tasks.length){
        const idx = index++;
        const pageObj = await tasks[idx]();
        results[idx]=pageObj;
        onPageDone && onPageDone(pageObj);
      }
    }
    const runners = Array.from({length:Math.min(concurrency,tasks.length)}, worker);
    await Promise.all(runners);
    onComplete && onComplete();
  };

  const processPage = async (pdf, pageNumber) => {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise(res=>canvas.toBlob(res,'image/png'));
    const { data: { text } } = await Tesseract.recognize(blob, 'eng', { logger: ()=>{} });
    return { pageNumber, text: text||'' };
  };

  useEffect(()=>{ // render pagesText into contentRef
    const container = contentRef && contentRef.current;
    if(!container) return;
    container.innerHTML = pagesText.map(p=>`<div class='page-block' data-page='${p.pageNumber}'><h3>Page ${p.pageNumber}</h3><pre class='page-text'>${escapeHtml(p.text)}</pre></div>`).join('\n');
  },[pagesText]);

  useEffect(()=>{ // apply highlights when matches change
    const container = contentRef && contentRef.current;
    if(!container) return;
    // rebuild with marks for matches
    const allHTML = pagesText.map(p=>{
      let html = escapeHtml(p.text);
      if(matches && matches.length){
        // highlight occurrences on this page
        matches.filter(m=>m.page===p.pageNumber).forEach(m=>{
          const q = escapeHtml(m.matchText);
          // naive replace first occurrence at offset; using data-id
          html = html.substring(0,m.start) + `<mark class='match' data-id='${m.id}' data-page='${p.pageNumber}'>${escapeHtml(p.text.substring(m.start,m.end))}</mark>` + html.substring(m.end);
        });
      }
      return `<div class='page-block' data-page='${p.pageNumber}'><h3>Page ${p.pageNumber}</h3><pre class='page-text'>${html}</pre></div>`;
    }).join('\n');
    container.innerHTML = allHTML;
    // mark current
    if(currentMatch>=0 && matches[currentMatch]){
      const id = matches[currentMatch].id;
      const el = container.querySelector(`mark[data-id='${id}']`);
      if(el){
        el.classList.add('current-pulse');
        el.scrollIntoView({behavior:'smooth', block:'center'});
        setTimeout(()=>{ el.classList.remove('current-pulse'); },1500);
      }
    }
  },[matches, currentMatch, pagesText]);

  // helper
  const escapeHtml = (s)=> s? s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') : '';

  return (
    <div>
      <div className="controls">
        <input id="fileInput" type="file" accept="application/pdf,image/*" onChange={e=>handleFile(e.target.files[0])} />
      </div>
      <div ref={contentRef} className="content-area" />
    </div>
  );
});

export default PdfScanner;
