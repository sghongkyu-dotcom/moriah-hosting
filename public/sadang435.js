// v435: 까치고개 정상 → 사당역 구간을 실제 거리 순서대로 다시 지음.
// 건물 윤곽 · 도로 · 가게 위치: Overture Maps 2026-12 (© OpenStreetMap contributors, Overture Maps Foundation), 고도: AWS Terrain Tiles.
// 건물 이름은 도로명주소 기준. 층수는 확인된 것만 실제 값(f 뒤 주석 '확인')이고, 나머지 층수와 외벽 색 · 재질은 추정.
import * as THREE from 'three';

// 뒷동네 주택: [x, z, 폭, 깊이, 회전, 층]
const VILLAS = [[-306.2,-36.4,8.5,6.6,-0.65,3],[-358.6,110.9,10.6,8.6,0.63,3],[-362.6,-39.6,13.7,5.8,0.59,3],[-367.9,-48.5,13.1,6.7,-2.5,4],[-389.1,98.7,9.2,6.8,-3.0,4],[-407.8,-34.6,7.0,6.4,-1.47,3],[-416.9,-26.4,6.9,5.7,-1.51,3],[-417.1,-17.6,6.2,5.7,-1.58,4],[-417.3,113.8,7.7,6.9,-3.11,4],[-418.0,-35.8,7.1,5.1,1.45,5],[-420.2,133.2,5.6,6.3,-1.57,4],[-424.2,-36.1,7.1,5.1,1.45,4],[-431.1,-26.1,9.4,7.7,2.98,3],[-435.1,117.0,10.7,5.4,-2.88,5],[-446.8,-15.3,6.9,6.3,1.54,4],[-467.6,105.8,11.9,7.8,2.26,4],[-475.3,117.5,9.5,6.5,0.83,4],[-483.2,109.8,11.8,7.8,2.25,4],[-487.0,131.2,15.2,6.3,-1.38,3],[-499.8,100.0,11.8,7.9,2.33,3],[-504.9,124.9,12.5,7.4,-2.24,4],[-505.8,107.7,11.8,7.9,-0.81,3],[-507.7,-29.5,7.7,5.5,-3.11,4],[-511.9,119.9,8.5,5.7,-2.34,4],[-525.9,137.0,13.6,8.4,-2.24,3],[-526.9,-24.6,7.4,5.4,-2.58,4],[-539.0,135.7,9.8,8.4,0.9,5],[-540.2,121.9,10.6,7.5,0.88,4],[-547.7,112.8,11.7,8.3,0.95,4],[-554.6,141.5,12.8,9.3,-2.28,3],[-560.5,130.5,19.3,8.4,0.9,5],[-575.4,-42.2,7.3,7.5,1.56,3],[-586.6,-35.0,7.0,11.2,-1.58,4],[-587.5,-21.1,12.8,5.6,3.13,3],[-587.9,-14.5,8.6,6.0,-0.01,4],[-588.3,-43.4,7.8,7.0,1.56,5],[-593.6,142.7,33.3,12.0,-0.65,10],[-598.1,-49.1,9.1,8.1,-0.01,3],[-598.8,-38.0,7.8,10.2,1.56,3],[-599.6,-28.5,7.9,6.3,-0.01,3],[-609.1,-20.0,9.1,7.2,1.56,3],[-613.1,-38.2,8.3,7.5,-1.58,4],[-618.7,-53.4,14.8,9.3,-1.58,4],[-619.5,-29.1,8.5,6.0,3.13,4],[-621.4,-16.8,11.2,7.7,-1.58,4],[-631.1,-16.1,9.4,7.4,-0.01,4],[-650.5,-20.1,12.1,9.0,-1.58,3],[-672.8,-46.7,39.4,23.9,-0.03,5],[-694.3,-22.5,10.3,7.6,-1.56,4],[-706.7,-35.4,19.9,15.4,1.05,5],[-711.8,103.0,10.0,5.4,1.37,5],[-727.2,-38.7,16.3,9.4,-1.12,4],[-739.7,-18.4,9.3,32.9,1.58,6],[-744.1,119.6,8.3,6.3,-1.56,4],[-744.4,106.4,6.9,6.3,-1.6,4]];

const K = .555, X = s => -250 - (s - 400) * K, at = no => (no - 1960) * 10;   // 도로명주소 번호 2 = 실제 20m
const FZ = { S: 10, N: 68 };
// 실제 골목 위치 (고개에서 잰 거리 m)
const ALLEYS = { S: [464, 636, 764, 880, 1011, 1075], N: [461, 496, 567, 725, 771, 826, 949, 1011, 1077, 1221] };

// [번지, 이름, 폭, 층, 외벽, 색, 1층 가게들, 위층 간판, 창 모양]   가게 = [종류, 간판]
const SOUTH = [
  [2004, '텔콤빌딩', 21, 7, 'metal', 0xb9c2c9, [['lobby', ''], ['office', '텔콤빌딩 사당']], [], 'curtain'],
  [2008, '금산빌딩', 16, 5, 'tile', 0xd9c9ae, [['parts', '금산빌딩'], ['lobby', '']], ['태구공영'], 'band'],
  [2010, '매일빌딩', 15, 5, 'brick', 0xa8644a, [['office', '매일빌딩'], ['lobby', '']], ['드림씨어터'], 'punch'],
  [2014, '화이트큐브', 17, 6, 'plain', 0xf0f0ec, [['cafe', '화이트큐브'], ['lobby', '']], [], 'cube'],
  [2016, '정인빌딩', 15, 5, 'stone', 0xc3bdb2, [['office', '정인빌딩'], ['lobby', '']], [], 'band'],
  [2018, 'G빌딩', 15, 6, 'metal', 0x4d545b, [['lobby', ''], ['office', 'G빌딩']], [], 'pier'],
  [2022, '정윤빌딩', 18, 5, 'tile', 0xc9b7a4, [['mart', '남현동 예술인마을'], ['lobby', '']], ['천프로짐'], 'band'],
  [2030, '우림교회', 21, 3, 'brick', 0x9c5a43, [], [], 'church'],
  [2032, '세인투게더빌딩', 20, 5 /* 확인 */, 'stone', 0xd6d3cb, [['cafe', '세인투게더'], ['lobby', ''], ['office', '']], [], 'curtain'],
  [2036, '사보이', 19, 5 /* 확인 */, 'brick', 0xb07a5c, [['food', '더 사보이 스윙바'], ['lobby', '']], ['SAVOY BALLROOM'], 'band'],
  [2038, 'ELOHIM TOWER', 19, 5 /* 확인 */, 'stone', 0xbfb3a6, [['office', 'ELOHIM TOWER'], ['lobby', '']], ['어반플레이 댄스 아카데미'], 'punch'],
  [2046, '', 14, 4, 'tile', 0xdedad0, [['food', '본도시락'], ['food', '당당']], [], 'punch'],
  [2048, '로잔빌딩', 18, 7, 'stone', 0xb4aa9d, [['office', '로잔빌딩'], ['lobby', '']], ['코시롱'], 'pier'],
  [2050, '', 14, 4, 'brick', 0x8d5746, [['cafe', '카페 하꿈'], ['hair', '살롱드키코']], [], 'punch'],
  [2052, '광일빌딩', 16, 5, 'tile', 0xcfc6b6, [['parts', '광일빌딩'], ['lobby', '']], ['스윙스캔들'], 'band'],
  [2054, 'e트라이앵글', 14, 6, 'metal', 0x7f96a4, [['lobby', ''], ['cafe', 'e트라이앵글']], [], 'curtain'],
  [2056, '태림빌딩', 20, 6, 'stone', 0xd0c8ba, [['pharm', '태림약국'], ['lobby', ''], ['food', '분더킨트']], ['빛의안과의원', '연세아이보리소아과'], 'band'],
  [2060, '', 13, 4, 'plain', 0xe9dfca, [['cafe', '메가MGC커피'], ['food', '연어무한리필']], [], 'punch'],
  [2062, '', 14, 4, 'brick', 0xa56f55, [['cvs', 'GS25'], ['hair', '블랑코헤어']], ['정지영미용실'], 'punch'],
  [2064, '네스코N타워', 26, 8, 'metal', 0xa9b4bb, [['pharm', '명진팜약국'], ['food', '백소정'], ['lobby', ''], ['cafe', 'Pierna Cafe']], ['사당똑바른정형외과', '연세위드내과', '단단플란트치과', '스포애니'], 'curtain'],
  [2068, '르메이에르 강남타운', 28, 15 /* 확인 */, 'stone', 0xcbbfae, [['food', '키핏'], ['cafe', '터미널 에스프레소'], ['lobby', ''], ['cvs', '편의점']], [], 'tower'],
  [2072, '도원회관', 21, 8 /* 확인 */, 'stone', 0xe0ddd6, [['food', '참배나무골'], ['lobby', '']], ['도원회관'], 'pier'],
  [2074, '', 16, 4, 'brick', 0x91584a, [['food', '오발탄'], ['mart', '롯데마이슈퍼']], [], 'punch'],
  [2076, '남서울미술관', 27, 2 /* 확인 */, 'brick', 0xa04f3c, [], [], 'museum'],
  [2080, '우리은행', 23, 6, 'stone', 0xc9c4ba, [['bank', '우리은행'], ['lobby', ''], ['atm', '365 자동화코너']], ['도전빌딩'], 'band'],
  [2085, '삼진빌딩', 16, 5, 'tile', 0xd8c7b3, [['cafe', '카페베네'], ['food', '미창조']], ['준코노래타운'], 'band'],
  [2089, '성광빌딩', 16, 7, 'metal', 0x8b969c, [['cafe', '스타벅스 리저브'], ['lobby', '']], ['고베그릴', 'SKINBAND'], 'curtain'],
];
const NORTH = [
  [2005, '강남드리움아파트', 19, 10, 'plain', 0xe6e0d4, [['lobby', '강남드리움'], ['estate', '드리움 부동산']], [], 'tower'],
  [2007, '예찬빌딩', 14, 5, 'brick', 0xa3654e, [['office', '예찬빌딩'], ['lobby', '']], [], 'punch'],
  [2009, '스톤하우스', 13, 5, 'stone', 0xa9a49b, [['cafe', '스톤하우스']], [], 'punch'],
  [2011, '옥암빌딩', 14, 5, 'tile', 0xcdbfa8, [['parts', '옥암빌딩'], ['lobby', '']], [], 'band'],
  [2013, '모범빌딩', 14, 5, 'brick', 0xb87f60, [['office', '모범빌딩'], ['lobby', '']], [], 'band'],
  [2017, '한국엔지니어링협회', 19, 6, 'stone', 0xb9b6ae, [['lobby', '한국엔지니어링협회'], ['office', '']], [], 'pier'],
  [2019, '경신빌딩', 15, 5, 'tile', 0xd5cdbf, [['food', '경신빌딩'], ['lobby', '']], [], 'band'],
  [2021, '중앙대학교동창회관', 19, 7, 'stone', 0xc7beb0, [['lobby', '중앙대학교동창회관'], ['cafe', '']], [], 'pier'],
  [2025, '동작구치매안심센터', 17, 4, 'metal', 0xdcd9cf, [['lobby', '동작구치매안심센터'], ['clinic', '']], [], 'band'],
  [2027, '탑플레이스', 14, 5, 'plain', 0xd9d2c5, [['hair', '도로시네일'], ['cafe', '풍경달다']], ['탑플레이스'], 'punch'],
  [2029, '', 15, 4, 'brick', 0xa96b50, [['cvs', 'CU'], ['food', '콩두주백']], [], 'punch'],
  [2037, '유일빌딩', 16, 5, 'tile', 0xc6bba9, [['hair', '더블유비스킨'], ['lobby', '']], ['유일빌딩'], 'band'],
  [2041, '', 13, 4, 'brick', 0x945a47, [['toy', '저글링샵'], ['lobby', '']], [], 'punch'],
  [2043, '', 13, 4, 'plain', 0xe5ddce, [['toy', '렉쳐노트'], ['lobby', '']], [], 'punch'],
  [2045, '동진빌딩', 16, 5, 'tile', 0xbfc2bd, [['cvs', '이마트24'], ['lobby', '']], ['동진빌딩'], 'band'],
  [2047, '유니포인트', 16, 7, 'metal', 0x6f818d, [['lobby', '유니포인트'], ['office', '']], [], 'curtain'],
  [2053, '', 14, 4, 'stone', 0xcfcac0, [['photo', '스튜디오 리쥬'], ['lobby', '']], [], 'punch'],
  [2055, '', 19, 6, 'tile', 0xdad4c8, [['fast', '롯데리아'], ['lobby', '']], ['365 미소내과의원', '포도밭에서'], 'band'],
  [2057, '', 20, 6, 'stone', 0xd8d8d4, [['daiso', '다이소'], ['daiso', ''], ['lobby', '']], ['파란약국', '루카이비인후과'], 'band'],
  [2059, '', 14, 5, 'brick', 0xaa7358, [['pharm', '평화온누리약국'], ['food', '투다리']], [], 'punch'],
  [2061, '', 14, 5, 'plain', 0xe7e2d6, [['cafe', '컴포즈커피'], ['lobby', '']], [], 'punch'],
  [2067, '정석빌딩', 18, 6, 'stone', 0xbdb3a4, [['bank', 'MG새마을금고'], ['lobby', '']], ['정석빌딩'], 'band'],
  [2069, '', 14, 5, 'tile', 0xd2c5ad, [['food', '샐레트'], ['lobby', '']], [], 'punch'],
  [2073, '진영빌딩', 14, 5, 'brick', 0x9b6450, [['hair', '진영빌딩'], ['lobby', '']], [], 'band'],
  [2075, '용훈빌딩', 14, 5, 'stone', 0xc5c3bc, [['food', '용훈빌딩'], ['lobby', '']], ['한국감사협회', '아이엠필라테스'], 'band'],
  [2077, '건축회관', 18, 7, 'metal', 0x9aa5ab, [['cafe', '위드피아노'], ['lobby', '']], ['건축회관', '엠치과의원'], 'pier'],
  [2081, '사당노인종합복지관', 20, 5, 'brick', 0xb58a6c, [['lobby', '사당노인종합복지관'], ['clinic', '']], [], 'band'],
  [2083, '', 16, 6, 'tile', 0xd0cabd, [['bank', '수협'], ['lobby', '']], ['일류뮤직'], 'band'],
  [2085, '', 16, 7, 'metal', 0xc3cacf, [['daiso', '올리브영'], ['lobby', '']], ['한울갈비'], 'curtain'],
];
// 큰길 뒤로 솟은 건물: [거리 s, z, 폭, 깊이, 층, 이름]
const TOWERS = [[1103, 100, 22, 20, 20, '덕창빌딩'], [1134, 97, 20, 15, 10, ''], [1206, 98, 15, 17, 10, ''], [1255, 101, 14, 20, 15, 'SR HOTEL']];
// 큰길에서 떨어진 땅의 높이 (실측 지형, 40m 간격): 남쪽 [45,70,100,140,190m], 북쪽 같은 순서
const LIFT = [[-2,-2,2,6,9,8,11,12,8,4],[0,1,3,5,7,6,9,10,8,7],[2,3,3,3,5,3,6,7,7,8],[1,2,1,1,1,1,3,5,6,7],[-2,-2,-1,-1,-2,0,1,2,4,5],[-3,-3,-2,-3,-3,-1,0,1,3,6],[-2,-1,0,-1,1,-1,1,2,5,7],[0,1,2,2,3,1,3,5,6,5],[0,0,1,2,4,1,4,7,7,3],[0,-1,-1,1,3,1,4,7,7,2],[0,-2,-3,-1,-2,-1,1,3,4,2],[0,-1,-3,-4,-7,-2,-1,0,1,2],[1,-1,-3,-5,-6,-2,-2,-1,1,3],[1,0,0,-1,0,0,0,0,3,6],[1,1,2,2,5,1,1,0,3,6],[1,2,3,4,7,1,-1,-1,0,3],[0,1,3,4,8,0,-2,-2,-2,0],[0,1,2,4,8,0,-1,-2,-3,-2],[0,1,3,4,9,0,-1,-2,-4,-4],[0,1,3,6,9,0,-1,-1,-3,-2],[1,2,5,7,10,0,-1,-2,-2,0],[4,5,5,7,11,0,-2,-3,-3,-1],[6,6,3,4,11,-1,-2,-4,-4,-4],[5,3,1,3,10,0,-1,-3,-5,-5],[2,1,1,4,10,2,1,-1,-4,-4],[0,0,1,4,10,2,2,1,-2,-2],[-1,-1,0,3,9,1,2,1,-1,-2]];

