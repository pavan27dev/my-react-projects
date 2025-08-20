export function runSearchInPages(pages, query){
  if(!query) return [];
  const esc = query.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&');
  const re = new RegExp(esc,'gi');
  const matches = [];
  pages.forEach(p=>{
    let m;
    while((m=re.exec(p.text))!==null){
      const start = m.index, end = re.lastIndex;
      const id = `${p.pageNumber}-${start}`;
      const snippet = p.text.substring(Math.max(0,start-30), Math.min(p.text.length,end+30)).replace(/\n/g,' ');
      matches.push({id, page:p.pageNumber, start, end, snippet, matchText: m[0]});
    }
  });
  return matches;
}
