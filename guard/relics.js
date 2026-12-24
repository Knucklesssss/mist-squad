// 寶物和其他小圖示：每張 14×14 格，外框自動加上去（全部自己畫的）
const INK = { w: '#ffffff', l: '#b9c4e6', s: '#8a90a8', k: '#3a2f52', y: '#ffd34d', o: '#f0963c', r: '#e2506a', p: '#ff9fbe', b: '#4f86d8', c: '#9fe0ff', g: '#5fae48', n: '#8a5a34', t: '#d9a868', v: '#9a7be0' };
export const ART = {
  leakcloud: '..............|.....wwww.....|...wwwwwwww...|..wwwwwwwwww..|.wwwwwwwwwwww.|.wwwlllwwwwlw.|.llwwwwllllll.|..llllllllll..|..............|...c....c.....|..cb...cb..c..|..bb...bb.cb..|......c...bb..|.....bb.......',
  popcorn: '....ww..w.....|..wwywwwyww...|.wywwwwywwww..|.wwwywwwwwyw..|..wwwwywwww...|.rrwwrrwwrrw..|.rrwwrrwwrrw..|.rrwwrrwwrrw..|..rwwrrwwrr...|..rwwrrwwrr...|..rwwrrwwrr...|..rwwrrwwrr...|...wwrrwwr....|..............',
  emptychair: '..nn......nn..|..nttttttttn..|..nn......nn..|..nttttttttn..|..nn......nn..|..nn......nn..|.nrrrrrrrrrrn.|.nrppppppprrn.|.nrrrrrrrrrrn.|.nnnnnnnnnnnn.|..nn......nn..|..nn......nn..|..nn......nn..|..............',
  sleepbag: '..............|..www....www..|.wwwww..wwwww.|.wwwww..wwwww.|.bbbbbbbbbbbb.|.bccbbbbbbccb.|.bbbbbyybbbbb.|.bbbbbyybbbbb.|.bbbbbyybbbbb.|.bbbbbyybbbbb.|.bbbbbyybbbbb.|.vbbbbyybbbbv.|..vvvvvvvvvv..|..............',
  pot: '....c...c.....|...c...c......|....c...c.....|..............|......kk......|..ssssssssss..|.ssssssssssss.|kkkkkkkkkkkkkk|.slsssssssssk.|.slsssssssssk.|.slsssssssskk.|..ssssssssskk.|...kkkkkkkk...|....oyoyyo....',
  nightlight: '..............|....yyyyyy....|...yywwwyyyy..|..yywwyyyyyyo.|..ywyyyyyyyyo.|..yyyyyyyyyoo.|..oooooooooo..|.....wwww.....|.....wwwl.....|.....wwwl.....|.....wwwl.....|....nnnnnn....|...nnnnnnnn...|..............',
  rod: '...........nn.|..........nn.w|.........nn..w|........nn...w|.......nn....w|......nn.....w|.....nn......w|....nn.......w|...ss.....bb.w|..rrs...cbbbbw|.rr..b.ccbbkb.|rr...bbccbbbb.|r....b..cbbb..|..............',
  photo: 'nnnnnnnnnnnnnn|nwwwwwwwwwwwwn|nwgggwwwwooown|nwgggwwwwooown|nwkgkwwwwkokwn|nwgggwwwwooown|nwwwwwwwwwwwwn|nwbbbwwwwvvvwn|nwbbbwwwwvvvwn|nwkbkwwwwkvkwn|nwbbbwwwwvvvwn|nwwwwwwwwwwwwn|nnnnnnnnnnnnnn|..............',
  doorstep: '..............|..............|..............|..gggggggggg..|..gyyyyyyyyg..|..gyrryyrryg..|.ggrrrrrrrrgg.|.gyrrrrrrrryg.|.gyyrrrrrryyg.|.gyyyrrrryyyg.|.gyyyyrryyyyg.|.gggggggggggg.|.t.t.t.t.t.tt.|..............',
  clock: '..rr......rr..|.rrrr....rrrr.|.rrr.rrrr.rrr.|..r.rwwwwr.r..|...rwwwkwwr...|..rwwwwkwwwr..|..rwwwwkwwwr..|..rwwwwkkkwr..|..rwwwwwwwwr..|...rwwwwwwr...|....rwwwwr....|...rrrrrrrr...|..rr......rr..|..............',
  crown: '..............|..............|y.....yy.....y|yy....yy....yy|yyy..yyyy..yyy|yyyyyyyyyyyyyy|ywyyyyyyyyyyyo|ywyyrryyyybbyo|ywyyrryyyybbyo|yyyyyyyyyyyyyo|yooooooooooooo|yoyoyoyoyoyoyo|..............|..............',
  fire: '......o.......|.....oo....o..|.....ooo...o..|..o..oyo..oo..|..oo.oyyo.oo..|..oyooyyoooo..|.ooyyyyyyyoo..|.oyyyyyyyyyoo.|.oyyywwyyyyyo.|.oyywwwwyyyyo.|.oyywwwwwyyoo.|..oyywwwwyyo..|...ooyyyyoo...|..............', // 不是寶物：灼燒
  piggy: '......yy......|......yy......|..............|...p......p...|..pppppppppp..|.ppppppkkpppp.|.ppkpppppppppp|ppppppppppppp.|rkrppppppppppp|rrrpppppppppp.|.pppppppppppp.|..pppppppppp..|..ppp....ppp..|..ppp....ppp..',
  // 營地商店的寶物
  matchbox: '..o....o....o.|.oyo..oyo..oyo|.oyo..oyo..oyo|..r....r....r.|..t....t....t.|.wwwwwwwwwwww.|.wttwwttwwttw.|rrrrrrrrrrrrrr|ryyyyyyyyyyyyr|ryooyyooyyooyr|ryyyyyyyyyyyyr|rrrrrrrrrrrrrr|kkkkkkkkkkkkkk|..............',
  snack: '.........yyy..|........yy....|..c..c..yy....|...c..c..yyy..|..c..c........|..............|.tttwttttwttt.|rrrrrrrrrrrrrr|rwrwrwrwrwrwrr|.rrrrrrrrrrrr.|.rrrrrrrrrrrr.|..rrrrrrrrrr..|....nnnnnn....|..............',
  roadblock: '..............|..yy......yy..|..yy......yy..|.wwwwwwwwwwww.|.rrwwrrwwrrww.|.rwwrrwwrrwwr.|.wwwwwwwwwwww.|..ss......ss..|.wwwwwwwwwwww.|.rrwwrrwwrrww.|.rwwrrwwrrwwr.|.wwwwwwwwwwww.|..ss......ss..|.ssss....ssss.',
  sticker: '.wwwwwwwwwwww.|wwwwwwwwwwwwww|wwwwwwyywwwwww|wwwwwwyywwwwww|wwwwwyyyywwwww|wwyyyyyyyyyyww|wwwyyyyyyyywww|wwwwyyyyyywwww|wwwwyyyyyywwww|wwwyyywwyyywww|wwwyywwwwyywll|wwwwwwwwwwwlls|.wwwwwwwwwwls.|..............',
  // 不是寶物：星核、霧晶、天賦
  core: '......pp......|......pp......|.....pwwp.....|.....pwwp.....|pppppwwwwppppp|.pwwwwwwwwwvp.|..pwwwwwwwvp..|...pwwwwwvp...|...pwwwwwvp...|..pwwwppwwvp..|..pwwp..pwvp..|.pwpp....ppvp.|.pp........pp.|..............',
  dust: '......c.......|.....cwc......|.....cwcb.....|..c..cwcb.....|.cwc.cwcb..c..|.cwb.cwcb.cwc.|.cwb.cwcb.cwb.|.cwb.cwcb.cwb.|.cwbccwcbbcwb.|.ccbccccbbccb.|..vvvvvvvvvv..|...vvvvvvvv...|..............|..............',
  // 不是寶物：主頁的按鈕
  ticket: '..............|.........yy...|........yyyy..|.......yyyyyy.|......yywyyyyy|.....yywwwyyy.|....yyyywyyy..|...yyyyyyyy...|..yyryyyyy....|.yyrrryyy.....|yyyyryyy......|.yyyyyy.......|..yyyy........|...yy.........',
  book: '..............|.vvvvv..vvvvv.|vwwwwwvvwwwwwv|vwllwwvvwwllwv|vwwwwwvvwwwwwv|vwlllwvvwlllwv|vwwwwwvvwwwwwv|vwllwwvvwwllwv|vwwwwwvvwwwwwv|vwlllwvvwlllwv|vwwwwwvvwwwwwv|vvvvvwvvwvvvvv|.....vvvv.....|..............',
  medal: '.rr........rr.|.rrr......rrr.|..rrr....rrr..|...rrr..rrr...|....rrrrrr....|.....yyyy.....|...yyyyyyyy...|..yyywwyyyyy..|..yywyyyyyyo..|..yyyyyyyyyo..|..yyyyyyyyoo..|...yyyyyyoo...|.....oooo.....|..............',
  gear: '.....ssss.....|.....ssss.....|..ss.ssss.ss..|..ssssssssss..|...sslllsss...|ssssl...ssssss|sssl.....sssss|sssl.....sssss|ssssl...ssssss|...ssssssss...|..ssssssssss..|..ss.ssss.ss..|.....ssss.....|.....ssss.....',
  sign: '..............|.nnnnnnnnnnnn.|.nttttttttttn.|.nttwwwwttttn.|.ntwwttwwtttn.|.ntttttwwtttn.|.nttttwwttttn.|.nttttwwttttn.|.nttttttttttn.|.nttttwwttttn.|.nnnnnnnnnnnn.|......nn......|......nn......|....gggggg....',
  shard: '......cc......|.....cwwb.....|.....cwwb.....|....cwwcbb....|....cwwcbb....|...cwwccbbb...|...cwcccbbb...|...cwcccbbb...|....cccbbb....|....cccbbb....|.....ccbb.....|.....ccbb.....|......cb......|..............',
  market: '......yy......|..y..yyyy..y..|....yyyyyy....|...yyyyyyyy...|rrwwrrwwrrwwrr|rrwwrrwwrrwwrr|rrwwrrwwrrwwrr|.n..........n.|.n.gg.oo.rr.n.|.n.gg.oo.rr.n.|.nnnnnnnnnnnn.|.nttttttttttn.|.nttttttttttn.|.nnnnnnnnnnnn.',
  friend: '..............|..rrr....rrr..|.rpprr..rrrrr.|.rpprrrrrrrrr.|.rprrrrrrrrrr.|.rrrrrrrrrrrr.|..rrrrrrrrrr..|..rrrrrrrrrr..|...rrrrrrrr...|....rrrrrr....|.....rrrr.....|......rr......|..............|..............',
  hike: '......gg......|.....gggg.....|....gggggg....|...gggggggg...|..gggggggggg..|.....gggg.....|.....gggg.....|.....gggg.....|.nnnnnnnnnnnn.|.nttttttttttn.|.nnnnnnnnnnnn.|..kk......kk..|.kllk....kllk.|..kk......kk..',
  spare: '......yyy.....|......yy......|......r.......|.....rrr......|.....rrrr.....|....rrrrr.....|....rrkrrr....|...rrkkkrr....|...rrkkkrrr...|..rrkkkkkrr...|..rrkkkkkrrr..|.rrkkkkkkkrr..|nnnnnnnnnnnnnn|..............',
  pocket: '....nn..nn....|.....nnnn.....|....oooooo....|.....tttt.....|....tttttt....|..tttttttttt..|.tttwtttttttt.|.ttwttyyttttt.|.ttwtyyyytttt.|.tttttyyttttt.|.ttttttttttnn.|.tttttttttnnn.|..nnnnnnnnnn..|..............',
  early: '......yy......|......yy......|.yyyyyyyyyyyy.|..yyywyywyyy..|...yyyyyyyy...|..yyyyyyyyyy..|..yyy....yyy..|..y...gg...y..|..gg..gg..gg..|.gggg.gg.gggg.|..gggggggggg..|....gggggg....|......gg......|......gg......',
  // 不是寶物：盟約、停靠站、素材、道具、後來加的天賦
  nemora: '..............|........gggggg|.....ggggggygg|....ggggggyggg|...ggggggyggg.|..gggggyygggg.|..ggggyggggg..|..gggygggggg..|..ggyggggg....|..gyggggg.....|..ygggg.......|.ny...........|nn............|..............',
  serusha: '......yy......|......yy......|..yy......yy..|..yy.oooo.yy..|....oyyyyo....|...oyywyyyo...|yy.oywwyyyo.yy|yy.oyyyyyyo.yy|...oyyyyyyo...|....oyyyyo....|..yy.oooo.yy..|..yy......yy..|......yy......|......yy......',
  bythos: '......b.......|......bb......|.....bcbb.....|.....bcbb.....|....bccbbb....|....bccbbb....|...bccbbbbb...|...bcwbbbbb...|..bccwbbbbbb..|..bcwwbbbbbb..|..bcwbbbbbbb..|..bbcbbbbbbb..|...bbbbbbbb...|.....bbbb.....',
  shamayim: '.....llll.....|....lwwwwl....|..lllwwwwwll..|.lwwwwwwwwwwl.|.lwwwwwwwwwwl.|.llwwwwwwwwll.|..lllllllll...|......yyy.....|.....yyy......|....yyyyy.....|......yy......|.....yy.......|.....y........|..............',
  hold: '.....vvvv.....|....vv..vv....|...vv....vv...|...vv....vv...|...vv....vv...|..pppppppppp..|..pvvvvvvvvp..|..pvvvkkvvvp..|..pvvvkkvvvp..|..pvvvvkvvvp..|..pvvvvkvvvp..|..pvvvvvvvvp..|..pppppppppp..|..............',
  wary: '.....vvvv...rr|....vv..vv.rr.|...vv....vrr..|...vv....rr...|...vv...rrv...|..ppppprrppp..|..pvvvrrvvvp..|..pvvrrkvvvp..|..pvrrkkvvvp..|..prrvvkvvvp..|..rrvvvkvvvp..|.rrvvvvvvvvp..|rrpppppppppp..|r.............', // 打不斷：控制的鎖上面一條紅線
  mend: '..............|.....gggg.....|.....gwwg.....|.....gwwg.....|.....gwwg.....|.gggggwwggggg.|.gwwwwwwwwwwg.|.gwwwwwwwwwwg.|.gggggwwggggg.|.....gwwg.....|.....gwwg.....|.....gwwg.....|.....gggg.....|..............',
  call: '..yy......yy..|.yyyy....yyyy.|..yy......yy..|...ggg..ggg...|..ggggggggggg.|..gggygggyggg.|...ggggggggg..|.....gggg.....|......gg......|......gg......|......gg......|...nnnnnnnn...|..nnntnnntnnn.|..............',
  guard: '..............|.bbbbbbbbbbbb.|.bccccccllllb.|.bccccccllllb.|.bccccccllllb.|.bccccccllllb.|.bllllllccccb.|.bllllllccccb.|.bllllllccccb.|..blllllcccb..|...bllllccb...|....blllcb....|.....bbbb.....|..............',
  recruit: '...rrrrrrr....|...rwwwwwrvvv.|.bbrwrrrwrwwv.|.bwrwrrrwrwwv.|.bwrwwwwwrwwv.|.bwrwrrrwrwvv.|.bwrrrrrrrwwv.|.bwrwwwwwrwwv.|.bwrwwwwwrwwv.|.bbrwwwwwrvvv.|...rrrrrrr....|..............|..............|..............',
  forge: '.......nnn....|......nnn.....|..llllll......|.llllllll.....|..lllllll.....|.....ll.......|..............|vvvvvvvvvvvv..|.vlllllllllvvv|...vllllllvv..|.....vlllv....|.....vlllv....|...vvvvvvvvv..|...vvvvvvvvv..',
  pact: '..nn..........|..nnrrrrrrrr..|..nnrrryyrrrr.|..nnrryyyyrrr.|..nnryyyyyyrr.|..nnrryyyyrrr.|..nnrryrryrr..|..nnrrrrrrr...|..nn..rrrrr...|..nn..........|..nn..........|..nn..........|.nnnn.........|..............',
  supply: '..............|.....nnnn.....|....nn..nn....|.tttttttttttt.|.tnnnnnnnnnnt.|.tntttwwtttnt.|.tntttwwtttnt.|.tntwwwwwwtnt.|.tntwwwwwwtnt.|.tntttwwtttnt.|.tntttwwtttnt.|.tnnnnnnnnnnt.|.tttttttttttt.|..............',
  ore: '..............|......w.......|.....www......|......w..o....|...ooooo......|..oyyyooooo...|.oyywyyoooor..|.oywwyyyooorr.|.oyyyyyoooorr.|.ooyyooooorrr.|..ooooooorrr..|...oorrrrrr...|..............|..............',
  bento: '..............|...........n..|..........n.n.|.kkkkkkkkkkkk.|.krrrrrrrrrrk.|.kwwwwkgggook.|.kwwwwkgggook.|.kwwrwkgggook.|.kwwwwkkkkkkk.|.kwwwwkyyyppk.|.kwwwwkyyyppk.|.krrrrrrrrrrk.|.kkkkkkkkkkkk.|..............',
  net: '.nn........nn.|.nnnnnnnnnnnn.|..w.w.w.w.w...|..ww.w.w.w.w..|..w.w.w.w.w...|..ww.w.w.w.w..|..w.w.w.w.w...|..ww.w.w.w.w..|..w.w.w.w.w...|...w.w.w.w....|....w.w.w.....|.....w.w......|......w.......|..............',
  rocket: '.y...r...y....|...y.r.y......|.....r....rr..|.r.rrwrr.rrrr.|.....r..rrwrr.|...y.r.yrwrr..|.y...r.rrrr.y.|......bbrr....|.....bbb......|....bbb.......|...nn.........|..nn..........|.nn...........|.n............',
  scout: '..........yy..|........yyyyy.|......yynnyyy.|.....nnnnnyy..|...nnnnnnnn...|..ynnnnnn.....|.yyynnn.......|.ccyyn........|..cc..n.......|.....nnn......|....nn.nn.....|...nn...nn....|..nn.....nn...|..............',
  vow: '..tttttttttt..|.twwwwwwwwwwt.|.twnnnnnnwwwt.|..twwwwwwwwt..|..twnnnnnnwt..|..twwwwwwwwt..|..twnnnnwwwt..|..twwwwwrrwt..|..twwwwrrrrt..|.twwwwwrrrrwt.|.twwwwwwrrwwt.|..ttttttrrtt..|.......r..r...|..............',
  learn: '..............|....cccccc....|...cc....cc...|..cc......cc..|..cc.....cccc.|..........cc..|......yy......|.....yyyy.....|......yy......|..oo..........|.oooo.....oo..|..oo......oo..|...oo....oo...|....oooooo....',
  // 新一批寶物
  whistle: '..............|........rrr...|.......r...r..|.......r...r..|........rrr...|.bbbbbbbbb....|.bccccccccb...|.bcwbbbbbbbb..|.bcbbkkbbbbbb.|..bbbkkbbbbbb.|...bbbbbbbbbb.|....bbbbbbbb..|.....bbbbbb...|..............',
  magnet: '..............|.rrr......rrr.|.rrr......rrr.|.rrr......rrr.|.rrr......rrr.|.rpr......rrr.|.rpr......rrr.|.rprr....rrrr.|.rrprr..rrrrr.|..rrrrrrrrrr..|...rrrrrrrr...|....rrrrrr....|..............|..............',
  hourglass: '.nnnnnnnnnnnn.|..tttttttttt..|...c.....wc...|...cyyyyyyc...|....cyyyyc....|.....cyyc.....|......yy......|......yy......|.....c.yc.....|....c..y.c....|...c..yy..c...|...cyyyyyyc...|..tttttttttt..|.nnnnnnnnnnnn.',
  tea: '......w..w....|.....w..w.....|......w..w....|..............|.bbbbbbbbbbb..|.bggggggggbb..|.bgwgggggobbbb|.bbbbbbbbbbb.b|.bcbbwbwbbb..b|.bcbbbwbbbbbbb|.bbbbwbwbbbb..|..bbbbbbbbb...|.lllllllllllll|...sssssssss..',
  badge: '..............|....yyyyyy....|..yyyyyyyyyy..|.yyyggggggyyy.|.yyggwwwwggoy.|.yggwwggwwgoy.|.yggwgggwwgoy.|.yggggwwwggoy.|.yyggwggggooy.|.yyygwwwgooy..|..yyyggggooy..|...yyoooooy...|....rr..rr....|...rr....rr...',
  drum: '.nn........nn.|..tt......tt..|...tt....tt...|....tt..tt....|..rrrrrrrrrr..|.rwwwwwwwwwwr.|.rwwwwwwwwwwr.|.ryrrrrrrrryr.|.rryrryyrryrr.|.rrryyrryyrrr.|.rryrryyrryrr.|.ryrrrrrrrryr.|..rrrrrrrrrr..|..............',
  flyer: '..............|.wwwwwwwwwww..|.wrrrrrrrrrw..|.wwwwwwwwwww..|.wbbbwwoooww..|.wbkbwwokoww..|.wbbbwwoooww..|.wwwwwwwwwwwcc|.wlllllwwwwccc|.wwwwwwwwwccwc|.wllllllwwcwwc|.wwwwwwwwwccwc|.wllllwwwwwccc|.wwwwwwwwwwwcc',
  clover: '..............|...ggg..ggg...|..gggggggggg..|..ggwgggwggg..|..gggggggggg..|...gggggggg...|....gggggg....|...gggggggg...|..ggwgggwggg..|..gggggggggg..|...ggg.gggg...|.......gg.....|........gg....|.........gg...',
  atlas: '..............|.ttt...ttt....|.twwttttwwttt.|.twwwttwwwwwt.|.tgggwtwwbbwt.|.tggwwtwbbbbt.|.twwrwtwwbbwt.|.twwwrtwwwwwt.|.twwwwrrwwrwt.|.twggwtwrrwwt.|.tgggwtwwwwwt.|.twwwttttwwwt.|.ttt.....tttt.|..............',
  coupon: '..............|..............|yyyyyyyyyyyyyy|yrrrryyyyyyyyy|yryyryyyykkyyy|yrrrryyyykyyyy|.yyyyykyyyyyy.|.yyyykyyyyyyy.|yyyykyyyrrrryy|yykkyyyyryyryy|yyyyyyyyrrrryy|yyyyyyyyyyyyyy|..............|..............',
  pill: '.....nnnn.....|.....nttn.....|....llllll....|.....cwwc.....|.....cwwc.....|....cwrrrc....|...cwrrrrrc...|..cwoooooooc..|..cwyyyyyyyc..|..cwgggggggc..|..cwbbbbbbbc..|..ccvvvvvvcc..|...cccccccc...|..............',
  bag: '.....nnnn.....|....n....n....|....n....n....|..tttttttttt..|..twttttttnt..|..tttttttttt..|.ttttrrrrtttt.|.tttrwwwwrttt.|.tttrwrrwrttt.|.tttrwwwwrttt.|.ttttrrrrtttn.|.ttttttttttnn.|..nnnnnnnnnn..|..............',
  diary: '..............|..vvvvvvvvvv..|.vvpppppppppv.|.vvpppppppppv.|.vvprprpppyyy.|.vvprrrrppyky.|.vvprrrrppyyy.|.vvpprrpppppv.|.vvpppppppppv.|.vvpppppppppv.|.vvpppppppppv.|..wwwwwwwwww..|..vvvvvvvvvv..|..............',
  pass: '..b........b..|...b......b...|....b....b....|.....bbbb.....|......ss......|..wwwwwwwwww..|..wbbbbbbbbw..|..wwwwwwwwww..|..wttwwkkkkw..|..wttwwwwwww..|..wrrwwkkkkw..|..wrrwwwwwww..|..wwwwwwwwww..|..............',
  butterfly: '..............|....wwwwww....|...w.l.l.lw...|..w.l.l.l.lw..|..wl.l.l.l.w..|..w.l.l.l.lw..|...w.l.l.lw...|....wwwwww....|......nn......|.....nn..pp.pp|....nn...ppkpp|...nn.....pkp.|..nn.....pp.pp|.nn...........',
  door: '.nnnnnnnnnnnn.|.nnnnnnnnnnnn.|.ncccwnncccwn.|.nccwcnnccwcn.|.ncwccnncwccn.|.nwcccnnwcccn.|.ncccynnycccn.|.nccccnnccccn.|.nccccnnccccn.|.nccccnnccccn.|.nnnnnnnnnnnn.|..yy......yy..|.yyyyyyyyyyyy.|..yy......yy..',
  copier: '..............|...wwwwwwww...|...wllllllw...|...wwwwwwww...|.ssssssssssss.|.sllllllllkks.|.sllllllllgrs.|.ssssssssssss.|.skkkkkkkkkks.|.swwwwwwwwwws.|.ssssssssssss.|..wwwwwwwwww..|..wkkkwwwrrw..|..wwwwwwwwww..',
  crystal: '....cccccc....|...cvvvvvvc...|..cvwwvvvvvc..|.cvwwvvvyvvvc.|.cvwvvvyyyvvc.|.cvvvvvvyvvvc.|.cvvyvvvvvvvc.|.cvvvvvvvvpvc.|..cvvvvvvppc..|...cvvvvvvc...|....cccccc....|..yyyyyyyyyy..|...yoyoyoyo...|..yyyyyyyyyy..',
  candle: '......o.......|.....ooo......|.....oyo......|.....yyy......|.....ywy......|......k.......|....wwwww.....|....wwwwl.....|....wwwwl.....|....wwwwl.....|....wwwwl..yy.|.yyyyyyyyyy.y.|..yyyyyyyyyyy.|...oooooooo...',
  bus: '..............|.oooooooooooo.|.oyyyyyyyyyyo.|.oooooooooooo.|.occcoccccoco.|.occcoccccoco.|.occcoccccoco.|.oooooooooooo.|.owwwwwwwwwwo.|.yoooooooooor.|.oooooooooooo.|..kkk....kkk..|..ksk....ksk..|..............',
  wish: '.......y......|.......y......|......yyy.....|.yyyyyywyyyyyy|..yyyywwyyyyy.|...yyyyyyyyy..|....yyyyyyy...|..ryyyyoyyyy..|.royyyo.oyyy..|.rogyo...oyy..|rogbv.........|rogbv.........|.ogbv.........|...bv.........',
  // 不是寶物：後來加的盟約、天賦、霧象、挑戰板
  tartaro: '......p.......|.....pp...p...|.....ppp..pp..|..p..prpp.pp..|..pp.prrp.pp..|..pppprrppp...|.pprrrroorrpp.|.prroorooorrp.|.prooyooyorrp.|.prooyyyyorrp.|.prroywwyorrp.|..prroyyorrp..|...pprrrrpp...|..............',
  air: '..............|.....w...w....|....ww..ww....|...www.www....|..wwwwwwww....|.wwcwwcwww....|wwccwccwwwwww.|...ccccwwwwkwy|...bbbccwwwwyy|....bbbccww...|.....bbbc.....|...bbbb.......|..............|..............',
  fist: '..............|...tt.tt.tt...|..tttttttttt..|..twttwttwttt.|..tttttttttttt|..tntntntntttt|..tttttttttttt|.tttttttttttt.|.twtttttttttt.|.tttttttttttn.|..tttttttttnn.|..rrrrrrrrrr..|..rwrrrrrrrr..|..rrrrrrrrrr..',
  aid: '..n...........|..nrrrrrr.....|..nrrrrrrrrr..|..nrrwwrrrrrr.|..nrwwwwrrrrr.|..nrrwwrrrrrr.|..nrrrrrrrrr..|..nrrrr..rr...|..n...........|..n...yy......|..n..yyyy.....|..n.yy..yy....|..nyy....yy...|..n...........',
  troop: '..............|...rrr..bbb...|..rrrrrbbbbb..|..rrrrrbbbbb..|...rrr..bbb...|..rrrrrbbbbb..|.rrrrrrbbbbbb.|.rrrrrrbbbbbb.|..............|.....yyyy.....|....yyyyyy....|.....yyyy.....|......yy......|..............',
  pack: '.....nnnn.....|....nn..nn....|...oooooooo...|..oooooooooo..|..owoooooooo..|..oooooooooo..|.nnnnnyynnnnn.|.noooooooooon.|.nottttttttno.|.nottttttttno.|.nottttttttno.|..oooooooooo..|..nnnnnnnnnn..|..............',
  bulk: '..............|....wwwwww....|...www..www...|..ww..ww..ww..|..ww.wwww.ww..|..............|.rrrr....bbbb.|rrwwrr..bbccbb|rrrrrr..bbbbbb|rrwwrr..bbccbb|.rrrr....bbbb.|..............|...yyyyyyyy...|..............',
  guest: '..nnnnnnnnnn..|..ntttttttnn..|..nttttttntn..|..ntttttttnn..|..nttttttttn..|..ntttttttnn..|..nttttttttn..|..nttttttyyn..|..nttttttyyn..|..nttttttttn..|..nttttttttn..|..nttttttttn..|rrrrrrrrrrrrrr|rprprprprprprp',
  aim: '......rr......|....rrrrrr....|..rrrwwwwrrr..|..rwwwwwwwwr..|.rrwwrrrrwwrr.|.rwwrrwwrrwwr.|rrwwrwyywrwwrr|rrwwrwyywrwwrr|.rwwrrwwrrwwr.|.rrwwrrrrwwrr.|..rwwwwwwwwr..|..rrrwwwwrrr..|....rrrrrr....|......rr......',
  brief: '..............|.wwwwwwwwwwww.|.wkkkkkkkkkkw.|.wwwwwwwwwwww.|.wrrrrwkkkkkw.|.wrwwrwwwwwww.|.wrwwrwkkkkkw.|.wrrrrwwwwwww.|.wwwwwwkkkkkw.|.wkkkkwwwwwww.|.wwwwwwkkkkkw.|.wkkkkwwwwwww.|.wwwwwwwwwwww.|..............',
  mist: '..............|.....vvvv.....|...vvvvvvvv...|..vvppvvvvvv..|.vvpvvvvvvvvv.|.vvvvvvvvvvvv.|..vvvvvvvvvv..|..............|.vvv.vvvvvvv..|..............|...vvvvvv.vvv.|..............|..vv.vvvvvv...|..............',
  board: '.nn........nn.|.nnnnnnnnnnnn.|nttttttttttttn|ntwwwwtwwwwwtn|ntwrrwtwkkkwtn|ntwrrwtwwwwwtn|ntwwwwtwkkkwtn|ntttttttttttn.|ntwwwwwtwwwwtn|ntwkkkwtwyywtn|ntwwwwwtwyywtn|nttttttttttttn|.nnnnnnnnnnnn.|.nn........nn.',
  duel: 'w............w|ww..........ww|.ww........ww.|..ww......ww..|...ww....ww...|....ww..ww....|.....wwww.....|......ww......|.y...wwww...y.|..y.ww..ww.y..|...yw....wy...|..nyy....yyn..|.nn..y..y..nn.|nn..........nn',
  oath: '.y..........y.|.yy........yy.|.yyyyyyyyyyyy.|.yrrrrrrrrrry.|.yrrrrwwrrrry.|.yrrrrwwrrrry.|.yrrwwwwwwrry.|.yrrrwwwwrrry.|.yrrrwwwwrrry.|.yrrrwrrwrrry.|..yrrrrrrrry..|...yrrrrrry...|....yyrryy....|......yy......', // 盟約試煉
  ban: '....rrrrrr....|..rrrrrrrrrr..|.rrrwwwwwwrrr.|.rrwwwwwwrrrr.|rrwwwwwwrrrwrr|rrwwkwwrrrwwrr|rrwwwwrrrwwwrr|rrwwwrrrwwwwrr|rrwwrrrwwkwwrr|rrwrrrwwwwwwrr|.rrrrwwwwwwrr.|.rrrwwwwwwrrr.|..rrrrrrrrrr..|....rrrrrr....', // 怪物封鎖
  bond: '..............|..rrr...rrr...|.rrrrr.rrrrr..|.rrwrrrrrrrr..|.rwrrrrrrrrr..|.rrrrrrrrrrr..|..rrrrrrrrr...|...rrrrrrr....|....rrrryyyy..|.....rryyyyyy.|......yywwyyy.|......yyywyyy.|......yyywyyy.|.......yyyyy..',
  again: '....bbbbbb....|..bbb....bbb..|.bb........bb.|.b.....y...bbb|bb.....y....b.|b....yyyyy....|b.....yyy.....|.....yyyyy...b|.....yy.yy...b|.b..........bb|bbb........bb.|.bb.......bbb.|..bbb...bbb...|....bbbbb.....',
  reopen: '..gggggg......|.gg....gg.g...|.g......ggg...|.........gg...|........ggg...|.nnnnnnnnnnnn.|nttttttttttttn|nttttttttttttn|nnnnnnyynnnnnn|nttttyyyyttttn|ntttttyytttttn|nttttttttttttn|nnnnnnnnnnnnnn|..............',
  star5: '......yy......|......yy......|.....yyyy.....|.....ywyy.....|yyyyywyyyyyyyy|.yyywyyyyyyyo.|..yyyyyyyyyo..|...yyyyyyyo...|...yyyyyyyo...|..yyyyyyyyyo..|..yyyyo.oyyo..|.yyyo....oyyo.|.yy........oo.|..............',
  look: '..............|.....rrrr.....|...rrrrrrrr...|..rrwwrrrrrr..|.rrwwrrryyrrr.|.rrrrrrryyrrr.|.rbbrrrrrrrrr.|.rbbrrrrr.....|.rrrrrrr..n...|.rrggrrr.nn...|..rggrrrnn....|...rrrrnn.....|.....rnn......|......n.......',
  candy: '..............|p............p|pp..rrrrrr..pp|ppprrwwrrwrppp|.pprwwrrwwrpp.|..prwrrwwrrp..|..prrrwwrrwp..|.pprrwwrrwwpp.|ppprwwrrwwrppp|pp..rrrrrr..pp|p............p|..............|..............|..............', // 朵琪雅的大招掉下來的糖果
  // 打架時頭上的狀態
  slow: '..............|.........g..g.|..oooo...g..g.|.oottoo..gggg.|oottttoo.gwkg.|ottoootto.gggg|ototttoto.ggg.|otottotto.ggg.|ottoootto.ggg.|oottttooogggg.|.ooooooggggg..|gggggggggggg..|.ggggggggggg..|..............',
  root: '......gg......|.....gggg..g..|....gg..gg.gg.|...gg....ggg..|...gg.....g...|....gg........|..gggggggggg..|.gg........gg.|..gggggggggg..|....gg....gg..|.g.gg......gg.|.gggg......gg.|..ggggggggggg.|..............',
  dizzy: '..............|....yyyyyy....|..yyy....yyy..|.yy........yy.|.y...yyyy...y.|yy..yy..yy..yy|y...y....y...y|y...y..yyy...y|y...yy......yy|yy...yy....yy.|.yy...yyyyyy..|..yy..........|...yyyyyy.....|..............',
  nap: '..............|.wwwwwww......|.wwwwwww......|.....ww.......|....ww........|...ww.........|..ww....cccccc|.wwwwwww....cc|.wwwwwww...cc.|..........cc..|.........cc...|........cccccc|..............|..............',
  bubble: '....cccccc....|..cccccccccc..|.ccwwcccccccc.|.cwwcc....ccc.|ccwcc......ccc|cccc........cc|ccc.........cc|cc..........cc|cc.........ccc|ccc.......cccc|.ccc....wwccc.|.ccccccwwwccc.|..cccccccccc..|....cccccc....',
  scare: '....wwwwww....|..wwwwwwwwww..|.wwwwwwwwwwww.|.wwkkwwwwkkww.|.wwkkwwwwkkww.|.wwwwwwwwwwww.|.wwwwwkkwwwww.|.wwwwkkkkwwww.|.wwwwkkkkwwww.|.wwwwwkkwwwww.|.wwwwwwwwwwww.|.wwwwwwwwwwww.|.ww.www.www.w.|..............',
  blind: '..............|..........rr..|....wwwwwrr...|..wwwvvvrrww..|.wwwvvvrrvwww.|wwwvvkrrvvvwww|wwwvvrrkvvvwww|wwwvrrkkvvvwww|.wwrrvvvvvwww.|..rrwvvvvwww..|.rr.wwwwww....|.r............|..............|..............',
  sick: '..............|..ggg....gggrr|.ggggg..gggrr.|ggggggggggrrgg|ggwggggggrrggg|ggggggggrrgggg|.ggggggrrgggg.|..ggggrrgggg..|...ggrrgggg...|....rrgggg....|...rr.ggg.....|..rr...g......|..............|..............',
  tied: '..............|rrr........rrr|rrrrr....rrrrr|rr.rrr..rrr.rr|rr...rrrr...rr|rrr..rwwr..rrr|.rrrrrwwrrrrr.|...rrrrrrrr...|...rrr..rrr...|..rrr....rrr..|.rrr......rrr.|.rr........rr.|..............|..............',
  fell: '..............|..ww......rr..|.wwwww....rr..|.wwwwwww..rr..|..wwwwwww.rr..|..lwwwwww.rr..|...lwwww..rr..|...wlwwwrrrrrr|....wlww.rrrr.|.....wlw..rr..|......wl......|.......w......|..............|..............',
  plate: '.ssssssssssss.|.slllllllllls.|.slyllllllyls.|.slllllllllls.|.sllllsslllls.|.sllllsslllls.|.ssssssssssss.|.slllllllllls.|..slllllllls..|..slyllllyls..|...slllllls...|....ssllss....|......ss......|..............',
};
ART.burn = ART.fire;
const made = new Map();
export function relicIcon(id) { // 16×16 的圖，放大用 image-rendering: pixelated
  if (!made.has(id)) {
    const c = document.createElement('canvas');
    c.width = c.height = 16;
    const g = c.getContext('2d');
    const rows = ART[id].split('|');
    const at = (x, y) => rows[y - 1]?.[x - 1] ?? '.';
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const p = at(x, y);
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) !== '.');
      if (p === '.' && !edge) continue;
      g.fillStyle = p === '.' ? '#22123a' : INK[p];
      g.fillRect(x, y, 1, 1);
    }
    made.set(id, c.toDataURL());
  }
  const i = document.createElement('img');
  i.alt = '';
  i.draggable = false;
  i.src = made.get(id);
  return i;
}