const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** 큰길에서 떨어진 땅이 길보다 얼마나 높은지 */
function lift(x, z) {
  const row = clamp((-250 - x) / K / 40 + .5, 0, LIFT.length - 1.001), i = row | 0, f = row - i;
  const south = z < 44, o = Math.abs(z - 44) / .66, D = [45, 70, 100, 140, 190], base = south ? 0 : 5;
  const col = r => { if (o <= 45) return LIFT[r][base] * clamp((o - 32) / 13, 0, 1); for (let k = 1; k < 5; k++) if (o < D[k]) return lerp(LIFT[r][base + k - 1], LIFT[r][base + k], (o - D[k - 1]) / (D[k] - D[k - 1])); return LIFT[r][base + 4]; };
  const yard = south ? clamp(2.4 - Math.abs(x + 712) / 13, 0, 1) * clamp((z + 44) / 14, 0, 1) : 0;   // 남서울미술관 마당은 완만하게
  return Math.max(0, lerp(col(i), col(i + 1), f)) * .95 * (1 - .8 * yard);
}
/** 실제로 숲인 곳: 고개 바로 아래 양쪽, 그 뒤로는 까치산 쪽 언덕 */
const wooded = (x, z) => x > X(446) || (z > 92 && x > X(700)) || (z < -14 && x > X(560));

/** 같은 재질끼리 64m 구역으로 묶어 한 번에 그리는 상자 · 면 모음 */
class Batch {
  constructor() { this.cells = new Map(); }
  cell(mat, x) { const k = mat + '|' + Math.floor(x / 150); let c = this.cells.get(k); if (!c) this.cells.set(k, c = { mat, p: [], n: [], u: [], c: [], i: [] }); return c; }
  quad(mat, P, n, uv, col) { const c = this.cell(mat, P[0][0]), b = c.p.length / 3; for (let k = 0; k < 4; k++) { c.p.push(...P[k]); c.n.push(...n); c.u.push(...uv[k]); c.c.push(col.r, col.g, col.b); } c.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  build(parent, mats) { for (const c of this.cells.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(c.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c.c, 3)); g.setIndex(c.i);
    const M = mats[c.mat], m = new THREE.Mesh(g, M); m.castShadow = !!M.userData.shadow; m.receiveShadow = true; m.name = 'sadang435-' + c.mat; parent.add(m); } }
}
const DULL = new Set([0xa8644a, 0xb07a5c, 0x8d5746, 0xa56f55, 0x91584a, 0xa3654e, 0xb87f60, 0xa96b50, 0x945a47, 0xaa7358, 0x9b6450, 0xb58a6c, 0xa55f47, 0x8f5140, 0xb87a5c, 0xc0957a, 0xa35c44, 0xa56a52]);
const colors = new Map(), C = h => { let c = colors.get(h); if (!c) colors.set(h, c = tone(h)); return c; };
const tone = h => { const c = new THREE.Color(h); return DULL.has(h) ? c.lerp(new THREE.Color(0x85776d), .45) : c; }, shade = (h, k) => tone(h).multiplyScalar(k);

/** 건물 하나의 좌표계: u = 길에서 볼 때 오른쪽, v = 길 쪽. 바깥 그룹이 6% 기울어 있어 바닥을 다시 수평으로 맞춤 */
class Frame {
  constructor(B, x, y, z, ang) { this.B = B; this.x = x; this.y = y; this.z = z; this.c = Math.cos(ang); this.s = Math.sin(ang); }
  pt(u, y, v) { const dx = u * this.c + v * this.s; return [this.x + dx, this.y + y + .06 * dx, this.z - u * this.s + v * this.c]; }
  nr(u, y, v) { return [u * this.c + v * this.s, y, -u * this.s + v * this.c]; }
  /** 길 쪽을 보는 면 (텍스처 칸 uv = [u0,v0,u1,v1]) */
  face(mat, u0, u1, y0, y1, v, uv, col = C(0xffffff)) { this.B.quad(mat, [this.pt(u0, y0, v), this.pt(u1, y0, v), this.pt(u1, y1, v), this.pt(u0, y1, v)], this.nr(0, 0, 1), [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], col); }
  /** 옆을 보는 면: d = 1 오른쪽, -1 왼쪽 */
  side(mat, d, u, v0, v1, y0, y1, uv, col = C(0xffffff)) { const a = d > 0 ? v1 : v0, b = d > 0 ? v0 : v1; this.B.quad(mat, [this.pt(u, y0, a), this.pt(u, y0, b), this.pt(u, y1, b), this.pt(u, y1, a)], this.nr(d, 0, 0), [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], col); }
  back(mat, u0, u1, y0, y1, v, uv, col = C(0xffffff)) { this.B.quad(mat, [this.pt(u1, y0, v), this.pt(u0, y0, v), this.pt(u0, y1, v), this.pt(u1, y1, v)], this.nr(0, 0, -1), [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], col); }
  box(mat, u0, u1, y0, y1, v0, v1, col, faces = 'flrtub') {
    const t = 4, c = col.isColor ? col : C(col), q = (a, b, e, f) => [a / t, b / t, e / t, f / t];
    if (faces.includes('f')) this.face(mat, u0, u1, y0, y1, v1, q(u0, y0, u1, y1), c);
    if (faces.includes('b')) this.back(mat, u0, u1, y0, y1, v0, q(u0, y0, u1, y1), c);
    if (faces.includes('r')) this.side(mat, 1, u1, v0, v1, y0, y1, q(v0, y0, v1, y1), c);
    if (faces.includes('l')) this.side(mat, -1, u0, v0, v1, y0, y1, q(v0, y0, v1, y1), c);
    if (faces.includes('t')) this.B.quad(mat, [this.pt(u0, y1, v1), this.pt(u1, y1, v1), this.pt(u1, y1, v0), this.pt(u0, y1, v0)], [0, 1, 0], [[u0 / t, v1 / t], [u1 / t, v1 / t], [u1 / t, v0 / t], [u0 / t, v0 / t]], c);
    if (faces.includes('u')) this.B.quad(mat, [this.pt(u0, y0, v0), this.pt(u1, y0, v0), this.pt(u1, y0, v1), this.pt(u0, y0, v1)], [0, -1, 0], [[u0 / t, v0 / t], [u1 / t, v0 / t], [u1 / t, v1 / t], [u0 / t, v1 / t]], c);
  }
  /** 물탱크 · 기둥 */
  drum(mat, u, v, r, y0, y1, col, n = 10) { const c = C(col); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, A = [u + Math.sin(a) * r, v + Math.cos(a) * r], D = [u + Math.sin(b) * r, v + Math.cos(b) * r], m = (a + b) / 2;
    this.B.quad(mat, [this.pt(A[0], y0, A[1]), this.pt(D[0], y0, D[1]), this.pt(D[0], y1, D[1]), this.pt(A[0], y1, A[1])], this.nr(Math.sin(m), 0, Math.cos(m)), [[0, 0], [.2, 0], [.2, .5], [0, .5]], c);
    this.B.quad(mat, [this.pt(A[0], y1, A[1]), this.pt(D[0], y1, D[1]), this.pt(u, y1 + r * .18, v), this.pt(u, y1 + r * .18, v)], [0, 1, 0], [[0, 0], [.1, 0], [.1, .1], [0, .1]], c); } }
}

