const sharp=require(process.cwd()+'/node_modules/sharp');const S=process.argv[2];const AR=+process.argv[3]||2.2;
(async()=>{const src='public/img/hon/great-mosque-riyadh.webp';const W=3840,H=2561;
const {data:o}=await sharp(src).removeAlpha().raw().toBuffer({resolveWithObject:true});
const top=Math.round(.03*H),h=Math.round(.89*H),E=0,ER=Math.round(h*AR-W),NW=W+ER,F=90;
const px=(x,y,c)=>o[((y+top)*W+x)*3+c];
// column difference over the whole band (both columns compared row by row)
const diff=(a,b)=>{let s=0;for(let y=0;y<h;y+=3)for(let c=0;c<3;c++)s+=Math.abs(px(a,y,c)-px(b,y,c));return s};
// left: copy repeats a stretch of the photo further right; its shift is the one whose column best continues column 0
let bl=0,bd=1e18;for(let t=E+10;t<E+1100;t++){const d=diff(0,t)+diff(1,t+1)+diff(2,t+2);if(d<bd){bd=d;bl=t}}
const ROOF=1228-top;const diffB=(a,b)=>{let s=0;for(let y=ROOF+20;y<h;y+=2)for(let c=0;c<3;c++)s+=Math.abs(px(a,y,c)-px(b,y,c));return s};
let br=0,bd2=1e18;for(let t=150;t<520;t++){const d=diffB(W-1,W-1-t)+diffB(W-2,W-2-t)+diffB(W-3,W-3-t);if(d<bd2){bd2=d;br=t}}
console.log('E',E,'shiftL',bl,'shiftR',br);
const SKY=[];for(let y=0;y<h;y++){const a=[0,0,0];for(let x=W-480;x<W;x++)for(let c=0;c<3;c++)a[c]+=px(x,y,c);SKY.push(a.map(v=>v/480))}
const EDGE=[];for(let y=0;y<h;y++){const a=[0,0,0];for(let x=W-6;x<W;x++)for(let c=0;c<3;c++)a[c]+=px(x,y,c);EDGE.push(a.map(v=>v/6))}
const skyAt=(d,y,c)=>{const w=Math.min(1,d/240),e=w*w*(3-2*w);return EDGE[y][c]*(1-e)+SKY[y][c]*e};
// the child by the pillar would repeat with every bay: in the copies, that patch takes the pillar stone from just above
const kid=(x,y)=>x>=3664&&x<=3706&&y+top>=2140&&y+top<=2252;
const out=Buffer.alloc(NW*h*3);
for(let y=0;y<h;y++)for(let x=0;x<NW;x++){const ox=x-E;const i=(y*NW+x)*3;
 for(let c=0;c<3;c++){let v;
  if(ox>=0&&ox<W)v=px(ox,y,c);
  else if(ox<0){const d=-ox;const m=px(Math.min(d-1,W-1),y,c),t=px(ox+bl,y,c);const w=Math.min(1,d/24);v=m*(1-w)+t*w}
  else if(y<ROOF-30){v=skyAt(ox-W,y,c)}
  else{const d=ox-W+1;let sx=ox;while(sx>=W)sx-=br;const t=kid(sx,y)?px(sx,y-120,c):px(sx,y,c),m=px(Math.max(W-d,0),y,c);const w=Math.min(1,d/40);let vv=m*(1-w)+t*w;
   if(y<ROOF+6){const sk=skyAt(ox-W,y,c);const a=(y-(ROOF-30))/36;vv=sk*(1-a)+vv*a}v=vv}
  out[i+c]=v}}
const png=await sharp(out,{raw:{width:NW,height:h,channels:3}}).png().toBuffer();
await sharp(png).webp({quality:92}).toFile(S+'/gm-wide.webp');await sharp(png).resize(1600).jpeg().toFile(S+'/gm-wide-prev.jpg');
await sharp(png).extract({left:0,top:800,width:1700,height:1479}).resize(900).jpeg().toFile(S+'/w-l.jpg');
await sharp(png).extract({left:NW-1700,top:800,width:1700,height:1479}).resize(900).jpeg().toFile(S+'/w-r.jpg');console.log(NW,h)})();
