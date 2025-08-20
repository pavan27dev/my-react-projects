import React from 'react';
export default function ProgressBar({active, progress}){
  if(!active) return null;
  const pct = progress.total? Math.round((progress.done/progress.total)*100):0;
  return (
    <div className="progress-wrap">
      <div className="progress-inner" style={{transform:`scaleX(${pct/100})`}} />
      <div className="progress-info">Scanning: {progress.done}/{progress.total} • {pct}%</div>
    </div>
  );
}