/* ── 그림 (모두 캔버스로 직접 그림) ── */
function wallTextures(canvasTex) {
  const make = (draw, seed) => canvasTex(512, 512, (c, w, h) => draw(c, w, h, rand(seed)), { repeat: true });
  const grime = (c, w, h, R, n = 26) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, l = 60 + R() * 200, g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(60,55,48,.07)'); g.addColorStop(1, 'rgba(60,55,48,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + R() * 9, l); } };
  return {
    brick: make((c, w, h, R) => { c.fillStyle = '#b9b2a8'; c.fillRect(0, 0, w, h); const H = 512 / 56, W = 512 / 18; for (let r = 0; r < 56; r++) for (let k = -1; k < 19; k++) { const t = 205 + R() * 50, s = R() < .07 ? .78 : 1; c.fillStyle = `rgb(${t * s | 0},${t * s * .97 | 0},${t * s * .94 | 0})`; c.fillRect(k * W + (r % 2) * W / 2 + .8, r * H + .8, W - 1.6, H - 1.6); } grime(c, w, h, R); }, 1),
    tile: make((c, w, h, R) => { c.fillStyle = '#c4c0b8'; c.fillRect(0, 0, w, h); const H = 512 / 40, W = 512 / 20; for (let r = 0; r < 40; r++) for (let k = 0; k < 20; k++) { const t = 226 + R() * 28; c.fillStyle = `rgb(${t | 0},${t * .99 | 0},${t * .97 | 0})`; c.fillRect(k * W + 1, r * H + 1, W - 2, H - 2); } grime(c, w, h, R, 40); }, 2),
    stone: make((c, w, h, R) => { c.fillStyle = '#ece9e4'; c.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) { const t = R(); c.fillStyle = `rgba(${t < .5 ? '90,84,76' : '255,255,255'},${.04 + R() * .09})`; c.fillRect(k * 128, r * 85.33, 128, 85.33); } for (let i = 0; i < 9000; i++) { c.fillStyle = ['rgba(60,56,52,.09)', 'rgba(255,255,255,.25)', 'rgba(130,110,95,.09)'][i % 3]; c.fillRect(R() * w, R() * h, 1.5, 1.5); } c.fillStyle = '#b3aea5'; for (let r = 0; r <= 6; r++) c.fillRect(0, r * 85.33 - 1, w, 2); for (let k = 0; k <= 4; k++) c.fillRect(k * 128 - 1, 0, 2, h); grime(c, w, h, R, 14); }, 3),
    metal: make((c, w, h, R) => { c.fillStyle = '#eef0f1'; c.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const g = c.createLinearGradient(k * 170, r * 128, k * 170 + 170, r * 128 + 128); g.addColorStop(0, `rgba(255,255,255,${.1 + R() * .3})`); g.addColorStop(1, `rgba(120,128,134,${.05 + R() * .14})`); c.fillStyle = g; c.fillRect(k * 170.67, r * 128, 170.67, 128); } c.fillStyle = '#6d7276'; for (let r = 0; r <= 4; r++) c.fillRect(0, r * 128 - 1.5, w, 3); for (let k = 0; k <= 3; k++) c.fillRect(k * 170.67 - 1.5, 0, 3, h); }, 4),
    plain: make((c, w, h, R) => { c.fillStyle = '#efece6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.25)' : 'rgba(90,84,74,.07)'; c.fillRect(R() * w, R() * h, 2, 2); } grime(c, w, h, R, 50); }, 5),
  };
}
const WN = 4;   // 창문 그림 4x4칸
function windowTextures(canvasTex) {
  const draw = night => (c, w, h) => { const R = rand(77), S = w / WN; c.fillStyle = '#000'; c.fillRect(0, 0, w, h); for (let k = 0; k < 16; k++) { const x = (k % 4) * S, y = (k >> 2) * S, kind = k % 8, lit = [1, 4, 6, 9, 13, 14].includes(k); c.save(); c.beginPath(); c.rect(x, y, S, S); c.clip(); c.translate(x, y);
    if (night) { c.fillStyle = lit ? (k % 3 ? '#ffdca6' : '#dfeeff') : '#05070a'; c.fillRect(0, 0, S, S); if (lit) { c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) c.fillRect(S * .12 + i * S * .3, S * .13, S * .18, S * .035); } }
    else { const g = c.createLinearGradient(0, 0, S * .5, S); g.addColorStop(0, '#7f98a8'); g.addColorStop(.4, '#4c606d'); g.addColorStop(1, '#273640'); c.fillStyle = g; c.fillRect(0, 0, S, S); c.fillStyle = 'rgba(20,28,34,.5)'; c.fillRect(0, S * .55, S, S * .45);
      c.fillStyle = 'rgba(210,226,236,.13)'; c.beginPath(); c.moveTo(S * .1, 0); c.lineTo(S * .45, 0); c.lineTo(S * .1, S); c.lineTo(-S * .2, S); c.fill(); }
    if (kind === 1 || kind === 5) { const d = kind === 1 ? .55 : .85; for (let j = 0; j < S * d; j += 9) { c.fillStyle = night ? 'rgba(60,50,35,.55)' : 'rgba(222,218,206,.82)'; c.fillRect(0, j, S, night ? 3 : 6.5); } }
    if (kind === 2) { c.fillStyle = night ? 'rgba(30,20,10,.5)' : 'rgba(196,186,168,.85)'; c.fillRect(0, 0, S * .28, S); c.fillRect(S * .74, 0, S * .26, S); }
    if (kind === 4) { c.fillStyle = night ? 'rgba(25,30,38,.8)' : 'rgba(30,38,46,.75)'; for (let i = 0; i < 4; i++) { c.fillRect(S * (.08 + i * .23), S * .66, S * .17, S * .34); c.fillRect(S * (.11 + i * .23), S * .54, S * .1, S * .1); } }
    if (kind === 7) { c.fillStyle = night ? 'rgba(80,60,30,.4)' : 'rgba(240,240,236,.6)'; c.fillRect(S * .1, S * .2, S * .34, S * .36); }
    // 창틀
    c.strokeStyle = night ? '#000' : '#d4d6d4'; c.lineWidth = S * .035; c.strokeRect(S * .017, S * .017, S * .966, S * .966); c.beginPath(); c.moveTo(S / 2, 0); c.lineTo(S / 2, S); c.stroke(); c.lineWidth = S * .02; c.strokeStyle = night ? '#000' : '#6a7074'; c.beginPath(); c.moveTo(S * .535, 0); c.lineTo(S * .535, S); c.stroke();
    if (k % 3 === 0) { c.beginPath(); c.moveTo(0, S * .72); c.lineTo(S, S * .72); c.stroke(); }
    c.restore(); } };
  return [canvasTex(1024, 1024, draw(false)), canvasTex(1024, 1024, draw(true))];
}
const windowUV = k => { const a = (k % 4) / 4, b = 1 - (k >> 2) / 4, e = .002; return [a + e, b - .25 + e, a + .25 - e, b - e]; };

const SHOP = ['lobby', 'office', 'cafe', 'food', 'pharm', 'cvs', 'bank', 'atm', 'daiso', 'mart', 'hair', 'estate', 'clinic', 'fast', 'parts', 'photo', 'toy', 'shut', 'garage', 'bbq'];
function shopTextures(canvasTex) {   // 5 x 4칸, 가로 5m x 세로 3.2m 가게 정면
  const W = 409.6, H = 256, tone = { lobby: ['#8f8a80', '#57524a'], office: ['#a3abae', '#545c62'], cafe: ['#c79f72', '#4a3527'], food: ['#e0b27c', '#5c3a26'], pharm: ['#f1f4ee', '#9db79f'], cvs: ['#f3f6f8', '#8fb3c9'], bank: ['#e3e9ef', '#5f7f9f'], atm: ['#dfe7ee', '#456a92'], daiso: ['#fbf4ee', '#d99c8a'], mart: ['#f5efe0', '#b99a62'], hair: ['#f0e6e2', '#a98a84'], estate: ['#e9e6dc', '#7c8c74'], clinic: ['#c3d2d4', '#6d9096'], fast: ['#f3d9c4', '#a9452f'], parts: ['#b9bcbb', '#53585b'], photo: ['#d9d4cc', '#4d4a48'], toy: ['#f4e6c8', '#c78a4c'], shut: ['#a9adaf', '#7f8487'], garage: ['#4a4d50', '#222527'], bbq: ['#dda36c', '#4a2c1e'] };
  const goods = ['#d94f3d', '#f0b83c', '#3f8f5a', '#3c6fb0', '#efece2', '#c86a94', '#7a5a3c', '#5fb0b8'];
  const draw = night => (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); const R = rand(501); SHOP.forEach((name, k) => { const x = (k % 5) * W, y = (k / 5 | 0) * H, [a, b] = tone[name]; c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); c.translate(x, y); if (night) c.globalAlpha = .82;
    if (name === 'shut') { for (let j = 0; j < H; j += 10) { c.fillStyle = night ? '#07080a' : j % 20 ? '#a4a8aa' : '#8d9295'; c.fillRect(0, j, W, 10); } if (!night) { c.fillStyle = 'rgba(70,60,50,.15)'; for (let i = 0; i < 20; i++) c.fillRect(R() * W, R() * H, 4, 60); } c.restore(); return; }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(.72, a); g.addColorStop(.74, b); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0, W, 26); c.fillStyle = '#fff8e2'; for (let i = 0; i < 5; i++) c.fillRect(24 + i * 78, 14, 46, 6);
    const shelf = (n, x0, x1, y0, y1) => { const dh = (y1 - y0) / n; for (let r = 0; r < n; r++) { for (let p = x0; p < x1;) { const q = 5 + R() * 9; c.fillStyle = goods[R() * 8 | 0]; c.fillRect(p, y0 + r * dh + dh * (.15 + R() * .25), q - 1, dh * .6); p += q; } c.fillStyle = '#e8e6e0'; c.fillRect(x0, y0 + r * dh + dh * .84, x1 - x0, 3); } };
    const person = (px, py, s, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(px, py, s * .5, s * 1.15, 0, 0, 7); c.fill(); c.fillStyle = '#d9b08f'; c.beginPath(); c.arc(px, py - s * 1.45, s * .36, 0, 7); c.fill(); c.fillStyle = '#2b2320'; c.beginPath(); c.arc(px, py - s * 1.58, s * .37, 3.1, 6.3); c.fill(); };
    if (['cvs', 'daiso', 'mart', 'toy'].includes(name)) { shelf(5, 12, W - 12, 40, 200); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 34, W, 8); }
    if (name === 'pharm') { shelf(4, 14, W - 14, 40, 140); c.fillStyle = '#fff'; c.fillRect(20, 150, W - 40, 60); c.fillStyle = '#3a9a5c'; c.fillRect(20, 150, W - 40, 8); person(200, 140, 24, '#f7f7f5'); }
    if (['cafe', 'food', 'fast', 'bbq'].includes(name)) { c.fillStyle = 'rgba(40,25,15,.55)'; c.fillRect(20, 40, 150, 70); c.fillStyle = '#f7e9c8'; for (let i = 0; i < 5; i++) c.fillRect(32, 50 + i * 11, 60 + R() * 60, 4); for (let i = 0; i < 4; i++) { c.fillStyle = '#ffd68c'; c.beginPath(); c.arc(60 + i * 100, 58, 10, 0, 7); c.fill(); c.fillStyle = '#3a2a1e'; c.fillRect(59 + i * 100, 26, 2, 24); } for (let i = 0; i < 4; i++) { person(52 + i * 98, 168, 20, ['#48617a', '#a3574a', '#e3ded2', '#4f6b52'][i]); c.fillStyle = '#6d4a30'; c.fillRect(66 + i * 98, 172, 48, 7); c.fillRect(87 + i * 98, 178, 6, 34); } }
    if (['bank', 'office', 'estate', 'clinic', 'lobby'].includes(name)) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(40, 44, 120, 74); c.fillStyle = b; c.fillRect(180, 134, 190, 60); c.fillStyle = '#f5f3ee'; c.fillRect(176, 128, 198, 8); person(240, 118, 19, '#40566d'); person(318, 118, 19, '#e9e6df'); if (name === 'estate') { for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? '#fffdf4' : '#ffe27a'; c.fillRect(20 + (i % 6) * 64, 60 + (i / 6 | 0) * 62, 52, 50); c.fillStyle = '#c8452f'; c.fillRect(25 + (i % 6) * 64, 68 + (i / 6 | 0) * 62, 36, 5); } } c.fillStyle = '#4f7b48'; c.beginPath(); c.ellipse(24, 150, 20, 44, 0, 0, 7); c.fill(); }
    if (name === 'atm') for (let i = 0; i < 4; i++) { c.fillStyle = '#2d5f98'; c.fillRect(30 + i * 95, 70, 66, 140); c.fillStyle = '#bfe2ff'; c.fillRect(40 + i * 95, 88, 46, 34); c.fillStyle = '#dfe5ea'; c.fillRect(40 + i * 95, 132, 46, 26); }
    if (name === 'hair' || name === 'photo') for (let i = 0; i < 3; i++) { c.fillStyle = '#fdfdfb'; c.fillRect(34 + i * 130, 50, 74, 96); c.fillStyle = '#a7bcc6'; c.fillRect(40 + i * 130, 56, 62, 84); person(70 + i * 130, 178, 19, i % 2 ? '#2f2f33' : '#b86d74'); }
    if (name === 'parts') { shelf(3, 14, 200, 50, 190); c.fillStyle = '#c8412c'; c.fillRect(230, 120, 70, 80); c.fillStyle = '#2f3337'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(340, 70 + i * 32, 24, 0, 7); c.fill(); } }
    if (name === 'garage') { c.fillStyle = '#d9d9d4'; for (let i = 0; i < 3; i++) c.fillRect(20 + i * 140, 190, 4, 60); c.fillStyle = '#9aa7b2'; c.beginPath(); c.roundRect(60, 128, 130, 66, 18); c.fill(); c.fillStyle = '#fff2c4'; c.fillRect(66, 158, 18, 10); c.fillRect(166, 158, 18, 10); }
    if (!night) { c.globalAlpha = 1; const s = c.createLinearGradient(0, 0, W, H); s.addColorStop(0, 'rgba(190,214,228,.36)'); s.addColorStop(.35, 'rgba(60,80,92,.16)'); s.addColorStop(.6, 'rgba(200,222,234,.24)'); s.addColorStop(1, 'rgba(30,44,54,.34)'); c.fillStyle = s; c.fillRect(0, 0, W, H); }
    c.globalAlpha = 1;   // 유리문과 창살
    c.fillStyle = night ? '#000' : ['cafe', 'food', 'bbq', 'hair'].includes(name) ? '#2a2522' : '#b9bfc3'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 14, W, 14); for (const p of [0, .24, .5, .74, 1]) c.fillRect(p * W - 4, 0, 8, H); c.fillRect(W * .5, 46, W * .24, 5);
    c.fillStyle = night ? '#111' : '#eceff0'; c.fillRect(W * .5 + 14, 120, 5, 62); c.fillRect(W * .74 - 20, 120, 5, 62);
    if (!night && name !== 'lobby') { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(W * .24 + 14, 150, 62, 30); c.fillStyle = goods[k % 8]; c.fillRect(W * .24 + 18, 156, 44, 7); c.fillRect(16, 196, W * .24 - 32, 9); }
    c.restore(); }); };
  return [canvasTex(2048, 1024, draw(false)), canvasTex(2048, 1024, draw(true))];
}
const shopUV = name => { const k = Math.max(0, SHOP.indexOf(name)), e = .001; return [(k % 5) / 5 + e, 1 - ((k / 5 | 0) + 1) / 4 + e, (k % 5 + 1) / 5 - e, 1 - (k / 5 | 0) / 4 - e]; };

