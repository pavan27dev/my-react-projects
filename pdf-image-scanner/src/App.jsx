import React, { useRef, useState } from 'react';
import PdfScanner from './components/PdfScanner';
import SearchPopup from './components/SearchPopup';
import ProgressBar from './components/ProgressBar';

export default function App(){
  const [pagesText, setPagesText] = useState([]); // {pageNumber, text}
  const [matches, setMatches] = useState([]); // match index list
  const [currentMatch, setCurrentMatch] = useState(-1);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState({done:0,total:0});
  const contentRef = useRef(null);
  const scannerRef = useRef(null);

  const onScanStart = (total) => {
    setScanning(true);
    setProgress({done:0,total});
    setPagesText([]);
    setMatches([]);
    setCurrentMatch(-1);
  };
  const onPageDone = (pageObj) => {
    setPagesText(prev => {
      const next = [...prev, pageObj].sort((a,b)=>a.pageNumber-b.pageNumber);
      return next;
    });
    setProgress(p=>({...p, done: p.done+1}));
  };
  const onScanComplete = () => {
    setScanning(false);
  };

  const handleSearchResults = (res, query) => {
    setMatches(res);
    setCurrentMatch(res.length?0:-1);
    // highlight via DOM will be handled in PdfScanner through props
    // we'll keep last query in state too
    setTimeout(()=>{ /* small delay to allow DOM to render */ },50);
  };

  return (
    <div className="app-root">
      <ProgressBar active={scanning} progress={progress} />
      <header className="topbar"><h1>PDF OCR — Search & Highlight</h1></header>
      <main className="main-grid">
        <section className="left-col">
          <PdfScanner
            ref={scannerRef}
            onStart={onScanStart}
            onPageDone={onPageDone}
            onComplete={onScanComplete}
            contentRef={contentRef}
            pagesText={pagesText}
            matches={matches}
            currentMatch={currentMatch}
          />
        </section>
        <section className="center-col">
          <div className="center-card">
            <p>Pages scanned: <strong>{pagesText.length}</strong></p>
            <p className="hint">Use the search popup (right) to find text and jump to results.</p>
          </div>
        </section>
        <SearchPopup
          matches={matches}
          onSearch={(m,q)=>handleSearchResults(m,q)}
          onGoTo={(i)=>setCurrentMatch(i)}
          onNext={()=>setCurrentMatch(i=> (i+1)%Math.max(1,matches.length))}
          onPrev={()=>setCurrentMatch(i=> (i-1+matches.length)%Math.max(1,matches.length))}
          currentIndex={currentMatch}
          totalMatches={matches.length}
          contentRef={contentRef}
          pagesText={pagesText}
          onClear={()=>{
            setMatches([]); setCurrentMatch(-1);
          }}
        />
      </main>
      <footer className="footer">Made with ❤️ — Updated build</footer>
    </div>
  );
}
