// Standalone SVG proof in the same family order as the module library.
const fs=require('node:fs'),path=require('node:path');
const glyphs=require('../glyphs.js'), modules=Object.values(require('../patches.js').effects);
const groups=['Modulation','Delay','Reverb','Special','Filter & EQ','Dynamics'];
const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const cols=9, stride=156, width=cols*stride+80;
const rule=y=>'<path stroke="#bfc1ba" d="M40 '+y+'h'+(width-80)+'"/>';
const text=(x,y,s,size=14,attr='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+attr+'>'+esc(s)+'</text>';
const mono='font-family="Menlo,monospace" letter-spacing="1.3"';
let art='<circle cx="54" cy="58" r="13" fill="#ff5b21"/>'+
  text(82,73,'AUX–70',44,'font-weight="700" letter-spacing="-2"')+
  text(278,70,'Module glyphs',33,'letter-spacing="-1"')+
  text(width-40,67,'ZOOM MS-70CDR+    /    '+modules.length+' MODULES',16,'text-anchor="end" '+mono);
let y=108;
for(const [i,group] of groups.entries()){
  const list=modules.filter(f=>f.group===group).sort((a,b)=>a.id-b.id);
  art+=rule(y)+text(40,y+38,'0'+(i+1),17,mono+' fill="#d74b19"')+
    text(80,y+39,group,25,'font-weight="600" letter-spacing="-.6"')+
    text(width-40,y+37,String(list.length).padStart(2,'0'),16,mono+' text-anchor="end"');
  y+=60;
  list.forEach((f,j)=>{
    const x=40+stride*(j%cols+.5),top=y+Math.floor(j/cols)*126,g=glyphs[f.code];
    art+='<g><title>'+esc(f.title+' — '+g.name)+'</title><g transform="translate('+
      (x-36)+' '+top+') scale(1.5)">'+g.svg+'</g>'+
      text(x,top+92,f.title,f.title.length>20?11.2:f.title.length>17?12:13.5,'text-anchor="middle"')+'</g>\n';
  });
  y+=Math.ceil(list.length/cols)*126+10;
}
art+=rule(y)+text(40,y+38,'AUX–70    /    SYNTH MULTI-EFFECTS PROCESSOR',13,mono);
const doc='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+(y+66)+'" viewBox="0 0 '+width+' '+(y+66)+
  '" color="#212220" fill="currentColor" font-family="Helvetica Neue,Helvetica,Arial,sans-serif">'+
  '<title>AUX–70 · Module glyphs</title><rect width="100%" height="100%" fill="#fbfbf8"/>'+art+'</svg>\n';
fs.writeFileSync(path.join(__dirname,'..','module-glyphs.svg'),doc);
