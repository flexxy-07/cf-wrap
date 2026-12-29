const colors = {k:'#100d23',o:'#df640d',a:'#ffb000',y:'#ffdc46',w:'#fff9b0',p:'#6540be',l:'#b998ff',v:'#362265',r:'#ff5060'}
const cup = [
'     kkkkkkkkkkkkkkkkk     ',
'    kwyyyyyyyyyyyyyyyak    ',
'    kwwwwwwwwwwwwwwyyak    ',
' kkkkkkkkkkkkkkkkkkkkkkkkk ',
'kyyykkwyyaaaaaaaaaaaakkayyk',
'kykkkkywyaaaaaaaaaaookkkkak',
'kyk  kywyaaaaaaaaaaook  kak',
'kyk  kkkkkkkkkkkkkkkkk  kak',
'kak  kkwkkkkkakkkwkkok  kok',
'kak  kkwkwkkkakkkkwkok  kok',
' kak kakkwkkayakkkko k kak ',
'  kakkyyaaaaaaaaaaoookkak  ',
'   kaokayyykaaaakaoookok   ',
'    kkokayyakk kkaookkk    ',
'      k kayyaakkaook k     ',
'         kayyaaaook        ',
'          kkyaaokk         ',
'            kyok           ',
'           kwyaok          ',
'           kyyaok          ',
'          kwyyaaok         ',
'        kkwyyyyyaokk       ',
'       klllllllllllvk      ',
'       klppppppppppvk      ',
'      klpkkkkkkkkkkpvk     ',
'      klpkyyyyyyyakpvk     ',
'      klpkaaaaaaaokpvk     ',
'     klllllllllllllpvvk    ',
'     kvpppppppppppvvvvk    ',
'     kkkkkkkkkkkkkkkkkk    ']
function Burst({x,y,color,size,delay}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill={color}>
    <g className="bloom" style={{animationDelay:delay+'s'}}>
      {Array.from({length:16},(_,i)=><g key={i} transform={`rotate(${i*22.5})`}>
        <path d={i%2?'M-2 18h4v20h-4zM-2 44h4v5h-4z':'M-2 27h4v33h-4zM-2 66h4v8h-4z'}/>
      </g>)}
    </g>
  </g>
}
export default function Art(){
  return <svg className="art" aria-hidden="true" viewBox="0 0 560 540">
    <Burst x={116} y={155} color="#ff5060" size={1.14} delay={-1.1}/>
    <Burst x={438} y={100} color="#ffb000" size={1.2} delay={-6.5}/>
    <Burst x={455} y={318} color="#9664ff" size={1} delay={-2.9}/>
    <Burst x={87} y={354} color="#ffb000" size={0.64} delay={-4.7}/>
    {Array.from({length:52},(_,i)=><g key={i}
      transform={`translate(${(i*137%520)+20} ${(i*i*67%425)+24}) rotate(${i%3*30})`}>
      <path className={i%4===0?'sparkle':i%3===0?'flutter':undefined}
        style={{animationDelay:-(i%11)*.46+'s'}} fill={['#ff5060','#ffbf23','#976bff','#37dca2','#fff'][i%5]}
        d={i%4?'M0 0h6v13H0z':'M0 -10h4v8h8v4H4v8H0V2h-8v-4h8z'}/>
    </g>)}
    <path className="trophy-shadow" fill="#281c51" d="M50 470h460v10H50zm65 10h330v10H115z"/>
    <g className="trophy">
      <g transform="translate(118 104) scale(12)" shapeRendering="crispEdges">
        {cup.map((line,y)=>[...line].map((c,x)=>colors[c]&&<rect key={x} x={x} y={y} width="1" height="1" fill={colors[c]}/>))}
        <path fill={colors.k} d="M5 10h1v3H5zm16 0h1v3h-1zm-15 3h2v2H6zm13 0h2v2h-2z"/>
        <path fill="#ffb000" d="M7 10h12v4H7z"/>
        <path fill={colors.k} d="M11 11h1v1h3v-1h1v2h-1v1h-3v-1h-1z"/>
        <path fill="white" d="M12 12h3v1h-3z"/>
        <path fill={colors.a} d="M9 25h9v2H9z"/>
        <path fill={colors.k} d="M12 25.8l-1 .4 1 .4v.3l-1.5-.5V26l1.5-.6zm3 0 1 .4-1 .4v.3l1.5-.5V26l-1.5-.6zm-1.6 1.1h-.5l.7-1.7h.5z"/>
      </g>
      <g opacity="0" className="rim-glint" fill="white">
        <path d="M204 92h8v16h8v8h12v8h-12v8h-8v16h-8v-16h-8v-8h-12v-8h12v-8h8z"/>
        <path d="M234 89h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/>
      </g>
    </g>
  </svg>
}
