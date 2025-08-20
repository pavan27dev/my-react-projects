import React, { useEffect, useRef, useState } from 'react';
import { runSearchInPages } from '../utils/searchUtils';

export default function SearchPopup({ matches, onSearch, onGoTo, onNext, onPrev, currentIndex, totalMatches, contentRef, pagesText, onClear }){
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [localMatches, setLocalMatches] = useState([]);
  const popupRef = useRef(null);
  const dragRef = useRef({x:0,y:0,dragging:false});

  useEffect(()=>{ // remember last query in session (until new file)
    const saved = sessionStorage.getItem('lastQuery') || '';
    setQuery(saved);
    if(saved && pagesText.length) {
      const res = runSearchInPages(pagesText, saved);
      setLocalMatches(res);
      onSearch(res, saved);
    }
  },[]); // only once

  useEffect(()=>{ // update when pagesText changes -> clear search
    if(pagesText.length===0){
      setQuery('');
      setLocalMatches([]);
      sessionStorage.removeItem('lastQuery');
      onClear && onClear();
    }
  },[pagesText]);

  const handleSearch = ()=>{
    if(!query) { setLocalMatches([]); onSearch([],query); sessionStorage.removeItem('lastQuery'); return; }
    const res = runSearchInPages(pagesText, query);
    setLocalMatches(res);
    sessionStorage.setItem('lastQuery', query);
    onSearch(res, query);
  };

  // Draggable logic
  useEffect(()=>{ // mousedown on header to drag
    const el = popupRef.current;
    if(!el) return;
    const header = el.querySelector('.popup-header');
    let startX=0, startY=0, origX=0, origY=0;
    const onDown = (e)=>{
      dragRef.current.dragging = true;
      startX = e.clientX; startY = e.clientY;
      const rect = el.getBoundingClientRect();
      origX = rect.left; origY = rect.top;
      el.style.transition='none';
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    };
    const onMove = (e)=>{
      if(!dragRef.current.dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      el.style.left = (origX + dx) + 'px';
      el.style.top = (origY + dy) + 'px';
    };
    const onUp = (e)=>{
      dragRef.current.dragging = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      el.style.transition='';
    };
    header.addEventListener('mousedown', onDown);
    return ()=> header.removeEventListener('mousedown', onDown);
  },[]);

  // snap back when closed
  useEffect(()=>{ if(!open && popupRef.current){ popupRef.current.style.left=''; popupRef.current.style.top=''; } },[open]);

  return (
    <aside ref={popupRef} className={`search-popup ${open?'open':'closed'}`}>
      <div className="popup-header">
        <button className="toggle" onClick={()=>setOpen(o=>!o)}>{open? '—' : '+'}</button>
        <h3>Search</h3>
      </div>
      <div className="popup-body">
        <div className="search-input">
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search in document..." />
          <button className="btn" onClick={handleSearch}>Search</button>
        </div>
        <div className="match-controls">
          <button className="btn small" onClick={onPrev}>⬆ Prev</button>
          <div className="match-count">{totalMatches} matches • {currentIndex>=0?`#${currentIndex+1}`:'—'}</div>
          <button className="btn small" onClick={onNext}>⬇ Next</button>
        </div>
        <div className="match-list">
          {localMatches.length===0? <div className="no-data">No matches</div> : localMatches.map((m,i)=>(
            <div key={m.id} className={`match-item ${i===currentIndex?'active':''}`} onClick={()=>onGoTo(i)}>
              <div className="match-meta">Page {m.page}</div>
              <div className="match-snippet">...{m.snippet}...</div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
