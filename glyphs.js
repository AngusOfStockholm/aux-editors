// AUX–70 module glyphs. Each illustration uses a 48-unit drawing grid.
// Keys are Zoom model codes so the art survives changes of name and slot.
const Glyphs=(()=>{
  const ink='currentColor',paper='#fbfbf8',sun='#ff692b',sky='#b5d5e0',
    leaf='#b5d399',gold='#ffd379',lilac='#d2c4e6',rose='#ffb6a1';
  const fill=f=>f?' fill="'+f+'"':'';
  const p=(d,f)=>'<path d="'+d+'"'+fill(f)+'/>';
  const c=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+fill(f)+'/>';
  const e=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+fill(f)+'/>';
  const box=(x,y,w,h,r,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"'+fill(f)+'/>';
  const turn=(angle,x,y,art)=>'<g transform="rotate('+angle+' '+x+' '+y+')">'+art+'</g>';
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const radial=(n,x,y,art)=>repeat(n,i=>turn(i*360/n,x,y,art));
  const dot=(x,y,r=1.35,f=ink)=>'<g stroke="none">'+c(x,y,r,f)+'</g>';
  const spark=(x,y,r=4,f=gold)=>'<g transform="translate('+x+' '+y+') scale('+r/6+')">'+
    p('M0-6Q.7-.7 6 0Q.7.7 0 6Q-.7.7-6 0Q-.7-.7 0-6Z',f)+'</g>';
  const lines=(...coords)=>p(coords.map(a=>'M'+a.join(' ')).join(''));
  const glyphs={};
  function draw(code,name,...parts){
    if(glyphs[code])throw Error('Duplicate glyph '+code);
    glyphs[code]={name,svg:'<g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+parts.join('')+'</g>'};
  }

  // Three voices, doubles, clouds and reflections
  draw('CRNTRI_C','Three petals in unison',
    radial(3,24,24,p('M24 24C9 13 19 4 24 4S39 13 24 24Z',lilac)+p('M24 24V11')),
    c(24,24,4,sun),dot(24,42),dot(8,15),dot(40,15));
  draw('GEMINOS','Binary stars',
    turn(-32,24,24,e(24,24,21,12)+p('M24 7V14M24 34V41')),
    spark(14,30,7,sun),spark(34,18,7,gold),dot(8,11),dot(40,36));
  draw('PARTCL_C','Bubble chamber',
    p('M4 40Q18 32 22 22C12 15 9 23 14 25Q18 26 17 22M22 22C17 3 35 1 36 11C37 19 26 22 26 14Q26 10 30 11M22 22Q40 20 44 31M22 22C29 32 24 43 34 41Q41 38 35 33'),
    c(22,22,3.8,sun),c(8,12,2,sky),dot(42,19),dot(17,38,2),dot(11,35,1.8,sun),dot(22,4));
  draw('STCHO_C','Butterfly wings',
    p('M24 23C20 11 4 3 4 13Q4 24 15 26C1 33 16 48 24 30C32 48 47 33 33 26Q44 24 44 13C44 3 28 11 24 23Z',sky),
    p('M24 27 11 16M24 27 37 16M24 27 15 34M24 27 33 34M20 6Q24 10 24 19Q24 10 28 6'),e(24,25,2.4,8,sun));
  draw('ReversRv','Rain falling upwards',
    e(24,39,19,4),e(24,38,9,2,sky),p('M24 28C22 23 16 19 16 13A8 8 0 0 1 32 13C32 19 26 23 24 28Z',sky),
    p('M20 13Q20 10 23 9M24 32v3M9 29V17m-4 4 4-4 4 4M39 31V21m-4 4 4-4 4 4'),dot(35,12,2,sun));
  draw('PP_DLY_M','Table tennis rally',
    p('M7 23Q15 1 24 25Q33 1 41 23M21 25h6'),c(15,13,3.5,sun),
    turn(40,11,32,box(9,31,4,11,1,paper)+e(11,28,7,8,rose)+p('M6 33h10')),
    turn(-40,37,32,box(35,31,4,11,1,paper)+e(37,28,7,8,sky)+p('M32 33h10')));
  draw('SHMR_PLT','Stairway of stars',
    p('M5 41V32H14V24H23V16H32V8H43V41Z',lilac),p('M14 32v9m9-17v17m9-25v25'),
    spark(12,13,8,gold),spark(23,6,3.5,sun),dot(6,23),dot(37.5,35,2,sun));
  draw('DUOPHA1U','Paired eclipses',
    turn(-35,24,24,c(15,24,12,sky)+c(33,24,12,gold)+p('M24 16A12 12 0 0 0 24 32A12 12 0 0 0 24 16Z',ink)),
    p('M6 17Q9 8 19 6M42 31Q39 40 29 42'),dot(19,6,2,sun),dot(29,42,2,sun));
  draw('CRN_CHO','New growth',
    p('M24 34C9 35 5 26 5 17Q22 17 24 34ZM24 28Q24 10 43 10Q43 28 24 28Z',leaf),
    p('M13 24 24 34V22M24 28 36 17M24 33V42M13 42h22'),
    c(17,10,5,gold),p('M6 38h6m24-5h5'));
  draw('SLPBKD_C','A single ricochet',
    p('M5 8 37 24 14 36M17 28l-3 8 9 2'),p('M41 10v28M37 10h7M37 38h7'),
    c(9,10,4,sun),c(36,24,3,gold),p('M5 20l8 4m-9 2 4 2'));
  draw('STDELAY','Different pendulum periods',
    p('M6 7h36M18 7 9 25M30 7 38 35M17 29Q23 27 25 22M30 41Q24 41 21 38'),
    c(18,7,2,paper),c(30,7,2,paper),c(9,25,5,sky),c(38,35,5,sun),dot(28,41));
  draw('AMBENC_C','Breeze through an open window',
    p('M8 36V7H34V39H7M21 7v15M8 21h26'),p('M34 7 43 12V43L34 39Z',sky),
    p('M4 28H23Q30 28 28 23M11 33H21Q25 33 25 36'),c(15,14,3.5,gold));
  draw('CHURCH_C','Cathedral spire',
    p('M5 42V27L16 20H32L43 27V42Z',lilac),box(16,19,16,23,0,paper),
    p('M14 19 24 5 34 19Z',sky),p('M20 42V36Q24 29 28 36V42M10 31v5m28-5v5M24 5V2'),
    c(24,25,3,sun));
  draw('LOFI_REV','Dissolving pixels',
    p('M6 36V24H12V17H18V10H25V17H31V24H25V30H19V36Z',rose),
    box(30,6,6,6,0,gold),box(36,17,5,5,0),box(31,29,6,6,0,sun),
    p('M5 42h17m5 0h4'),dot(40,40,2),dot(13,8));
  draw('DETUNE_C','Mismatched tuning forks',
    turn(-10,14,23,p('M7 7V22A7 7 0 0 0 21 22V7M14 29v12')+c(14,40,2.3,sun)),
    turn(10,34,23,p('M27 12V22A7 7 0 0 0 41 22V12M34 29v12')+c(34,40,2.3,sky)));
  draw('PLTREV_C','Stack of porcelain plates',
    repeat(3,i=>'<g transform="translate(0 '+(12-i*6)+')">'+p('M4 17C4 33 44 33 44 17Z',i===1?sky:paper)+e(24,17,20,7,paper)+'</g>'),
    e(24,17,12,3,sky),spark(38,9,5,gold));
  draw('HDHALL_C','An arcade of arches',
    p('M5 41V23A19 19 0 0 1 43 23V41Z',sky),p('M10 41V23A14 14 0 0 1 38 23V41Z',paper),
    p('M15 41V23A9 9 0 0 1 33 23V41ZM20 41V24A4 4 0 0 1 28 24V41Z'),
    p('M5 27h10m18 0h10M24 5v9'),dot(24,35,2.5,sun));
  draw('CAVE','Limestone cavern',
    p('M4 40 6 22 14 9 29 6 40 14 44 40Z',lilac),
    p('M11 40 13 26 17 19 20 27 23 15 26 20 30 13 35 24 38 40Z',paper),
    p('M17 40 20 33 23 40M30 40l2-10 3 10'),dot(26,27,2,ink),p('M5 44h38'));
  draw('AUTOPN_C','A swinging skillet',
    turn(-13,24,28,p('M26 27H43Q47 27 43 31H26Z',gold)+c(17,29,12,sky)+p('M14 22Q23 19 24 27Q27 35 18 36Q8 36 10 28Z',paper)+c(17,29,3.5,sun)),
    p('M6 15Q22-2 39 13M6 9v6h6M33 13h6V7'));
  draw('BITCRUSH','Mortar and pestle',
    p('M20 26 35 6Q39 1 43 6Q45 9 40 13L25 27Z',gold),p('M16 37 14 42H34L32 37',paper),
    p('M5 23H43Q41 39 24 39T5 23Z',sky),p('M11 28q2 5 7 6'),
    box(8,14,5,5,0,sun),box(17,8,4,4,0),dot(20,18,1.8));
  draw('ICEDLY_C','Melting ice cube',
    p('M7 13 23 5 40 13V30L24 39 7 30Z',sky),p('M7 13 24 21 40 13 23 5Z',paper),
    p('M24 21V39M12 19v8l6 3M29 26l5-3M5 39q6 4 12 3M30 42h10'),
    spark(39,10,5,gold));
  draw('RNDMFLTR','Dice in a funnel',
    turn(18,24,12,box(17,5,14,14,3,gold)+dot(20.5,8.5)+dot(24,12)+dot(27.5,15.5)),
    p('M5 22H43L28 34V41L20 44V34Z',sky),p('M13 26h21M21 34h6'),dot(9,14,2),dot(40,10,2,sun));
  draw('SEQFLTR','Seed tray sequence',
    p('M4 31H44L41 40H7Z',rose),p('M16 31l1 9m15-9-1 9M10 31v-5M24 31V19M38 31V10'),
    p('M10 27Q4 27 4 21Q10 21 10 27M24 25Q15 25 15 16Q24 16 24 25M24 20Q24 13 31 13Q31 20 24 20M38 16Q30 16 30 7Q38 7 38 16M38 11Q38 4 44 4Q44 11 38 11',leaf),c(10,10,4,gold));
  draw('RINGMOD','Saturn’s rings',
    c(24,24,13,gold),turn(-25,24,24,p('M12 19C-12 26 14 36 40 29Q53 24 36 19M12 22Q-3 28 25 27Q46 26 36 22',paper)),
    spark(9,10,4),dot(38,38,2,sun),dot(29,17));

  // Pitch, doubling and modulation
  draw('PLYLIGHT','Prism and spectral lines',
    p('M7 39 23 8 39 39Z',sky),p('M3 19 15 24 31 23 45 15M33 26 45 24M34 29 45 32'),
    dot(4,19,2,sun),spark(36,9,4));
  draw('PLYOCT','Two layers of honeycomb',
    repeat(2,i=>'<g transform="translate('+[4,21][i]+' 0)">'+p('M3 11 11 6 19 11V21L11 26 3 21ZM3 21V31L11 36 19 31V21',i?gold:paper)+p('M11 26v10')+'</g>'),
    p('M12 41h24'),dot(15,16,2,sun),dot(32,16,2));
  draw('MONOSYN','Unicellular organism',
    e(24,24,17,14,leaf),p('M8 19Q1 14 6 9M12 14 9 8M18 10V4M26 10l2-6M33 12l5-6M39 17l5-2M41 24h4M38 32l5 4M32 37l3 5M24 38v6M15 36l-4 5M9 31l-6 3M7 25H3'),
    c(20,23,6,paper),dot(20,23,3,sun),c(31,29,2.5),dot(31,19));
  draw('Z_ORGAN','Pipe garden',
    repeat(5,i=>box(6+i*7,[6,13,20,13,6][i],7,[31,24,17,24,31][i],2,[sky,paper,gold,paper,sky][i])),
    p('M5 41H43M9.5 13v5m7 1v5m7 2v5m7-12v5m7-11v5'));
  draw('Z_TRON','Lightning in a flask',
    p('M17 5H31M19 5V18L6 38Q4 42 10 42H38Q44 42 42 38L29 18V5'),
    p('M14 26Q22 21 34 26L42 38Q44 42 38 42H10Q4 42 6 38Z',leaf),
    p('M27 14 17 30H23L21 38 32 23H26Z',gold),dot(37,13,2),dot(9,18));
  draw('A_FILTER','Aperture blades',c(24,24,19),radial(6,24,24,p('M19 15H41')),c(24,24,8,sun));
  draw('B_ATWAH','Opening clam',
    p('M5 29C0 18 7 11 13 12Q18 3 24 9Q32 3 36 13Q46 14 43 29Z',rose),
    p('M13 12 20 25M24 9V23M36 13 28 25M5 29Q24 50 43 29Z',sky),c(24,27,6,paper),dot(22,25));
  draw('OCTAVE_C','Octopus',
    p('M14 25C5 1 43-2 34 25Q32 31 24 31T14 25Z',rose),
    p('M14 24Q7 32 4 24M15 27Q10 38 5 34M18 30Q15 43 10 39M22 31Q22 44 18 42M34 24Q41 32 44 24M33 27Q38 38 43 34M30 30Q33 43 38 39M26 31Q26 44 30 42'),
    dot(19,20,2),dot(29,20,2));
  draw('B_MOCT','Diving bell',
    p('M24 3V9M5 34q5-2 10 0t10 0t10 0t9 0M10 41q5-2 10 0t10 0t10 0'),
    p('M11 30V22A13 13 0 0 1 37 22V30Z',gold),box(8,28,32,4,2,paper),c(24,20,5,sky),dot(8,11),c(40,6,2));
  draw('B_OCTAVE','Iceberg below the surface',
    p('M9 20 19 6 27 15 31 12 40 20Z'),p('M8 24H40L33 35 23 43 13 36Z',sky),
    p('M3 20h42M13 24l10 19 3-13 9-6M19 6l1 14'),dot(36,7,3,sun));
  draw('CHORUS_C','Flock in formation',
    p('M4 23Q12 21 16 30Q20 21 28 23M21 12Q27 11 32 18Q36 11 44 12M25 33Q31 32 35 39Q39 32 44 33'),
    c(11,11,6,gold));
  draw('CLONECHO','Twin seedlings',
    repeat(2,i=>'<g transform="translate('+i*21+' 0)">'+p('M6 28H21L19 41H8Z',rose)+p('M13 28V15M13 23Q4 23 4 14Q13 14 13 23M13 17Q13 7 22 7Q22 17 13 17Z',leaf)+'</g>'));
  draw('SUPERC_C','Single supernova',
    radial(8,24,24,p('M24 4v5')),spark(24,24,16,gold),c(24,24,4,sun));
  draw('ANA234_C','Warm filament',
    p('M17 34C17 28 9 27 9 18A15 15 0 1 1 39 18C39 27 31 28 31 34Z',gold),
    p('M21 34 17 16 22 21 25 16 28 21 31 16 27 34M18 38h12m-9 4h6'));
  draw('VTGCE','Bellows camera',
    box(6,12,35,26,3,sky),box(12,7,9,5,1.5,paper),c(24,25,11,paper),c(24,25,7,lilac),
    p('M20 24q1-3 4-3M8 18h5M8 31h5M35 31h4'),dot(36,17,2,sun));
  draw('CE_CHO5','Five-petalled bloom',
    radial(5,24,24,e(24,14,6,10,rose)+p('M24 12v7')),c(24,24,5,gold),dot(24,24));
  draw('B_CHORUS','Lily pads',
    p('M6 36Q12 34 18 36T30 36T42 36M14 42h20'),
    p('M22 30C2 34 1 17 12 14Q22 13 25 21L18 22ZM27 26 28 17 24 15C30 3 44 11 43 19Q42 29 27 26Z',leaf),
    c(24,29,4,gold));
  draw('ENSEMBLE','Star cluster',p('M8 29 17 10 27 22 40 13 35 37 8 29 27 22 35 37'),
    spark(8,29,6),spark(17,10,7,sky),spark(27,22,6,sun),spark(40,13,5),spark(35,37,6,lilac));
  draw('B_ENSMBL','School of fish',
    repeat(3,i=>'<g transform="translate('+[5,20,7][i]+' '+[10,24,37][i]+')">'+p('M0-5 7 0Q15-11 24 0Q15 11 7 0L0 5Z',[sky,gold,sky][i])+dot(18,-1)+'</g>'));
  draw('BENDC_C','Bent spoon',turn(35,24,24,e(23,13,7,11,sky)+p('M23 24C23 29 13 23 15 30L22 42Q28 46 28 39L22 31Q31 32 26 23M20 9l-1 5')),p('M7 11l4 4M15 5l1 6M4 20h6'));
  draw('SILKYCHO','Silkworm cocoon',p('M6 8Q28 14 41 5M22 10v5'),p('M28 10Q41 8 42 23Q30 23 28 10Z',leaf),
    turn(12,20,28,e(20,28,10,15,gold)+p('M12 20 30 30 11 33 28 38M27 18 10 27 27 35')));
  draw('MIRAGECH','Desert mirage',
    c(30,14,9,gold),p('M4 30Q15 12 26 25Q35 18 44 30Z',rose),
    p('M5 35Q13 32 21 35T37 35H43M12 41Q20 38 28 41T39 41M9 10h6m-3-3v6'));
  draw('B_DETUNE','Offset strata',
    p('M4 13 20 6 37 13 21 20Z',sky),p('M11 24 27 17 44 24 28 31Z',gold),
    p('M4 35 20 28 37 35 21 42Z',lilac));
  draw('TREM70','Oscillating spring',
    p('M11 5h26M24 5v5L14 12 34 16 14 20 34 24 14 28 24 30V33'),c(24,38,5,sun),
    p('M6 12v21m-3-3 3 3 3-3m30-13 3-3 3 3m-3-3v21'));
  draw('TREMOLO','Citrus wheel',c(24,24,19,sun),c(24,24,15,gold),radial(8,24,24,p('M24 9V22')),c(24,24,3,paper));
  draw('DUOTREM','Twin metronomes',
    p('M4 39 12 10H16L22 39ZM26 39 32 10H36L44 39Z',lilac),
    p('M14 34 5 9M34 34 43 6M6 34h14m8 0h14'),c(8,17,3,sun),c(40,15,3,gold));
  draw('PHASER_C','Lunar phases',
    c(24,24,18,sky),p('M24 6A18 18 0 0 0 24 42C12 36 12 12 24 6Z',paper),
    p('M24 6A18 18 0 0 1 24 42C35 36 35 12 24 6Z',ink),spark(39,9,6,gold),c(22,30,3));
  draw('STONEPHA','Balanced river stones',
    e(24,38,19,5,sky),turn(-9,23,28,e(23,28,13,5,lilac)),
    turn(12,26,18,e(26,18,9,5,paper)),c(24,9,4,sun),p('M10 38h6'));
  draw('WRPPHASE','Vanishing point',
    p('M4 8 18 20M44 8 30 20M4 40 18 28M44 40 30 28M4 24H15M33 24h11M24 4v11m0 18v11M12 4l9 12m6 16 9 12M35 4l-7 11M20 33l-7 11'),c(24,24,5,lilac),dot(24,24,2,sun));
  draw('THEVIB_C','Lava lamp',p('M18 5H30L37 33H11Z',lilac),
    p('M17 9H31L30 5H18ZM16 33H32L36 42H12Z',paper),
    p('M13 33Q17 30 18 26C19 19 29 24 26 29Q25 32 34 33Z',rose),c(26,16,3.5,sun));
  draw('FLANGER','Jet trails',turn(35,24,24,
    p('M22 18Q24-8 26 18L42 28V32L26 28V35L31 39V42L24 40 17 42V39L22 35V28L6 32V28Z',sky)+
    p('M12 35v7m24-7v7M24 13v6')));
  draw('B_FLNGR','Manta ray',
    p('M4 13Q13 17 20 12L21 8 24 12 27 8 28 12Q35 17 44 13Q40 27 24 31Q8 27 4 13Z',sky),
    p('M24 31Q25 44 37 40M15 20l5 4M33 20l-5 4'),dot(21,16),dot(27,16));
  draw('VINFLN_C','Propeller aeroplane',
    p('M6 17 12 24H36Q43 24 43 29H11L5 27Z',gold),
    p('M16 17H36M20 17l3 7 6-7 3 7M14 30h25M43 20v16M3 9h15M6 13h7'),
    c(18,34,3),c(33,34,3));
  draw('B_VFLNG','Pocket submarine',
    box(5,19,35,17,8,gold),p('M39 26 44 22V33L39 29M16 19V14H27V19M21 14V8h6'),
    c(15,27,4,sky),c(27,27,3,sky),p('M4 41h24m5 0h6'),c(34,12,2),dot(39,6));
  draw('BFFLNGR2','Two blades',
    turn(38,24,24,p('M24 24C10 1 32-4 26 16ZM24 24C38 47 16 52 22 32Z',sky)+c(24,24,4,sun)),
    p('M5 23Q5 10 19 6M43 25Q43 38 29 42M4 17l1 6 6-2m26 6 6-2 1 6'));
  draw('KKFLNG1U','Penalty kick',
    c(18,27,14,paper),p('M18 20 25 25 22 33H14L11 25Z',leaf),
    p('M18 20v-7M25 25l6-2M22 33l4 5M14 33l-4 5M11 25l-6-2M28 12l6-7M34 16l9-4M36 21h7'));
  draw('DYNFLNGR','Anemometer',
    p('M24 20V43M16 43H32'),radial(3,24,20,p('M24 20V8M18 8Q18 19 30 8Z',sky)),
    c(24,20,3,sun),p('M4 13h7m24-5h7m-6 6h9'));
  draw('VIBRAT_C','Wobbling jelly',
    e(24,37,20,5),p('M8 36 13 16Q24 9 35 16L40 36Q32 41 24 37Q16 41 8 36Z',rose),
    e(24,16,11,4,gold),p('M20 20 17 34M28 20 31 34M9 10 5 18M39 10l4 8M14 5l-3 3m23-3 3 3'));
  draw('SWELLVIB','Breaking wave',
    p('M4 36C21 33 12 8 31 8Q41 8 44 21C33 11 25 28 43 36Z',sky),
    p('M4 41h39M12 36Q23 31 23 22M22 36Q27 31 26 25M32 13Q26 12 23 16'),
    c(10,13,5,gold),dot(40,28,2),dot(13,25));
  draw('HPS_C','Harmony of the spheres',
    c(24,24,18),c(24,24,11),c(24,24,5,gold),c(13,9.7,4,sky),c(35,24,3,sun),c(18,33,2.5,leaf),p('M39 6h6m-3-3v6'));
  draw('SLICER_C','Sliced loaf',
    p('M5 35V24Q5 10 19 10H30Q43 10 43 24V35Z',gold),
    p('M5 24Q7 16 14 16Q24 16 23 27V35H5Z',paper),
    p('M11 13Q28 9 29 26V35M21 10Q35 11 35 25V35M5 40h38'),dot(11,25),dot(16,30));
  draw('LOOPROLL','Cinnamon roll',
    p('M6 21C6 3 42 3 42 21V30C42 45 6 45 6 30Z',gold),
    p('M42 21C42 36 6 36 6 20C6 8 36 9 36 21C36 29 13 30 13 20C13 14 29 14 29 20Q29 24 21 22M13 29v8'));
  draw('BOMBER','Meteor strike',
    p('M4 41 16 36 9 26 21 33 27 22 29 34 43 28 36 37 44 41Z',gold),
    c(15,18,6,sun),p('M7 6l4 5M17 4l5 7M4 16l3 3M35 9v8m-4-4h8'),dot(42,22,1.8));
  draw('RTCLOSET','Rotating fan',
    c(24,24,19),radial(3,24,24,p('M24 24Q14 7 25 9Q38 11 24 24Z',leaf)),
    c(24,24,3,sun));
  draw('LINESEL','Railway points',
    p('M7 43V6H15V43M15 36 42 9 36 3 15 24',sky),
    p('M4 10h14M4 16h14M4 39h14M25 11l10 10M31 5l10 10'),
    c(36,34,5,sun),p('M36 39v4'));

  // Echo, time and repetition
  draw('DELAY_C','Hourglass',
    p('M9 5H39M9 43H39M13 5Q12 18 22 24Q12 30 13 43H35Q36 30 26 24Q36 18 35 5'),
    p('M16 13H32L24 23ZM14 42 24 34 34 42Z',gold),dot(24,27),dot(24,31));
  draw('ANDLY_C','Pendulum clock',
    p('M10 40V18A14 14 0 0 1 38 18V40ZM6 43h36',rose),
    c(24,17,9,paper),p('M24 11v6l5 2M24 26l-4 8'),c(20,34,3,gold));
  draw('TAPECH_C','Open reels',
    p('M3 18V24Q3 37 15 37H33Q45 37 45 24V18M16 41h16'),
    repeat(2,i=>c(13+i*22,18,10,i?sky:gold)+radial(3,13+i*22,18,c(13+i*22,12,2,paper))+dot(13+i*22,18)),
    c(14,34,3),c(34,34,3));
  draw('TPEC3_C','Three tape guides',
    p('M4 14H40C47 14 45 34 36 34H8C2 34 2 21 9 21H37'),
    repeat(3,i=>c(11+i*13,27.5,6,[sky,rose,gold][i])+dot(11+i*13,27.5,2)),
    p('M12 8h17l-4-4m4 4-4 4'));
  draw('AC_TPECH','Wood grain',
    p('M9 31Q-2 15 15 9C24 5 29 2 37 11S47 35 34 40Q16 47 9 31Z',gold),
    turn(-30,24,24,e(24,24,13,15)+e(24,24,8,10)+e(24,24,3,5,rose)),p('M24 24 12 15'));
  draw('DUADLY_C','Double helix',
    p('M11 4C11 18 37 15 37 24S11 30 11 44M37 4C37 18 11 15 11 24S37 30 37 44'),
    p('M12 8h24M16 12h16M16 20h16M11 24h26M16 28h16M16 36h16M12 40h24'),
    c(24,16,3,sun),c(24,32,3,sky));
  draw('MLTTPDLY','Leaky taps',
    p('M4 13H37Q42 13 42 18V22H36V19H5ZM13 13V8m-5 0h10M7 19v4h6v-4M22 19v4h6v-4',sky),
    repeat(3,i=>'<g transform="translate('+(10+i*14)+' '+[27,34,30][i]+')">'+p('M0 0Q-7 9 0 9T0 0Z',i===1?gold:sky)+'</g>'));
  draw('SOFTEC_C','Feather',
    p('M11 36Q5 17 34 5L43 4Q43 14 37 20L30 22 34 24Q29 33 11 36Z',sky),
    p('M5 43 36 11M20 27v-9M25 22v-8M17 31h9M10 42h20'));
  draw('SMS_DLY','Soft serve',
    p('M13 24 24 44 35 24Z',gold),p('M14 26l13 11M21 26l8 7M17 32l7-7'),
    p('M11 26Q3 21 14 17Q9 12 20 10Q26 9 23 4Q36 7 33 15Q42 17 37 21Q43 26 34 26Z',paper),
    p('M14 17 33 15M12 22 37 21'),dot(24,13,1.8,sun));
  draw('STOMPDLY','Footprints in sand',
    turn(-18,13,20,e(13,18,6,9,rose)+e(13,31,4,3,gold)+dot(17,7,2.2)+dot(12,6,1.6)+dot(8,8)),
    turn(18,34,28,e(34,26,6,9,sky)+e(34,39,4,3,gold)+dot(30,15,2.2)+dot(35,14,1.6)+dot(39,16)));
  draw('RVRSDL_C','Time running backwards',
    p('M8 17A18 18 0 1 1 7 30M8 7V17H18'),c(25,24,12,sky),
    p('M25 15v9h-8'),dot(25,24,2.6,sun));
  draw('MODDLY_C','Wind sock',
    p('M8 43V9M4 43h12M8 15 16 8M8 15 16 23'),c(8,7,2.5,sun),
    p('M16 8C27 7 32 21 44 18L42 26Q30 29 16 23Z',rose),
    p('M23 10 22 24M31 15 30 26M17 33h14m-7 5h16'));
  draw('MODDLY2','Two kites',
    p('M7 19 12 4 26 11 21 28Z',gold),p('M12 4 21 28M7 19l19-8M21 28Q10 30 13 42'),
    p('M26 24 37 13 44 23 32 35Z',sky),p('M37 13 32 35M26 24l18-1M32 35q-7 0-7 8'));
  draw('FLTDLY_C','Pour-over coffee',
    p('M6 8H42L31 24H17Z',gold),p('M10 24H38M14 29V38Q14 42 18 42H30Q34 42 34 38V29H14M34 31Q46 30 41 36L34 38M17 13l5 7m9-7-4 7'),
    dot(24,26.5,1.4,sun),p('M15 35H33'));
  draw('FLTERPPD','Ball through hoops',
    e(10,24,5,13,sky),e(38,24,5,13,sky),p('M4 24H44M15 5l-5 6-5-6M33 43l5-6 5 6'),c(24,24,6,sun));
  draw('LOFIDLY','Warped vinyl',
    c(24,24,19,lilac),c(24,24,7,gold),dot(24,24,2),
    p('M10 22Q11 12 22 10M14 22Q15 16 21 14M26 38Q36 37 38 26M27 34Q33 33 34 27M34 4 29 15 37 13 33 22'));
  draw('PITDLY_C','Rising balloons',
    p('M11 34q-3 3 0 8M24 27q-4 6 0 12M37 19q-4 6 0 12'),
    repeat(3,i=>e(11+i*13,26-i*7,6,8,[sky,gold,rose][i])+dot(9+i*13,23-i*7,1.3,paper)));
  draw('TREMDLY','Blinking lighthouse',
    p('M16 42 20 19H28L32 42Z',paper),p('M18 29 29 23 30 30 17 37Z',rose),
    p('M14 19H34M18 19V11H30V19M15 11 24 5 33 11ZM5 42H43M11 13 4 10M11 17 4 20M37 13 44 10M37 17 44 20'),dot(24,15,2,sun));
  draw('PHASDL_C','Moon dial',
    c(24,24,19),p('M26 10A14 14 0 1 0 38 28Q20 32 26 10Z',lilac),
    spark(32,18,5),dot(17,31,2,sun),p('M24 5v3M5 24h3M24 40v3M40 24h3'));
  draw('DRV_ECO','Headlights on a winding road',
    c(32,12,8,gold),p('M5 19H43M22 19Q3 25 22 29T13 43H35Q54 32 29 27T25 19Z',sky),p('M22 23h3M29 32l4 2M28 39l-5 3'));
  draw('APANDL_C','Garden sprinkler',
    p('M24 29Q13 1 5 17M24 29Q35 1 43 17M24 29V6M13 42H35L32 36H16Z'),
    box(19,28,10,8,2,leaf),dot(5,22,2,sky),dot(43,22,2,sky),dot(13,18),dot(35,18),dot(24,5,2,sun));
  draw('SLATDL_C','Snail',
    c(19,23,13,gold),p('M28 25Q29 14 19 15C9 16 9 30 19 30Q26 30 23 23Q22 20 18 22'),
    p('M4 40Q11 34 19 36Q31 37 34 26C36 20 44 23 42 30L36 40Z',leaf),
    p('M36 24 34 17M40 24l3-7'),dot(34,16,2),dot(43,16,2));
  draw('DYNADLY','An outgoing tide',
    p('M4 24Q14 15 24 24T44 24M4 32Q14 23 24 32T44 32M4 40Q14 31 24 40T44 40'),
    p('M9 17V5M5 9l4-4 4 4M39 5v12m-4-4 4 4 4-4'),c(24,13,6,sky));
  draw('HLDDLY_M','Sand stopped in time',turn(90,24,24,
    p('M9 5H39M9 43H39M13 5Q12 18 22 24Q12 30 13 43H35Q36 30 26 24Q36 18 35 5Z',paper)+
    p('M24 5H35L32 16 24 24ZM24 24 32 32 35 43H24Z',gold)),p('M21 5v6m6-6v6'));
  draw('TGHLDDLY','Snap trap',
    p('M24 42V30M24 40Q9 39 8 31Q18 30 24 40M24 36Q34 32 39 35Q33 41 24 40',leaf),
    p('M24 30Q3 31 4 11L24 23 44 11Q44 31 24 30Z',leaf),
    p('M7 13V8M13 16V11M19 20V15M29 20V15M35 16V11M41 13V8'),c(24,9,4,sun));

  // Reflections, rooms and open spaces
  draw('ROOM_C','A quiet corner',
    p('M5 6 24 11V33L5 42Z',sky),p('M24 11 43 6V42L24 33M5 42H43'),
    p('M29 36V17L39 15V40Z',gold),dot(32,27),p('M11 14l7 2v8l-7-1Z',paper));
  draw('BRGTROOM','Morning light',
    p('M8 6H35V32H8Z',sky),c(26,15,5,gold),
    p('M8 19h27M20 6v26M4 32H40M8 33l8 9H44L35 33',gold),p('M20 32l9 10'));
  draw('TiledRm','Glazed tiles',
    repeat(3,y=>repeat(3,x=>box(5+x*13,5+y*13,12,12,1,(x+y)%2?paper:sky))),
    p('M18 24 24 18 30 24 24 30Z',gold),spark(37,10,6));
  draw('SPRING_C','A coil on the rebound',
    p('M12 43H36M24 43v-6M24 10V4m-6 5 6-5 6 5'),
    repeat(4,i=>turn(-12,24,16+i*6,e(24,16+i*6,14,4))),dot(39,7,2,sun));
  draw('Spring63','Spring blossom',
    p('M24 40V24M24 36Q10 36 7 26Q19 23 24 36M24 39Q26 29 40 29Q39 39 24 39Z',leaf),
    p('M13 5 20 11 24 4 28 11 35 5V15Q35 25 24 25T13 15Z',rose),
    p('M13 15q10 0 11 10M35 15q-10 0-11 10M13 43H35'));
  draw('FDSPRING','Twin springs',
    p('M4 9H44M4 39H44M13 5V9M35 5V9M13 39v4m22-4v4'),
    repeat(2,i=>'<g transform="translate('+22*i+' 0)">'+p('M13 9v4L5 16 21 21 5 26 21 31 13 34V39')+c(13,9,3,i?sky:sun)+'</g>'));
  draw('HALL_C','Concert hall',
    p('M4 17 24 5 44 17Z',gold),dot(24,12,2),p('M7 21H41M7 38H41M4 42H44'),
    repeat(4,i=>box(9+i*9,21,3,17,0,lilac)));
  draw('BRGTHALL','Glass atrium',
    p('M5 41V19L24 5 43 19V41Z',sky),p('M5 19H43M14 41V19L24 5 34 19V41M24 5V41M5 30H43'),
    spark(34,20,8,gold),spark(11,10,4));
  draw('Arena','Stadium',
    p('M4 18 9 35Q24 47 39 35L44 18Z',rose),
    e(24,18,20,10,paper),e(24,18,13,5,leaf),p('M24 13v10M11 26l3 11M20 28l1 12M28 28l-1 12M37 26l-3 11'));
  draw('CHAMB_C','An echo chamber',
    p('M6 14 24 5 42 14V34L24 43 6 34Z',lilac),
    p('M6 14 24 23 42 14M24 23V43'),e(15,26,4,7,paper),p('M30 32q7-9 0-11m5 10q6-8 0-12'));
  draw('AIR_C','Air currents',
    p('M5 18H27A7 7 0 1 0 20 11M4 24H36A6 6 0 1 0 32 14M12 30H26A6 6 0 1 1 20 36'),
    p('M33 40Q30 29 44 29Q43 40 33 40Z',leaf),p('M33 40l6-6'),dot(9,11,2,sun));
  draw('ERLREF_C','Sunrise on a lake',
    p('M9 26A15 15 0 0 1 39 26Z',gold),
    p('M4 26H44M24 3V7M9 8l3 4M39 8l-3 4M4 16l3 2M44 16l-3 2M12 31h24M16 36h16M20 41h8'));
  draw('SLAPBACK','Skipping stones',
    p('M4 25Q13-6 22 25Q29 5 36 25Q40 15 44 25'),
    e(11,32,8,2.5,sky),e(27,30,5,1.8),e(39,30,3,1.4),p('M12 39h21M37 39h4'),turn(-12,22,25,e(22,25,5,2.5,sun)));
  draw('GATERV_C','Garden gate',
    p('M9 41V21Q24 6 39 21V41Z',leaf),
    p('M15 17V41M21 15V41M27 15V41M33 17V41M9 25H39M9 36H39'),
    box(4,13,5,28,1,paper),box(39,13,5,28,1,paper),c(6.5,10,3,gold),c(41.5,10,3,gold));
  draw('HLDVRB1U','Snow globe',
    c(24,21,17,sky),p('M10 31 19 17 25 25 30 20 38 32Q24 42 10 31Z',paper),
    p('M12 35H36L40 43H8Z',rose),spark(25,12,4),dot(14,15),dot(34,17),dot(28,30));
  draw('SPCHOL_C','Accretion disc',
    c(24,24,13,gold),c(24,24,10,ink),turn(-25,24,24,
      p('M10 20C-4 23 1 29 24 29S52 23 38 20Q48 25 24 25T10 20Z',rose)),
    spark(11,8,5),dot(39,37,2),dot(33,41));
  draw('MODREV','Aurora borealis',
    p('M4 12C15 26 22-4 31 12Q38 21 44 10V22Q37 34 29 23C21 14 14 43 4 26Z',leaf),
    p('M5 19C15 33 23 2 30 18Q38 28 43 16M5 42 17 31 25 39 34 30 44 42Z',sky),spark(11,8,4));
  draw('Echo','Mountain echoes',
    p('M4 40 12 13 24 40ZM24 40 36 13 44 40Z',sky),
    p('M9 24l4-3 5 5M31 24l5-3 3 3M20 12Q26 16 20 20M24 8Q34 16 24 24'),dot(16,16,2,sun));
  draw('TremRv','Pulsar',
    turn(30,24,24,p('M24 24 20 4H28ZM24 24 20 44H28Z',gold)+e(24,24,18,5)+c(24,24,7,lilac)),
    p('M5 11Q10 5 18 5M43 37Q38 43 30 43'),dot(24,24,2.2,sun));
  draw('HolyFLRB','Halo and wings',e(24,10,12,5,gold),
    p('M24 38Q21 23 4 18Q4 36 24 38Q27 23 44 18Q44 36 24 38Z',sky),
    p('M11 25 24 38 37 25'),spark(24,22,5));
  draw('DynaRev','Pressure front',
    p('M11 27A7 7 0 0 1 11 13A11 11 0 0 1 32 14Q44 11 44 21Q43 27 37 27Z',sky),
    p('M24 21 17 34H23L20 44 33 29H26L31 21Z',gold),
    p('M10 32l-3 5m31-5-3 5M14 40l-1 2'));
  draw('Shimmer','Sun glints',
    spark(19,17,12,gold),spark(36,9,5,sun),spark(36,24,6,sky),
    p('M4 34q5-4 10 0t10 0t10 0t10 0M9 41q5-4 10 0t10 0t10 0'));
  draw('MangleSp','Torn orbit',
    p('M17 7Q5 10 6 23T19 39L15 30 22 25 13 18 20 16Z',lilac),
    p('M28 5 23 15 32 18 25 26 31 32 25 41Q44 39 42 21Q40 7 28 5Z',rose),
    turn(-23,24,24,p('M7 20C-7 32 55 31 41 20')),dot(23,21,2,sun));
  draw('DualRev','Twin rainstorms',
    p('M7 23C2 30 5 39 14 39S26 30 21 23L14 12Z',sky),
    p('M27 15C22 22 25 31 34 31S46 22 41 15L34 4Z',lilac),
    p('M9 30q0 4 4 4M29 22q0 4 4 4M25 36h17M8 44h20'));

  // Dynamics and thresholds
  draw('COMP','Sandwich press',p('M6 15H42M6 33H42M24 4v7m-4-4 4 4 4-4M24 44v-7m-4 4 4-4 4 4'),
    box(9,19,30,10,4,gold),p('M9 24q5-3 10 0t10 0t10 0'));
  draw('RACKCOMP','Book press',
    p('M6 42V12H42V42M3 42H45M24 5V26M15 5H33M20 17l8-3m-8 8 8-3'),
    box(11,26,26,5,1,sky),box(13,31,22,7,1,gold),p('M18 34h17'));
  draw('GRAYCOMP','Graphite under pressure',
    p('M5 20 14 12H34L43 20 24 37Z',lilac),
    p('M5 20H43M14 12l10 25 10-25M17 20l7-8 7 8M14 6H34M14 42h20'));
  draw('OPTCOMP','Optics bench',
    e(24,24,7,19,sky),p('M4 10H24L43 24 24 38H4M4 24H43M24 9v30'),
    c(43,24,2.5,sun));
  draw('160_COMP','Pressure gauge',
    c(24,22,18),p('M11 22A13 13 0 0 1 37 22M14 15l3 2M24 9v4m11 2-3 2M24 25l9-10M18 32h12M16 43H32'),c(24,25,3,sun));
  draw('DUAL_CMP','Rolling mill',
    c(24,14,9,sky),c(24,34,9,gold),p('M4 19 17 24 4 29ZM32 24H44M39 20l5 4-5 4'),c(24,14,3,paper),c(24,34,3,paper));
  draw('MB_COMP','Layer cake',
    p('M6 21 23 10 42 21V38H6Z',gold),
    p('M6 21H42M6 27H42V32H6ZM3 42H45',rose),c(23,11,4,sun),p('M23 7q1-3 6-4'));
  draw('Limiter','Glass ceiling',
    p('M5 9H43V15H5Z',sky),p('M5 41 14 23 20 33 29 15 43 41ZM12 41H38',gold),
    p('M11 5h8m4 0h8M35 5h3'));
  draw('OrangLim','Citrus press',
    p('M5 26H43L38 33H10ZM13 33H35V42H13Z',sky),
    p('M9 21A15 15 0 0 1 39 21Z',sun),p('M17 21Q24 4 31 21M24 21v-9M9 26h30M18 37h12'));
  draw('ZNR','Sleeping moon',
    p('M21 6C-1 11 0 43 25 42Q37 42 43 28C20 37 12 16 21 6Z',gold),
    p('M25 17h7l-7 7h7M33 5h9l-9 8h9M10 26q3 4 6 1'));
  draw('N_GATE','Sluice gate',p('M7 41V9H41V41M24 9V4M17 4h14'),
    box(12,13,24,17,1,sky),p('M12 19h24M12 24h24M4 36q5-4 10 0t10 0t10 0t10 0M14 42q5-4 10 0t10 0'));
  draw('DirtGate','Broken picket fence',
    p('M4 24H44V29H4Z',gold),
    p('M7 38V12L12 7 17 12V38ZM19 38 22 15 27 20 31 14 29 38ZM33 38V15L37 10 41 15V38Z',rose),
    p('M4 39H44'),dot(11,26),dot(25,26),dot(37,26),dot(19,7,2,sun));
  draw('SLWATK','Slow unfurling',
    p('M6 42H42M24 42C24 29 16 28 16 18C16 1 38 2 38 16C38 27 23 26 23 17Q23 11 30 14'),
    p('M23 37Q8 37 7 24Q22 24 23 37M24 36Q28 25 41 28Q36 39 24 36Z',leaf),dot(30,14,2,sun));

  // Filters, equalizers and frequency splitting
  draw('AUTOWAH','Talking flower',
    radial(6,24,24,e(24,12,6,8,gold)),c(24,24,11,paper),dot(20,21),dot(28,21),e(24,28,3,4,rose));
  draw('RESONANC','Standing wave experiment',
    p('M5 8v32M43 8v32M5 24C16-17 32 65 43 24M5 24C16 65 32-17 43 24',sky),
    c(24,24,3,sun),dot(14,24),dot(34,24));
  draw('LOWPASSF','Low mountain pass',
    p('M4 13 14 5 25 28 34 14 44 24V40H4Z',sky),
    p('M4 24 12 17 24 32 34 26 44 34V40H4Z',leaf),
    p('M4 11H43m-5-5 5 5-5 5'),dot(26,11,2.4,sun));
  draw('CRY','A single tear',
    p('M4 18Q24-3 44 18Q24 39 4 18Z'),c(24,18,8,leaf),dot(24,18,4),dot(26,16,1.5,paper),
    p('M35 28Q24 42 35 43Q46 42 35 28Z',sky));
  draw('BA_CRY','Weeping willow',
    p('M24 13V41M18 42H30M24 13Q7-6 4 31M24 13Q12 6 11 35M24 13Q17 15 18 30M24 13Q41-6 44 31M24 13Q36 6 37 35M24 13Q31 15 30 30'),
    dot(4,34,2,sky),dot(11,38,2,sky),dot(37,38,2,sky),dot(44,34,2,sky));
  draw('LFO_FLTR','Tidal cycle',
    p('M4 22Q14 6 24 22T44 22V38H4Z',sky),p('M4 30Q14 14 24 30T44 30'),
    p('M9 10Q19 3 30 7M26 3l4 4-5 2'),c(37,11,5,gold));
  draw('STEP5G','Stepping stones',
    repeat(4,i=>'<g transform="translate('+i*10+' '+(34-i*9)+')">'+
      p('M3 0H15V5Q9 11 3 5Z',i%2?sky:leaf)+e(9,0,6,2.6,paper)+'</g>'),
    p('M7 23 23 7M15 7h8v8'));
  draw('CombFLTR','Honeycomb and bee',
    repeat(3,i=>'<g transform="translate('+[4,18,11][i]+' '+[17,17,29][i]+')">'+p('M0 4 7 0 14 4V12L7 16 0 12Z',i===1?paper:gold)+'</g>'),
    turn(25,34,15,e(30,10,4,5,sky)+e(37,10,4,5,sky)+e(34,17,9,5,gold)+p('M32 13v8M36 13v8')+dot(40,16)));
  draw('SlowFLTR','Tea infuser',
    p('M5 15H36V26A15.5 15.5 0 0 1 5 26ZM36 18Q51 17 39 31H35M6 42H36'),
    p('M6 23H35Q35 41 21 41Q6 41 6 23Z',gold),
    p('M14 4Q22 6 19 14V22M11 12Q8 9 11 6M28 12Q25 9 28 5'),
    box(14,21,10,12,2,paper),p('M17 29l4-4'));
  draw('GT_GEQ1U','Six skyline bands',
    repeat(6,i=>{const h=[17,27,34,22,12,21][i];return box(6+i*6,41-h,6,h,0,[sky,sky,gold,paper,rose,rose][i])}),
    p('M3 41h42M9 29v4M15 20v4M21 13v4M27 25v4M39 25v4'));
  draw('STGTGE1U','Skyline in the water',
    repeat(6,i=>{const h=[8,15,20,11,6,13][i];return box(6+i*6,24-h,6,h,0,[leaf,leaf,sky,sky,gold,gold][i])+lines([9+i*6,29,9+i*6,29+h*.7])}),
    p('M4 24h40'));
  draw('PARAEQ5G','A single peak under a lens',
    p('M4 31H10L21 8 33 31H44',gold),
    c(21,19,15),p('M32 30 43 41 40 44 29 33Z',sky),dot(21,19,2,sun));
  draw('BA_GEQ1U','Seven roots',
    p('M3 15H45M7 10h8m21-2h6'),repeat(7,i=>{const x=6+i*6,h=[14,20,25,15,21,13,10][i];
      return p('M'+(x-2)+' 15h4l-2 '+h+'Z',i%2?gold:rose)}),
    p('M23 15Q16 14 17 5Q24 7 23 15M24 15Q26 4 33 5Q31 14 24 15Z',leaf));
  draw('STBGEQ1U','Seven mirrored depths',
    repeat(7,i=>{const x=6+i*6,h=[7,12,16,9,6,13,10][i];return lines([x,24-h,x,24+h])+dot(x,24-h,2.3,ink)+dot(x,24+h,2.3,sun)}),
    p('M3 24H45'));
  draw('BA_PEQ','Search beneath the surface',
    p('M4 10Q9 6 14 10T24 10T34 10T44 10M4 16Q9 12 14 16T24 16T34 16T44 16'),
    p('M6 24H13L24 42 35 24H42',sky),c(24,30,7),dot(24,30,2,sun));
  draw('EXCITER','Electric discharge',
    c(12,13,7,sky),c(36,35,7,rose),p('M12 20V42M5 42H19M36 28V6M29 6H43'),
    p('M29 10 16 28H23L20 39 34 20H26Z',gold));
  draw('Bottom_B','Sprout breaking ground',
    p('M5 30H43M11 36h8m10 0h8M17 42h14M24 29V10M18 16l6-6 6 6'),
    p('M24 26Q7 26 6 9Q22 10 24 26ZM24 26Q28 11 43 10Q41 26 24 26Z',leaf),dot(24,4,2,sun));
  draw('SPLITTER','Branching river',
    p('M19 4H29V14Q29 23 43 33L36 42Q28 35 24 28Q20 35 12 42L5 33Q19 23 19 14Z',sky),
    p('M24 7V14M17 29l-6 6m20-6 6 6'),c(24,21,3,sun));
  return glyphs;
})();
if(typeof module!=='undefined')module.exports=Glyphs;
