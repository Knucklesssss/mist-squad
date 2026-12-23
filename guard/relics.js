// 寶物的圖示：每張 14×14 格，外框自動加上去（全部自己畫的）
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
};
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
