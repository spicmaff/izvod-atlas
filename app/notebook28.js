// A decision belongs to an edition, a catalogue entry and a specific episode.
const Notebook28=Object.freeze({
 maxBytes:32*1024*1024,
 restore(a,body,same,isPlace,clean){
  const scene=clean(a.scene),quote=clean(a.quote),valid=Number.isSafeInteger(a.e)&&a.e>=0&&a.e<50000;
  const pending28=!same||!valid||!scene||!quote||!!a.old||!!a.pending28||!body.includes(scene);
  let item={k:a.k,j:a.j,i:isPlace(a.i)?+a.i:0,yes:[0,1,2].includes(a.yes)?a.yes:0,scene,quote,old:pending28,pending28};
  if(valid)item.e=a.e;
  for(let f of ['l','h','start','end'])if(Number.isSafeInteger(a[f])&&a[f]>=0&&a[f]<10000000)item[f]=a[f];
  return item
 }
});