/** 간판 글씨를 한 장에 모아 그림. want()로 자리를 먼저 받고 draw()에서 한 번에 그림 */
class Signs {
  constructor(size = 2048, tall = 3072) { this.size = size; this.tall = tall; this.rows = []; this.y = 0; this.list = []; this.map = new Map(); }
  want(text, w, h, bg, fg, kind = 'h', sub = '') {
    const key = [text, w, h, bg, fg, kind, sub].join('|'); if (this.map.has(key)) return this.map.get(key);
    let q = this.rows.find(q => q.h >= h && q.h <= h + 16 && q.x + w <= this.size);   // 높이가 비슷한 줄에 이어 붙임
    if (!q) { if (this.y + h > this.tall) throw new Error('sadang435: 간판 그림 자리가 모자라요'); this.rows.push(q = { x: 0, y: this.y, h }); this.y += h + 2; }
    const r = { text, x: q.x, y: q.y, w, h, bg, fg, kind, sub }; q.x += w + 2; this.list.push(r); const S = this.size, T = this.tall, uv = [(r.x + 1) / S, 1 - (r.y + h - 1) / T, (r.x + w - 1) / S, 1 - (r.y + 1) / T]; this.map.set(key, uv); return uv;
  }
  texture(canvasTex) { return canvasTex(this.size, this.tall, c => { c.clearRect(0, 0, this.size, this.tall); c.textAlign = 'center'; c.textBaseline = 'middle'; const font = '"Noto Sans KR","NanumGothic","Malgun Gothic",sans-serif';
    for (const r of this.list) { c.save(); c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.translate(r.x, r.y); if (r.bg) { c.fillStyle = r.bg; c.fillRect(0, 0, r.w, r.h); if (r.kind === 'h') { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 0, r.w, r.h * .1); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, r.h * .92, r.w, r.h * .08); } } c.fillStyle = r.fg;
      if (r.kind === 'v') { const ch = [...r.text.replace(/ /g, '')], n = ch.length, s = Math.min(r.w * .78, (r.h - 12) / n * .94); c.font = `800 ${s}px ${font}`; ch.forEach((t, i) => c.fillText(t, r.w / 2, 6 + (i + .54) * (r.h - 12) / n)); }
      else { c.font = `800 ${r.h * (r.sub ? .46 : .62)}px ${font}`; c.fillText(r.text, r.w / 2, r.h * (r.sub ? .38 : .54), r.w * .92); if (r.sub) { c.font = `600 ${r.h * .24}px ${font}`; c.fillText(r.sub, r.w / 2, r.h * .78, r.w * .9); } }
      c.restore(); } }); }
}
const BRAND = { 'GS25': ['#1e63b5', '#fff'], 'CU': ['#6a2f8f', '#c8e04a'], '이마트24': ['#f0b41c', '#2b2b2b'], '다이소': ['#d8262f', '#fff'], '올리브영': ['#f7f7f2', '#7aa51f'], '메가MGC커피': ['#f7c61c', '#2a2320'], '컴포즈커피': ['#f3cf1d', '#1d1d1d'], '롯데리아': ['#c9252c', '#fff'], '스타벅스 리저브': ['#17130f', '#d8c08a'], '우리은행': ['#1167b1', '#fff'], '365 자동화코너': ['#1167b1', '#fff'], 'MG새마을금고': ['#0f6db3', '#fff'], '수협': ['#0a5aa6', '#fff'], '본도시락': ['#5a3520', '#f4e7cf'], '롯데마이슈퍼': ['#d5202b', '#fff'], '카페베네': ['#3a2418', '#ead9b5'], '스포애니': ['#e65f1c', '#fff'], '투다리': ['#b3261c', '#ffe9b0'] };
const TONE = { pharm: ['#f6f7f3', '#1b7f46'], food: ['#7d2a1f', '#fff1d2'], cafe: ['#2c2724', '#f2e4cb'], hair: ['#f3eeea', '#6b4650'], office: ['#e6e6e2', '#33383c'], lobby: ['#d9d6cd', '#33363a'], parts: ['#214f86', '#fff'], clinic: ['#f3f7f7', '#1d6b87'], cvs: ['#1f8a5c', '#fff'], mart: ['#2f7a3d', '#fff8dc'], toy: ['#e2872b', '#fff'], photo: ['#1e1f22', '#f1f1ee'], estate: ['#f2d443', '#1f2d4d'], bank: ['#1167b1', '#fff'], fast: ['#c9252c', '#fff'], daiso: ['#d8262f', '#fff'], atm: ['#1167b1', '#fff'] };
const UPPER = [['#f4f4f0', '#1d4f86'], ['#1f6f4c', '#fff'], ['#f4f4f0', '#b3261c'], ['#23436b', '#fff'], ['#f0e9d8', '#4a2f1e'], ['#c8452f', '#fff']];

/** 폭과 골목을 지키면서 실제 위치에 가장 가깝게 줄 세우기 */
function place(rows, side) {
  const gaps = ALLEYS[side].map(X), lo = -776, k = .91, L = rows.map(r => ({ r, w: r[2] * k, x: X(at(r[0]) + 6) }));
  const total = L.reduce((s, b) => s + b.w + .5, 0) + gaps.length * 3.4, fit = Math.min(1, (X(436) - lo) / total);
  let edge = X(436); for (const b of L) { b.w *= fit; b.r0 = Math.min(edge, b.x + b.w / 2);
    for (const g of gaps) if (g < edge + 1 && !b.gap && g > b.r0 - b.w / 2 && g < edge + 4) { b.gap = 1; b.r0 = Math.min(b.r0, edge - 3.4); }
    edge = b.r0 - b.w - .5; }
  for (let i = L.length - 1, e = lo; i >= 0; i--) { const b = L[i]; if (b.r0 - b.w < e) b.r0 = e + b.w; e = b.r0 + (b.gap ? 3.4 : .5); }
  return L.map(b => ({ r: b.r, w: b.w, x: b.r0 - b.w / 2 }));
}

export function buildSadang435(g, D) {
  const { canvasTex, nightGlow, inst, floor, edge402, beltY, fade, lite } = D, B = new Batch(), SG = new Signs(), R = rand(435), white = C(0xffffff);
  const wall = wallTextures(canvasTex), [winD, winN] = windowTextures(canvasTex), [shopD, shopN] = shopTextures(canvasTex);
  const std = o => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); return m; };
  const mats = { solid: std({ roughness: .72 }), steel: std({ roughness: .36, metalness: .65 }) };
  for (const k in wall) mats[k] = std({ map: wall[k], bumpMap: wall[k], bumpScale: k === 'brick' ? .6 : .25, roughness: k === 'metal' ? .42 : k === 'tile' ? .5 : .84, metalness: k === 'metal' ? .3 : 0 });
  mats.glass = nightGlow(std({ map: winD, emissiveMap: winN, emissive: 0xffffff, roughness: .13, metalness: .35 }), 0, .95);
  mats.shop = nightGlow(std({ map: shopD, emissiveMap: shopN, emissive: 0xffffff, roughness: .24, metalness: .08 }), .12, 1.05);
  for (const k of ['solid', ...Object.keys(wall)]) mats[k].userData.shadow = true;
  const ground = (x, z) => edge402(x) + lift(x, z);

  /* ── 건물 ── */
  const tint = () => C([0xffffff, 0xe9eef0, 0xf6f1e8, 0xd9e2e6][R() * 4 | 0]);
  const pane = (F, u0, u1, y0, y1, v) => F.face('glass', u0, u1, y0, y1, v, windowUV(R() * 16 | 0), tint());
  function roof(F, w, d, H, col, m, big) {
    const h = .95, dk = shade(col, .88);
    F.box('solid', -w / 2 + .2, w / 2 - .2, H - .1, H + .04, -d + .2, -.2, [0x5f8a6b, 0x6b9478, 0x8d9290, 0x77807c][R() * 4 | 0], 't');
    F.box(m, -w / 2, w / 2, H, H + h, -.22, .04, dk); F.box(m, -w / 2, w / 2, H, H + h, -d, -d + .22, dk); F.box(m, -w / 2, -w / 2 + .22, H, H + h, -d, 0, dk); F.box(m, w / 2 - .22, w / 2, H, H + h, -d, 0, dk);
    F.box('stone', -w / 2 - .06, w / 2 + .06, H + h, H + h + .09, -.3, .1, 0xd6d4cc);
    const pu = -w / 2 + 2 + R() * 2, pw = 3.4 + R() * 1.6; F.box(m, pu, pu + pw, H, H + 2.9, -d + 1.2, -d + 5.4, dk); F.box('solid', pu - .15, pu + pw + .15, H + 2.9, H + 3.08, -d + 1.05, -d + 5.55, 0xc9c8c2); F.box('steel', pu + .6, pu + 1.5, H, H + 2.05, -d + 5.38, -d + 5.44, 0x5e676c);
    if (R() < .7) F.drum('solid', pu + pw + 1.8, -d + 3, 1.05, H + .5, H + 2.4, R() < .6 ? 0xe4b43c : 0x3f79ad);
    for (let i = 0, n = big ? 7 : 3 + (R() * 3 | 0); i < n; i++) { const u = lerp(-w / 2 + 1.6, w / 2 - 1.6, (i + .5) / n), v = -3 - R() * (d - 10); F.box('solid', u - .45, u + .45, H + .18, H + 1.3, v - .22, v + .22, 0xdfe0dc); F.box('solid', u - .34, u + .34, H + .36, H + 1.1, v + .22, v + .235, 0x5a6266, 'f'); }
    if (R() < .5) { const u = w / 2 - 1.4; F.box('steel', u, u + .06, H, H + 5, -d + 2, -d + 2.06, 0x9aa0a2); for (let i = 0; i < 4; i++) F.box('steel', u - .5, u + .56, H + 3 + i * .5, H + 3.03 + i * .5, -d + 2, -d + 2.03, 0x9aa0a2); }
  }
  function sideWalls(F, w, d, y0, H, m, col, n, fh, gh) {
    for (const s of [-1, 1]) { F.side(m, s, s * w / 2, -d, 0, y0, H, [0, y0 / 4, d / 4, H / 4], shade(col, .94));
      for (let j = 0; j < n - 1; j++) for (let k = 0; k < 3; k++) if (R() < .8) { const v = -d + 2.2 + k * (d - 4) / 3, y = gh + j * fh + 1; F.side('glass', s, s * (w / 2 + .03), v, v + 1.7, y, y + 1.5, windowUV(R() * 16 | 0), tint()); F.box('stone', s > 0 ? w / 2 : -w / 2 - .09, s > 0 ? w / 2 + .09 : -w / 2, y - .1, y, v - .08, v + 1.78, 0xc6c3bb);
        if (R() < .34) { const a = s > 0 ? w / 2 + .05 : -w / 2 - .43; F.box('solid', a, a + .38, y - .85, y - .2, v + .3, v + 1.15, 0xe2e2dd); } }
      F.box('steel', s > 0 ? w / 2 : -w / 2 - .1, s > 0 ? w / 2 + .1 : -w / 2, y0, H, -1.1, -1, 0xb9b6ad); F.box('steel', s > 0 ? w / 2 : -w / 2 - .07, s > 0 ? w / 2 + .07 : -w / 2, y0 + 1, H - 1, -d + 1.4, -d + 1.47, 0xd9c04b); }
    F.back(m, -w / 2, w / 2, y0, H, -d, [0, y0 / 4, w / 4, H / 4], shade(col, .86));
    for (let j = 0; j < n - 1; j++) for (let k = 0; k < w / 4 - 1; k++) { const u = -w / 2 + 1.4 + k * 4; F.back('glass', u, u + 1.8, gh + j * fh + 1, gh + j * fh + 2.5, -d - .03, windowUV(R() * 16 | 0), tint()); }
  }
  function front(F, w, n, m, col, style, gh, fh) {
    const H = gh + (n - 1) * fh, dk = shade(col, .82), lt = shade(col, 1.06), bays = Math.max(3, Math.round(w / (style === 'curtain' ? 1.5 : style === 'pier' ? 2.1 : 2.7))), bw = (w - .8) / bays, u0 = -w / 2 + .4;
    F.box(m, -w / 2, -w / 2 + .4, gh, H, -.4, .06, lt, 'flr'); F.box(m, w / 2 - .4, w / 2, gh, H, -.4, .06, lt, 'flr');
    for (let j = 0; j < n - 1; j++) { const y = gh + j * fh, top = y + fh, sill = style === 'curtain' ? .55 : style === 'cube' ? 1.1 : .95, head = style === 'curtain' ? .12 : .5;
      F.box(m, u0, w / 2 - .4, y, y + sill, -.4, 0, style === 'pier' ? dk : col, 'ft'); F.box(m, u0, w / 2 - .4, top - head, top, -.4, 0, style === 'pier' ? dk : col, 'fu');
      for (let k = 0; k < bays; k++) { const a = u0 + k * bw, b = a + bw; if (style === 'cube' && (k + j) % 3 === 0) { F.box(m, a, b, y + sill, top - head, -.4, 0, col, 'f'); continue; }
        const p = style === 'punch' || style === 'cube' ? .42 : style === 'band' ? .05 : .03; pane(F, a + p, b - p, y + sill, top - head, style === 'curtain' ? -.1 : -.26);
        if (style === 'punch' || style === 'cube') { F.box(m, a, a + p, y + sill, top - head, -.4, 0, col, 'fr'); F.box(m, b - p, b, y + sill, top - head, -.4, 0, col, 'fl'); F.box('stone', a + p - .1, b - p + .1, y + sill - .1, y + sill, -.2, .12, 0xd8d5cd); }
        if (style === 'tower' && k % 2 === 0) { F.box('steel', a + .1, b - .1, y + sill - .1, y + sill, -.1, .62, 0x9aa0a2); for (const q of [a + .1, b - .15]) F.box('steel', q, q + .05, y + sill, y + sill + .5, .56, .62, 0x7f8689); F.box('steel', a + .1, b - .1, y + sill + .46, y + sill + .5, .57, .62, 0x7f8689); if (R() < .6) F.box('solid', a + .5, a + 1.3, y + sill, y + sill + .6, .1, .45, 0xe2e2dd); } }
      if (style === 'band') F.box('steel', u0, w / 2 - .4, y + sill - .04, y + sill + .03, -.02, .06, 0xbfc3c3); }
    if (style === 'curtain' || style === 'pier' || style === 'tower') for (let k = 0; k <= bays; k++) { const u = u0 + k * bw, s = style === 'curtain' ? .035 : style === 'tower' ? .12 : .16; F.box(style === 'curtain' ? 'steel' : m, u - s, u + s, gh, H, -.2, style === 'curtain' ? .05 : .2, style === 'curtain' ? C(0xa9b0b4) : lt, 'flr'); }
    F.box('stone', -w / 2 - .05, w / 2 + .05, H - .16, H + .02, -.3, .14, 0xd2cfc7);
    return H;
  }
  function sign(F, text, u0, u1, y0, y1, v, [bg, fg], glowBox = true) { const w = u1 - u0, h = y1 - y0, px = clamp(Math.round(w / h * 52), 80, 400), uv = SG.want(text, px, 52, bg, fg); if (glowBox) F.box('solid', u0, u1, y0, y1, v - .22, v - .01, shade(bg, .75), 'lrtu'); F.face('sign', u0, u1, y0, y1, v, uv); }
  function blade(F, text, u, y0, y1, [bg, fg]) { const uv = SG.want(text, 50, Math.ceil(clamp((y1 - y0) / .85 * 50, 100, 270) / 40) * 40, bg, fg, 'v'); F.box('solid', u - .1, u + .1, y0, y1, .28, 1.13, shade(bg, .7), 'ftu'); F.side('sign', 1, u + .11, .28, 1.13, y0, y1, uv); F.side('sign', -1, u - .11, .28, 1.13, y0, y1, uv); for (const y of [y0 + .3, y1 - .3]) F.box('steel', u - .03, u + .03, y - .03, y + .03, 0, .3, 0x6b7175); }
  function shops(F, w, gh, list, col, drop) {
    const wt = list.map(s => s[0] === 'lobby' ? (s[1] ? 1.1 : .6) : 1), sum = wt.reduce((a, b) => a + b, 0); let u = -w / 2;
    list.forEach(([type, name], i) => { const W = w * wt[i] / sum, a = u, b = u + W; u = b;
      F.box('stone', a, a + .22, -drop, gh, -.6, .1, 0x9d978d, 'flr'); F.box('stone', b - .22, b, -drop, gh, -.6, .1, 0x9d978d, 'flr');
      F.box('stone', a + .22, b - .22, -drop, .02, -.6, .06, 0x8d887f, 'ft'); const n = Math.max(1, Math.round((W - .44) / 6)), q = (W - .44) / n, uv = shopUV(type), cut = Math.min(1, q / 5); for (let k = 0; k < n; k++) F.face('shop', a + .22 + k * q, a + .22 + (k + 1) * q, .02, gh - .95, -.42, cut < .8 ? [uv[0] + (uv[2] - uv[0]) * .24, uv[1], uv[0] + (uv[2] - uv[0]) * .8, uv[3]] : uv);
      F.box('stone', a, b, gh - .95, gh, -.42, .04, shade(col, .9), 'fu');
      if (name) sign(F, name, a + .3, b - .3, gh - .92, gh - .1, .2, BRAND[name] || TONE[type]);
      else if (type === 'lobby') { F.box('steel', a + .1, b - .1, gh - 1.02, gh - .88, 0, 1.15, 0x8b9296); }
      if (['food', 'cafe', 'hair'].includes(type) && R() < .55) { const c0 = [0x8f2f26, 0x2f5a46, 0x33455f, 0xb98235][R() * 4 | 0], y = gh - 1.02; B.quad('solid', [F.pt(a + .3, y - .42, 1.15), F.pt(b - .3, y - .42, 1.15), F.pt(b - .3, y, .1), F.pt(a + .3, y, .1)], F.nr(0, .9, .4), [[0, 0], [1, 0], [1, 1], [0, 1]], C(c0)); F.face('solid', a + .3, b - .3, y - .62, y - .42, 1.15, [0, 0, 1, 1], shade(c0, .8)); }
      if (drop > .25) for (let k = 0; k < Math.ceil(drop / .17); k++) F.box('stone', (a + b) / 2 - 1.1, (a + b) / 2 + 1.1, -drop - .3, -k * .17 - .02, 0, .32 * (k + 1), 0xaaa59b, 'flrt'); });
  }
  const tops = [];
  function building(b, side) {
    const [no, name, , n, m, col, list, upper, style] = b.r, w = b.w, dir = side === 'S' ? 0 : Math.PI, z = FZ[side], ya = edge402(b.x - w / 2) + .03 * w, yb = edge402(b.x + w / 2) - .03 * w;   // 기운 땅에서 높은 쪽 모서리에 1층 바닥을 맞춤
    const y = Math.max(ya, yb) + .2, drop = Math.abs(ya - yb) + .35, F = new Frame(B, b.x, y, z, dir); b.y = y;
    if (style === 'church') return church(F, w, drop, name); if (style === 'museum') return museum(F, w, b);
    const gh = 4.1, fh = style === 'tower' ? 2.9 : 3.35, d = style === 'tower' ? 17 : 13 + R() * 3; const H = front(F, w, n, m, col, style, gh, fh);
    sideWalls(F, w, d, -drop - 1.5, H, m, col, n, fh, gh); shops(F, w, gh, list, col, drop); roof(F, w, d, H, col, m, n > 7);
    upper.forEach((t, i) => { const y0 = gh + i * fh; if (i % 2 === 0 && w > 13) sign(F, t, -w / 2 + .8, -w / 2 + .8 + Math.min(w * .62, 2 + t.length * .72), y0 + .1, y0 + .86, .18, UPPER[(no + i) % 6]); else sign(F, t, w / 2 - .8 - Math.min(w * .62, 2 + t.length * .72), w / 2 - .8, y0 + .1, y0 + .86, .18, UPPER[(no + i) % 6]); });
    const bl = [...upper, ...list.map(q => q[1]).filter(Boolean)].filter(t => t.length < 9 && !/[A-Za-z]/.test(t)).slice(0, 2); bl.forEach((t, i) => blade(F, t, (i ? -1 : 1) * (w / 2 - .5), gh + .3 + (i ? 1.4 : 0), gh + .3 + (i ? 1.4 : 0) + Math.min((n - 1) * fh - 2.2, .9 + t.length * .62), BRAND[t] || UPPER[(no / 1 + i * 2 + 1) % 6]));
    if (name && n > 4) { const W = Math.min(w * .6, name.length * .95 + 1), uv = SG.want(name, clamp(Math.round(W / 1 * 46), 80, 480), 56, '', style === 'pier' && m === 'metal' ? '#f2f2ee' : '#33383d', 'n'); F.face('decal', -W / 2, W / 2, H + .02, H + .92, .06, uv); }
    tops.push([b.x, y + H, name]);
  }
  function church(F, w, drop, name) {   // 우림교회 (남부순환로 2030)
    const col = 0xa35c44, d = 22, h = 9.5, hw = w / 2 - 2.6; F.box('brick', -hw, hw, -drop - 1.5, h, -d, 0, col, 'flrb');
    const ridge = h + 5; for (const s of [-1, 1]) B.quad('solid', s > 0 ? [F.pt(hw + .4, h - .2, .4), F.pt(hw + .4, h - .2, -d - .3), F.pt(0, ridge, -d - .3), F.pt(0, ridge, .4)] : [F.pt(-hw - .4, h - .2, -d - .3), F.pt(-hw - .4, h - .2, .4), F.pt(0, ridge, .4), F.pt(0, ridge, -d - .3)], F.nr(s * .5, .85, 0), [[0, 0], [1, 0], [1, 1], [0, 1]], C(0x4b4f55));
    for (const v of [.01, -d]) B.quad('brick', v > 0 ? [F.pt(-hw, h, v), F.pt(hw, h, v), F.pt(0, ridge - .1, v), F.pt(0, ridge - .1, v)] : [F.pt(hw, h, v), F.pt(-hw, h, v), F.pt(0, ridge - .1, v), F.pt(0, ridge - .1, v)], F.nr(0, 0, v > 0 ? 1 : -1), [[0, 0], [hw / 2, 0], [hw / 4, 1.2], [hw / 4, 1.2]], C(col));
    for (const u of [-hw * .62, 0, hw * .62]) { if (!u) continue; F.box('stone', u - .95, u + .95, 2.1, 7.7, 0, .12, 0xd9d3c6, 'flrtu'); pane(F, u - .75, u + .75, 2.3, 7.5, .14); }
    F.box('stone', -2.1, 2.1, -drop, 3.7, 0, 1.5, 0xd2ccbf); F.face('shop', -1.6, 1.6, .05, 3.1, 1.52, shopUV('lobby')); F.box('stone', -2.4, 2.4, 3.7, 4, 0, 1.9, 0xe2ded3);
    sign(F, name, -2.1, 2.1, 4.3, 5.2, .2, ['#f3efe6', '#4a2a20'], false); for (let k = 0; k < Math.ceil(drop / .17); k++) F.box('stone', -2, 2, -drop - .3, -k * .17, 1.5, 1.5 + .32 * (k + 1), 0xaaa59b, 'flrt');
    const tu = w / 2 - 2.4; F.box('brick', tu - 2.2, tu + 2.2, -drop - 1.5, 15.5, -4.4, .2, shade(col, .95)); for (const y of [4, 8, 12]) { F.box('stone', tu - 2.28, tu + 2.28, y + 1.9, y + 2.1, -4.48, .28, 0xd9d3c6); pane(F, tu - .5, tu + .5, y - .3, y + 1.7, .22); }
    F.box('stone', tu - 2.4, tu + 2.4, 15.5, 15.8, -4.6, .4, 0xd9d3c6); for (const [a, bb, q] of [[-1, 1, 0], [1, 1, 1], [1, -1, 2], [-1, -1, 3]]) { const P = [[-2.2, .2], [2.2, .2], [2.2, -4.4], [-2.2, -4.4]], A = P[q], E = P[(q + 1) % 4]; B.quad('solid', [F.pt(tu + A[0], 15.8, A[1]), F.pt(tu + E[0], 15.8, E[1]), F.pt(tu, 21.5, -2.1), F.pt(tu, 21.5, -2.1)], F.nr([0, 1, 0, -1][q], .4, [1, 0, -1, 0][q]), [[0, 0], [1, 0], [.5, 1], [.5, 1]], C(0x4b4f55)); }
    F.box('glow', tu - .09, tu + .09, 21.3, 24, -2.2, -2.02, 0xff3a30); F.box('glow', tu - .75, tu + .75, 22.9, 23.08, -2.2, -2.02, 0xff3a30);
  }
  function museum(F, w, b) {   // 서울시립 남서울미술관 (옛 벨기에영사관): 붉은 벽돌 2층, 화강석 띠, 1층 도리스 · 2층 이오니아 기둥 발코니
    const G = new Frame(B, b.x, b.y + lift(b.x, -14) + .2, -9, 0), W = Math.min(w - 5, 20), hw = W / 2, col = 0xb35a44, st = 0xe3dccd, d = 13;
    G.box('stone', -hw - .2, hw + .2, -4, .9, -d - .2, .2, 0xc9c1b2); G.box('brick', -hw, hw, .9, 9.6, -d, 0, col, 'flrb');
    for (const y of [2.1, 3.4, 6.6, 7.9]) G.box('stone', -hw - .05, hw + .05, y, y + .2, -d - .05, .06, st); G.box('stone', -hw - .15, hw + .15, 5, 5.4, -d - .15, .16, st); G.box('stone', -hw - .4, hw + .4, 9.5, 10.1, -d - .4, .45, st); G.box('brick', -hw, hw, 10.1, 10.9, -d, 0, col); G.box('stone', -hw - .1, hw + .1, 10.9, 11.05, -d - .1, .1, st);
    for (const s of [-1, 1]) { const c = s * (hw - 2.7); for (const [y0, y1] of [[.9, 5], [5.4, 9.5]]) { G.box('solid', c - 2.2, c + 2.2, y0, y1, -.1, .03, 0x4a3029, 'f'); pane(G, c - .8, c + .8, y0 + .6, y1 - .6, .05); G.box('stone', c - 2.3, c + 2.3, y0, y0 + .16, 0, 1.7, st); for (const u of [-2, -.95, .95, 2]) { G.drum('stone', c + u, 1.35, .2, y0 + .16, y1 - .25, 0xefe9dc); G.box('stone', c + u - .3, c + u + .3, y1 - .3, y1 - .05, 1.05, 1.65, 0xefe9dc); } for (let q = -1.9; q < 2; q += .32) G.box('stone', c + q, c + q + .1, y0 + .16, y0 + .85, 1.5, 1.6, 0xefe9dc); G.box('stone', c - 2.2, c + 2.2, y0 + .85, y0 + .97, 1.45, 1.65, st); } G.box('stone', c - 2.4, c + 2.4, 4.9, 5.4, 0, 1.75, st); G.box('stone', c - 2.4, c + 2.4, 9.4, 10, 0, 1.75, st); }
    for (const u of [-3, 0, 3]) for (const [y, h] of [[1.7, 2.3], [6, 2.9]]) { if (!u && y < 2) continue; G.box('stone', u - .75, u + .75, y - .15, y + h + .25, 0, .1, st, 'flrtu'); pane(G, u - .55, u + .55, y, y + h, .12); }
    G.box('stone', -1.5, 1.5, .4, 4.2, 0, .9, st); G.face('shop', -1.05, 1.05, .9, 3.8, .92, shopUV('lobby')); for (let k = 0; k < 5; k++) G.box('stone', -1.8, 1.8, -1, .9 - k * .19, .9, 1.2 + k * .32, 0xcfc8ba, 'flrt');
    // 마당: 돌길, 잔디, 철 울타리, 문기둥
    const yard = (u0, u1, v0, v1, c, m = 'solid') => { const q = (u, v) => { const p = F.pt(u, 0, v), t = clamp((-v) / 17, 0, 1); p[1] = lerp(edge402(p[0]) + .16, G.y + .06 * (p[0] - b.x) - .02, t); return p; }; B.quad(m, [q(u0, v1), q(u1, v1), q(u1, v0), q(u0, v0)], [0, 1, 0], [[u0 / 4, v1 / 4], [u1 / 4, v1 / 4], [u1 / 4, v0 / 4], [u0 / 4, v0 / 4]], C(c)); };
    yard(-w / 2, -1.6, -19, 0, 0x6d8a4a); yard(1.6, w / 2, -19, 0, 0x6d8a4a); yard(-1.6, 1.6, -19, 0, 0xcac3b4, 'stone');
    for (let u = -w / 2 + .2; u < w / 2; u += .28) if (Math.abs(u) > 2) F.box('steel', u, u + .035, -.3, 1.5, -.02, .015, 0x23282b, 'flr'); for (const s of [-1, 1]) { const a = s > 0 ? 2 : -w / 2; for (const y of [.15, 1.3]) F.box('steel', a, a + w / 2 - 2, y, y + .05, -.03, .03, 0x23282b); F.box('brick', s * 2.05 - .35, s * 2.05 + .35, -.5, 2.2, -.35, .35, col); F.box('stone', s * 2.05 - .45, s * 2.05 + .45, 2.2, 2.4, -.45, .45, st); }
    F.box('stone', 3, 7.4, -.3, 1.25, .3, .55, 0xd9d5cc); F.face('decal', 3.1, 7.3, .35, 1.1, .56, SG.want('서울시립 남서울미술관', 400, 70, '', '#2d3136', 'n'));
    for (const [u, v, s] of [[-w / 2 + 1.8, -6, 1.1], [w / 2 - 1.8, -7, 1.15], [-w / 2 + 1.6, -13, 1], [w / 2 - 1.6, -14, 1.05]]) { const p = F.pt(u, 0, v); trees.push({ x: p[0], y: edge402(p[0]) + .3, z: p[2], s }); }
  }
  const trees = [], forest = [], rowS = place(SOUTH, 'S'), rowN = place(NORTH, 'N');
  for (const b of rowS) building(b, 'S'); for (const b of rowN) building(b, 'N');

  /* ── 뒷골목 주택 · 큰길 뒤 높은 건물 ── */
  function villa(x, z, w, d, a, n) { const F = new Frame(B, x, ground(x, z) + .1, z, a), m = R() < .62 ? 'brick' : R() < .5 ? 'plain' : 'tile', col = { brick: [0xa55f47, 0x8f5140, 0xb87a5c, 0xc0957a][R() * 4 | 0], plain: 0xe6dfd1, tile: 0xd3c9b8 }[m], H = n * 2.9 + .4; F.box(m, -w / 2, w / 2, -3, H, -d / 2, d / 2, col, 'flrb');
    for (let j = 0; j < n; j++) for (let k = 0, q = Math.max(2, Math.round(w / 3.2)); k < q; k++) { const u = -w / 2 + (k + .5) * w / q, y = j * 2.9 + 1.1; F.face('glass', u - .85, u + .85, y, y + 1.4, d / 2 + .03, windowUV(R() * 16 | 0), tint()); F.back('glass', u - .7, u + .7, y, y + 1.2, -d / 2 - .03, windowUV(R() * 16 | 0), tint()); if (!(k % 2) && j) F.box('stone', u - 1.15, u + 1.15, y - .75, y - .05, d / 2, d / 2 + .7, 0xcfcac0); }
    for (const s of [-1, 1]) for (let j = 0; j < n; j++) for (const v of [-d / 4, d / 4]) F.side('glass', s, s * (w / 2 + .03), v - .6, v + .6, j * 2.9 + 1.2, j * 2.9 + 2.4, windowUV(R() * 16 | 0), tint());
    F.box('solid', -w / 2 - .05, w / 2 + .05, H, H + .06, -d / 2 - .05, d / 2 + .05, [0x5d8a69, 0x6b9478, 0x4f7a5f, 0x9a9c98][R() * 4 | 0], 't'); for (const [a1, b1, c1, d1] of [[-w / 2, w / 2, d / 2 - .15, d / 2], [-w / 2, w / 2, -d / 2, -d / 2 + .15], [-w / 2, -w / 2 + .15, -d / 2, d / 2], [w / 2 - .15, w / 2, -d / 2, d / 2]]) F.box(m, a1, b1, H, H + .8, c1, d1, shade(col, .92));
    F.box(m, -w / 2 + .8, -w / 2 + 3.4, H, H + 2.3, -d / 2 + .8, -d / 2 + 3.6, shade(col, .92)); if (R() < .7) F.drum('solid', w / 2 - 1.8, -d / 2 + 1.8, .85, H + .3, H + 1.8, R() < .6 ? 0xe4b43c : 0x3f79ad, 8); }
  const taken = VILLAS.map(v => [v[0], v[1], Math.max(v[2], v[3]) / 2 + 1]); for (const v of VILLAS) villa(...v);
  for (const [s, z, w] of TOWERS) taken.push([X(s), z, w * .8]); for (let x = -372; x > -770; x -= 13.5) for (const z of [-16, -31, -47, -64, 95, 110, 126, 143]) { if (wooded(x, z)) continue; const xx = x + R() * 3 - 1.5, zz = z + R() * 3 - 1.5; if (rowS.some(b => b.r[8] === 'museum' && Math.abs(xx - b.x) < b.w / 2 + 7 && zz > -36 && zz < 10)) continue; if (taken.some(t => Math.hypot(t[0] - xx, t[1] - zz) < t[2] + 6.5)) continue; taken.push([xx, zz, 6]); villa(xx, zz, 9 + R() * 2.5, 9 + R() * 2, z < 44 ? 0 : Math.PI, 3 + (R() * 3 | 0)); }
  for (const [s, z, w, d, n, name] of TOWERS) { const x = X(s), F = new Frame(B, x, ground(x, z), z - d / 2, Math.PI), m = n > 12 ? 'stone' : 'tile', col = n > 12 ? 0xcfc7b9 : 0xd9d2c4, H = front(F, w, n, m, col, n > 12 ? 'tower' : 'band', 4, 3); sideWalls(F, w, d, -2, H, m, col, n, 3, 4); F.box(m, -w / 2, w / 2, -2, 4, -.3, 0, shade(col, .8), 'f'); roof(F, w, d, H, col, m, true); if (name) { const W = name.length * 1.1 + 1.5, uv = SG.want(name, 300, 64, '#f3f3ef', '#29466b'); F.box('solid', -W / 2, W / 2, H + 1, H + 2.6, -.3, 0, 0xd9d9d4); F.face('sign', -W / 2, W / 2, H + 1, H + 2.6, .02, uv); } }
  { // 파스텔시티 (사당역 네거리 북쪽 23층)
    const x = -812, z = 104, F = new Frame(B, x, edge402(x), z, Math.PI), w = 24, d = 44, n = 20, H = front(F, w, n, 'metal', 0xc7d0d6, 'curtain', 5, 3.3); for (const s of [-1, 1]) { F.side('metal', s, s * w / 2, -d, 0, -2, H, [0, 0, d / 4, H / 4], C(0xb9c3ca)); for (let j = 0; j < n - 1; j++) for (let k = 0; k < 9; k++) F.side('glass', s, s * (w / 2 + .05), -d + 1 + k * 4.75, -d + 5.4 + k * 4.75, 5.5 + j * 3.3, 7.9 + j * 3.3, windowUV(R() * 16 | 0), tint()); } F.box('stone', -w / 2, w / 2, -2, 5, -.4, 0, 0xb9b3a8, 'f'); roof(F, w, d, H, 0xc7d0d6, 'metal', true); F.box('solid', -7, 7, H + 1, H + 3.4, -.3, 0, 0x2b3a4a); F.face('sign', -7, 7, H + 1, H + 3.4, .02, SG.want('파스텔시티', 360, 68, '#24405f', '#fff')); F.side('sign', 1, w / 2 + .1, -14, -2, H - 3, H - .6, SG.want('PASTEL CITY', 360, 68, '#24405f', '#fff')); }
  // 네거리 너머 방배동 쪽 거리
  for (const side of ['S', 'N']) for (let i = 0, x = -812; i < 7; i++, x -= 24) { const w = 21, n = 6 + (R() * 7 | 0), z = side === 'S' ? 4 : 74; if (side === 'N' && i === 0) continue; const m = ['stone', 'tile', 'metal', 'brick'][R() * 4 | 0], col = m === 'brick' ? 0xa56a52 : [0xcdc6b9, 0xb9c1c6, 0xd9d3c7][R() * 3 | 0], F = new Frame(B, x - w / 2, edge402(x - w / 2) - .1, z, side === 'S' ? 0 : Math.PI), H = front(F, w, n, m, col, ['band', 'curtain', 'pier'][R() * 3 | 0], 4.1, 3.3); sideWalls(F, w, 16, -2, H, m, col, n, 3.3, 4.1); shops(F, w, 4.1, [['cafe', ''], ['bank', ''], ['cvs', '']], col, .3); roof(F, w, 16, H, col, m, true); }

  /* ── 땅: 실측 고도로 만든 비탈 · 숲 · 골목 바닥 ── */
  const soil = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8d8d2'; c.fillRect(0, 0, w, h); const r = rand(9); for (let i = 0; i < 6000; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(40,40,30,.14)'; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); } }, { repeat: true });
  const landM = new THREE.MeshStandardMaterial({ map: soil, vertexColors: true, roughness: 1 });
  for (const [z0, z1] of [[9.9, -150], [68.1, 236]]) { const nx = 90, nz = 28, p = [], u = [], c = [], ix = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = -256 - i / nx * 594, z = lerp(z0, z1, Math.pow(j / nz, 1.35)), wd = wooded(x, z), up = wd ? 1.6 * clamp(Math.abs(z - z0) / 12, 0, 1) + Math.sin(x * .13 + z * .09) * .5 * clamp(Math.abs(z - z0) / 8, 0, 1) : 0, q = wd ? shade([0x5c6b3d, 0x6b7044, 0x4f6137][R() * 3 | 0], .9 + R() * .2) : shade(0x8f8d86, .92 + R() * .14); p.push(x, ground(x, z) + up + .03, z); u.push(x / 5, z / 5); c.push(q.r, q.g, q.b); if (i < nx && j < nz) { const a = i * (nz + 1) + j, b = a + nz + 1; z1 < z0 ? ix.push(a, a + 1, b, b, a + 1, b + 1) : ix.push(a, b, a + 1, b, b + 1, a + 1); } }
    // 앞면이 위를 보게 맞춤
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setIndex(ix); geo.computeVertexNormals(); if (geo.attributes.normal.getY(40) < 0) { for (let k = 0; k < ix.length; k += 3) [ix[k], ix[k + 1]] = [ix[k + 1], ix[k]]; geo.setIndex(ix); geo.computeVertexNormals(); }
    const m = new THREE.Mesh(geo, landM); m.receiveShadow = true; m.name = 'sadang435-land'; g.add(m); }
  // 건물 앞 화강석 바닥 (보도와 건물 사이)
  const yardM = new THREE.MeshStandardMaterial({ map: wall.stone, color: 0xb9b4aa, roughness: .9 }); floor(-776, X(440), 9.8, 13.6, x => edge402(x) + .16, yardM); floor(-776, X(440), 63.9, 68.2, x => edge402(x) + .16, yardM);

  /* ── 나무 ── */
  for (let x = -275; x > -770; x -= 8.4 + R() * 1.8) { if (Math.abs(x + 755) > 9 && Math.abs(x + 712) > 9 && Math.abs(x + 577) > 5 && Math.abs(x + 695) > 5) trees.push({ x, y: edge402(x) + .1, z: 14.3, s: .92 + R() * .25 }); if (Math.abs(x + 577) > 5 && Math.abs(x + 695) > 5) trees.push({ x: x - 3, y: beltY(x - 3) + .1, z: 62.6, s: .95 + R() * .25 }); }
  const free = (x, z) => !taken.some(t => Math.abs(t[0] - x) < t[2] + 2 && Math.abs(t[1] - z) < t[2] + 2);
  for (let i = 0, n = lite ? 420 : 900; i < n; i++) { const s = R() < .5, x = -262 - R() * 330, z = s ? 6 - Math.pow(R(), 1.4) * 120 : 71 + Math.pow(R(), 1.4) * 130; if (wooded(x, z) && free(x, z) && !(x < X(440) && (s ? z > -8 : z < 86))) forest.push({ x, y: ground(x, z) + .8, z, s: .85 + R() * .8 }); }
  for (const t of taken) if (R() < .4) forest.push({ x: t[0] + t[2] + 1, y: ground(t[0] + t[2], t[1]), z: t[1] + 2, s: .6 + R() * .3 });
  const leaf = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const r = rand(12); for (let i = 0; i < 150; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 104, l = 9 + r() * 12; c.save(); c.translate(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); c.rotate(r() * 6.283); c.fillStyle = `hsl(${78 + r() * 18},${24 + r() * 16}%,${54 + r() * 34}%)`; c.beginPath(); for (const [u, v] of [[-1, 0], [-.3, .5], [.35, .42], [1, 0], [.35, -.42], [-.3, -.5]]) c.lineTo(u * l, v * l); c.fill(); c.restore(); } });
  const crown = (cards, seed, tall) => { const r = rand(seed), p = [], n = [], u = [], c = [], ix = [], e = new THREE.Euler(), v = new THREE.Vector3(), col = new THREE.Color(); for (let i = 0; i < cards; i++) { const y = 1 - 2 * (i + .5) / cards, a = i * 2.39996, q = Math.sqrt(1 - y * y), rad = .62 + r() * .42, cx = Math.cos(a) * q * 1.75 * rad, cy = 4.7 + y * tall * rad, cz = Math.sin(a) * q * 1.75 * rad, s = (cards > 60 ? .82 : 1.15) * (.8 + r() * .5); e.set(r() * 3.1, r() * 6.2, r() * 3.1); const N = new THREE.Vector3(cx, (cy - 4.2) * .9, cz).normalize(), b = p.length / 3, k = .52 + .33 * (y * .5 + .5) + r() * .16; col.setHSL(.235 + r() * .05, .34, k * .4); for (const [px, py] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(px * s, py * s, 0).applyEuler(e); p.push(cx + v.x, cy + v.y, cz + v.z); n.push(N.x, N.y, N.z); u.push((px + 1) / 2, (py + 1) / 2); c.push(col.r, col.g, col.b); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setIndex(ix); return G; };
  const leafM = fade(new THREE.MeshStandardMaterial({ map: leaf, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide, roughness: .95 })), bark = fade(new THREE.MeshStandardMaterial({ color: 0x8a8171, roughness: .95 })), trunk = new THREE.CylinderGeometry(.09, .17, 4.4, 7).translate(0, 2.2, 0);
  const cells = L => { const m = new Map(); for (const t of L) { const k = Math.floor(t.x / 72) + (t.z < 44 ? 's' : 'n'); if (!m.has(k)) m.set(k, []); m.get(k).push(t); } return m.values(); }, tc = [0xffffff, 0xe6efd4, 0xf4ecc6, 0xd7e6cc];
  const grow = (L, geo, cast) => { for (const part of cells(L)) { const items = part.map(t => ({ ...t, ry: R() * 6.28, color: tc[R() * 4 | 0] })), m = inst(g, geo, leafM, items, { cast }); m.userData.noAO = true; inst(g, trunk, bark, items.map(({ color, ...t }) => t), { cast }); } };
  grow(trees, crown(lite ? 60 : 110, 5, 2.1), true); grow(forest, crown(lite ? 26 : 40, 6, 2.5), false);

  /* ── 거리 소품: 옹벽 덩굴, 지상 변압기, 볼라드, 입간판, 표지판, 전봇대와 전선 ── */
  const ivy = [], wallTop = [[64, 1, x => edge402(x) + .3, x => beltY(x)], [25.87, 1, x => edge402(x) + .1, x => beltY(x)]];
  for (const [z, , top, bot] of wallTop) for (let x = -262; x > -520; x -= .75) { const hh = top(x) - bot(x); if (hh < .8 || Math.sin(x * .07 + z) + R() * .9 < .25) continue; const len = hh * (.25 + R() * .55); for (let q = 0; q < len; q += .3) ivy.push({ x: x + (R() - .5) * 1.3, y: top(x) + .1 - q * (.75 + R() * .4), z: z + (z > 44 ? -1 : 1) * (.06 + R() * .16), rx: (R() - .5) * 1.1, ry: (R() - .5) * 1.1, rz: R() * 6, s: (.72 + R() * .4) * (1 - .5 * q / len), color: [0x5c7440, 0x4c6636, 0x7a7f48][R() * 3 | 0] }); }
  for (const part of cells(ivy)) inst(g, new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: leaf, alphaTest: .4, side: THREE.DoubleSide, roughness: .95 }), part, { cast: false }).userData.noAO = true;
  const P = (x, z, y, a = 0) => new Frame(B, x, y, z, a);
  const mesh = (za, x0, x1) => { for (let x = x0; x > x1; x -= 2.4) { const F = P(x, za, edge402(x) + .25), s = (edge402(x - 2.4) - edge402(x)); F.box('steel', -.04, .04, 0, 1.7, -.04, .04, 0x4d7a5c); for (const y of [.15, .55, .95, 1.35, 1.65]) B.quad('steel', [[x - 2.4, F.y + s + y, za], [x, F.y + y, za], [x, F.y + y + .045, za], [x - 2.4, F.y + s + y + .045, za]], [0, 0, za > 44 ? -1 : 1], [[0, 0], [1, 0], [1, .1], [0, .1]], C(0x5b8a69)); } };
  mesh(64.35, -262, X(440));
  for (const [side, z, gy] of [['S', 15.9, edge402], ['N', 59.1, beltY]]) for (let x = -300, i = 0; x > -770; x -= 21, i++) { const a = side === 'S' ? 0 : Math.PI; if ([577, 695, 755, 535, 739].some(q => Math.abs(q + x) < 8)) continue; const F = P(x, z, gy(x) + .16, a);
    if (i % 3 === 0) { F.box('steel', -.75, .75, 0, 1.25, -.4, .3, 0x6f8478); F.box('steel', -.7, -.02, .15, 1.15, .3, .32, 0x7d9385); F.box('steel', .02, .7, .15, 1.15, .3, .32, 0x7d9385); F.face('decal', -.3, .3, .7, .95, .33, SG.want('위험 고압', 130, 50, '#f2cc2f', '#1d1d1d', 'n')); }
    else if (i % 3 === 1) { F.box('solid', -.32, .32, .05, 1, -.02, .06, 0x2f2a26); F.face('sign', -.28, .28, .12, .95, .07, SG.want(['오늘의메뉴', '커피할인', '점심특선', '신규회원모집'][i % 4], 62, 150, ['#f7f2e4', '#2c3b33', '#a3312a', '#1d4f86'][i % 4], ['#5b2f20', '#f3e7c4', '#fff', '#fff'][i % 4], 'v')); }
    else { F.drum('steel', 0, 0, .28, 0, .85, 0x51585c, 9); F.box('steel', .7, 1.9, .38, .46, -.2, .25, 0x9c6b42); F.box('steel', .8, .9, 0, .4, -.15, .2, 0x50575b); F.box('steel', 1.7, 1.8, 0, .4, -.15, .2, 0x50575b); } }
  const wire = [], pole = (x, z, gy, dir) => { const y = gy(x) + .1, F = P(x, z, y); F.drum('stone', 0, 0, .17, 0, 9.6, 0xb7b2a8, 8); for (const h of [8.6, 9.2]) F.box('steel', -.07, .07, h, h + .1, -.9, .9, 0x7b8083); F.drum('steel', .42, 0, .3, 6.9, 7.9, 0x8f9698, 8); F.box('steel', -.25, .25, 1.3, 2.1, .18, .3, 0xd9d9d2); return [x, y, z]; };
  for (const [z, gy, list] of [[12.9, edge402, ALLEYS.S], [65.2, edge402, ALLEYS.N]]) { let last = null; for (let x = -300; x > -770; x -= 32) { const p = pole(x, z, gy); if (last) for (const [h, dz] of [[8.75, -.8], [8.75, .8], [9.35, -.8], [9.35, .8], [7.3, .2], [7, .2]]) for (let k = 0; k < 8; k++) { const f = t => [lerp(last[0], x, t), lerp(last[1], p[1], t) + h - Math.sin(t * Math.PI) * .7, z + dz]; wire.push(...f(k / 8), ...f((k + 1) / 8)); } last = p; } }
  { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3)); g.add(new THREE.LineSegments(G, new THREE.LineBasicMaterial({ color: 0x23272a }))); }
  // 골목 입구: 도로명판과 볼라드
  const SN = ['남부순환로 256길', '남부순환로 260길', '남부순환로 262길', '남부순환로 266길', '남현길', '남부순환로 272길'], NN = ['남부순환로 255길', '남부순환로 257길', '남부순환로 259길', '남부순환로 261길', '남부순환로 263길', '남부순환로 265길', '남부순환로 267길', '동작대로 7길', '남부순환로 269길', '남부순환로 271길'];
  const gapNear = (row, x) => { let best = null; for (let i = 1; i < row.length; i++) { const a = row[i - 1].x - row[i - 1].w / 2, b = row[i].x + row[i].w / 2; if (a - b > 2.4 && (!best || Math.abs((a + b) / 2 - x) < Math.abs(best - x))) best = (a + b) / 2; } return best; };
  for (const [side, row, names] of [['S', rowS, SN], ['N', rowN, NN]]) names.forEach((t, i) => { const x = gapNear(row, X(ALLEYS[side][i])); if (x === null || Math.abs(x - X(ALLEYS[side][i])) > 24) return; const z = side === 'S' ? 11.6 : 66.4, F = P(x + 1.4, z, edge402(x) + .15, side === 'S' ? 0 : Math.PI); F.box('steel', -.04, .04, 0, 3.1, -.04, .04, 0x9aa0a4); F.box('solid', -.1, 1.9, 2.55, 3.02, -.02, .02, 0x1f58a8); F.face('sign', -.1, 1.9, 2.55, 3.02, .03, SG.want(t, 300, 66, '#1f58a8', '#fff', 'n')); for (const u of [-1.2, 0, 1.2]) { const Q = P(x + u, side === 'S' ? 13.2 : 64.6, edge402(x) + .15); Q.drum('steel', 0, 0, .08, 0, .8, 0x596064, 8); Q.drum('solid', 0, 0, .085, .55, .68, 0xf0c232, 8); } });
  // 사당역 6번 출구 표지 · 과속 단속 · 내리막 경고
  for (const [x, t, bg, fg] of [[-292, '급경사 주의', '#f2c22c', '#1b1b1b'], [-345, '과속 단속중', '#f2c22c', '#1b1b1b'], [-748, '사당역 6번 출구', '#0f8a4a', '#fff']]) for (const s of [1, -1]) { const F = P(x, 27.2, beltY(x), s * Math.PI / 2); if (s > 0) F.box('steel', -.06, .06, 0, 5, -.06, .06, 0xb9bec1); F.box('solid', -1.3, 1.3, 4.1, 4.85, -.03, .02, bg, 'lrtu'); F.face('sign', -1.3, 1.3, 4.1, 4.85, .05, SG.want(t, 260, 76, bg, fg, 'n')); }

  /* ── 도로 표시 (바닥 글씨 · 화살표 · 맨홀 · 땜질 자국) ── */
  const road = canvasTex(1024, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const f = '"Noto Sans KR","NanumGothic","Malgun Gothic",sans-serif'; c.fillStyle = '#ecebe2'; ['사당역', '방배', '천천히', '낙성대'].forEach((t, i) => { const n = t.length; [...t].forEach((q, k) => { c.save(); c.translate(64 + i * 128, 256 * (k + .5) / n); c.scale(1, 256 / n / 118); c.font = `900 104px ${f}`; c.fillText(q, 0, 4); c.restore(); }); });
    c.strokeStyle = '#ecebe2'; c.lineWidth = 9; c.beginPath(); c.ellipse(576, 128, 54, 118, 0, 0, 7); c.stroke(); c.save(); c.translate(576, 132); c.scale(1, 2); c.font = `900 66px ${f}`; c.fillText('50', 0, 0); c.restore();
    const arrow = (x, bend) => { c.beginPath(); c.moveTo(x + 57, 250); c.lineTo(x + 57, 90); c.lineTo(x + 34, 90); c.lineTo(x + 64, 8); c.lineTo(x + 94, 90); c.lineTo(x + 71, 90); c.lineTo(x + 71, 250); c.fill(); if (bend) { c.beginPath(); c.moveTo(x + 64 , 170); c.lineTo(x + 64 + bend * 34, 140); c.lineTo(x + 64 + bend * 34, 112); c.lineTo(x + 64 + bend * 62, 158); c.lineTo(x + 64 + bend * 34, 204); c.lineTo(x + 64 + bend * 34, 176); c.lineTo(x + 64, 206); c.fill(); } }; arrow(640, 0); arrow(768, 1); arrow(896, -1);
    const r = rand(3); c.fillStyle = '#3b3b3c'; c.beginPath(); c.arc(64, 384, 58, 0, 7); c.fill(); c.strokeStyle = '#77756f'; c.lineWidth = 5; for (const q of [54, 40, 26, 12]) { c.beginPath(); c.arc(64, 384, q, 0, 7); c.stroke(); } c.fillStyle = 'rgba(24,24,26,.34)'; c.fillRect(134, 300, 240, 170); c.strokeStyle = 'rgba(12,12,14,.5)'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); let x = 400 + i * 24, y = 262; c.moveTo(x, y); while (y < 508) { x += (r() - .5) * 26; y += 14 + r() * 16; c.lineTo(x, y); } c.lineWidth = 2 + r() * 4; c.stroke(); } });
  const cellUV = k => [k / 8 + .002, .502, (k + 1) / 8 - .002, .998], paint = (uv, x, z, len, wid, west) => { const s = west ? 1 : -1, y = q => beltY(q) + .03, a = x + s * len / 2, b = x - s * len / 2; B.quad('road', [[a, y(a), z + s * wid / 2], [a, y(a), z - s * wid / 2], [b, y(b), z - s * wid / 2], [b, y(b), z + s * wid / 2]], [0, 1, 0], [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], white); };
  // z 44 기준 남쪽 네 차로 = 사당 방향(-x), 북쪽 = 낙성대 방향(+x)
  const lanes = [32.3, 35.8, 39.1, 42.4], back = [45.7, 49, 52.3, 55.8];
  for (const x of [-300, -420, -520, -640]) { lanes.forEach((z, i) => paint(cellUV(x === -300 ? 2 : i < 2 ? 0 : 1), x, z, 6.5, 2.1, true)); back.forEach(z => paint(cellUV(x === -300 ? 4 : 3), x - 30, z, 6.5, 2.1, false)); }
  for (const x of [-352, -480, -610]) { for (const z of lanes) paint(cellUV(4), x, z, 5, 1.9, true); for (const z of back) paint(cellUV(4), x - 12, z, 5, 1.9, false); }
  for (const x of [-560, -676, -752]) lanes.forEach((z, i) => paint(cellUV(i === 0 ? 7 : i === 3 ? 6 : 5), x, z, 5, 1.6, true)); for (const x of [-594, -712]) back.forEach((z, i) => paint(cellUV(i === 3 ? 7 : i === 0 ? 6 : 5), x, z, 5, 1.6, false));
  for (let x = -270; x > -775; x -= 9 + R() * 14) { const z = [...lanes, ...back][R() * 8 | 0], t = R(); if ([577, 695].some(q => Math.abs(x + q) < 6)) continue; t < .4 ? paint([.004, .04, .12, .46], x, z + .6, .85, .85, true) : t < .7 ? paint([.135, .09, .362, .4], x, z, 2 + R() * 2.5, 1 + R() * .7, true) : paint([.385, .01, .5, .48], x, z, 5, 2.4, true); }
  // 동작대로와 만나는 사당역 네거리
  { const y = q => beltY(q) + .02, tar = new THREE.MeshStandardMaterial({ color: 0x47494d, roughness: .85 }); floor(-806, -778, -120, 30, y, tar); floor(-806, -778, 58, 180, y, tar); floor(-1000, -799, 29.8, 58.2, y, tar); const line = new THREE.MeshStandardMaterial({ color: 0xecebe2, roughness: .8 }), yel = new THREE.MeshStandardMaterial({ color: 0xdcae38, roughness: .8 }); for (let x = -806; x > -990; x -= 9) for (const z of [33.8, 37.4, 40.8, 47.2, 50.6, 54.2]) floor(x - 3.6, x, z, z + .14, q => y(q) + .02, line); floor(-990, -806, 43.8, 44.2, q => y(q) + .02, yel); for (const [a, b] of [[-118, 22], [66, 178]]) floor(-792.2, -791.8, a, b, q => y(q) + .02, yel); for (let i = 0; i < 24; i++) floor(-804.5 + i * 1.1, -804 + i * 1.1, 23.5, 28.5, q => y(q) + .03, line); for (let i = 0; i < 24; i++) floor(-804.5 + i * 1.1, -804 + i * 1.1, 59.5, 64.5, q => y(q) + .03, line); }

  const signTex = SG.texture(canvasTex); mats.sign = nightGlow(std({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, roughness: .5 }), .1, .85); mats.decal = std({ map: signTex, alphaTest: .35, roughness: .6 }); mats.road = std({ map: road, transparent: true, alphaTest: .08, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: .85 }); mats.glow = nightGlow(std({ emissive: 0xff2a20, roughness: .5 }), .25, 2.4);
  B.build(g, mats);
  return { rowS, rowN };
}
