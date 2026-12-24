export const COLORS = ["red","blue","yellow","green"];
export const TURN_ORDER = COLORS;
export const COLOR_NAMES = {red:"Đỏ",blue:"Xanh dương",yellow:"Vàng",green:"Xanh lá"};
export const COLOR_HEX = {red:"#e85a50",blue:"#3979df",yellow:"#e2b52c",green:"#37a66b"};
export const PIECE_NAMES = {king:"Vua",bishop:"Tượng",knight:"Mã",boat:"Thuyền",pawn:"Tốt"};
export const PIECE_VALUES = {pawn:1,knight:3,king:3,bishop:5,boat:5};
export const PIECE_GLYPHS = {king:"♚",bishop:"♝",knight:"♞",boat:"⛵",pawn:"♟"};
export const PAWN_DIRECTIONS = {red:[0,1],blue:[1,0],yellow:[0,-1],green:[-1,0]};
const FILES = "abcdefgh";
const RAYS = {boat:[[1,0],[-1,0],[0,1],[0,-1]],bishop:[[1,1],[1,-1],[-1,1],[-1,-1]]};
const KNIGHT = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
const KING = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const inside = (x,y) => x>=0 && x<8 && y>=0 && y<8;
const clone = value => JSON.parse(JSON.stringify(value));
export function squareToXY(square) {
  if(typeof square!=="string" || !/^[a-h][1-8]$/.test(square)) return null;
  return {x:FILES.indexOf(square[0]),y:Number(square[1])-1};
}
export function xyToSquare(x,y) { return inside(x,y) ? FILES[x]+(y+1) : null; }
const pieceId = (color,type,n) => color+"-"+type+"-"+n;
export function createInitialState() {
  const board={};
  const add=(sq,color,type,n)=>{board[sq]={id:pieceId(color,type,n),color,type};};
  [["a1","boat"],["b1","knight"],["c1","bishop"],["d1","king"]].forEach((v,i)=>add(v[0],"red",v[1],i+1));
  ["a2","b2","c2","d2"].forEach((sq,i)=>add(sq,"red","pawn",i+1));
  [["a8","boat"],["a7","knight"],["a6","bishop"],["a5","king"]].forEach((v,i)=>add(v[0],"blue",v[1],i+1));
  ["b8","b7","b6","b5"].forEach((sq,i)=>add(sq,"blue","pawn",i+1));
  [["h8","boat"],["g8","knight"],["f8","bishop"],["e8","king"]].forEach((v,i)=>add(v[0],"yellow",v[1],i+1));
  ["h7","g7","f7","e7"].forEach((sq,i)=>add(sq,"yellow","pawn",i+1));
  [["h1","boat"],["h2","knight"],["h3","bishop"],["h4","king"]].forEach((v,i)=>add(v[0],"green",v[1],i+1));
  ["g1","g2","g3","g4"].forEach((sq,i)=>add(sq,"green","pawn",i+1));
  return {board,turn:"red",alive:{red:true,blue:true,yellow:true,green:true},scores:{red:0,blue:0,yellow:0,green:0},captures:{red:[],blue:[],yellow:[],green:[]},plies:0,lastMove:null,gameOver:false};
}
export function createRootNode() {
  return {id:"root",parentId:null,move:null,notation:"Vị trí ban đầu",state:createInitialState(),note:"",children:[],preferredChildId:null};
}
function findKing(state,color) {
  for(const [sq,p] of Object.entries(state.board)) if(p.color===color && p.type==="king") return sq;
  return null;
}
function addSteps(state,from,piece,steps,attack,out) {
  const pos=squareToXY(from);
  for(const step of steps) {
    const to=xyToSquare(pos.x+step[0],pos.y+step[1]); if(!to) continue;
    const target=state.board[to];
    if(attack || !target || target.color!==piece.color) out.push(to);
  }
}
function addRays(state,from,piece,directions,attack,out) {
  const pos=squareToXY(from);
  for(const step of directions) {
    let nx=pos.x+step[0],ny=pos.y+step[1];
    while(inside(nx,ny)) {
      const to=xyToSquare(nx,ny),target=state.board[to];
      if(attack || !target || target.color!==piece.color) out.push(to);
      if(target) break;
      nx+=step[0]; ny+=step[1];
    }
  }
}
export function getMovesFrom(state,from,options={}) {
  const attack=Boolean(options.attacks),piece=state.board[from];
  if(!piece || (!attack && (!state.alive[piece.color] || state.gameOver))) return [];
  const out=[];
  if(piece.type==="king") addSteps(state,from,piece,KING,attack,out);
  if(piece.type==="knight") addSteps(state,from,piece,KNIGHT,attack,out);
  if(piece.type==="boat") addRays(state,from,piece,RAYS.boat,attack,out);
  if(piece.type==="bishop") addRays(state,from,piece,RAYS.bishop,attack,out);
  if(piece.type==="pawn") {
    const d=PAWN_DIRECTIONS[piece.color],pos=squareToXY(from);
    if(attack) {
      for(const side of [-1,1]) {
        const to=xyToSquare(pos.x+(d[0]===0?side:d[0]),pos.y+(d[1]===0?side:d[1]));
        if(to) out.push(to);
      }
    } else {
      const forward=xyToSquare(pos.x+d[0],pos.y+d[1]);
      if(forward && !state.board[forward]) out.push(forward);
      for(const side of [-1,1]) {
        const to=xyToSquare(pos.x+(d[0]===0?side:d[0]),pos.y+(d[1]===0?side:d[1]));
        if(to && state.board[to] && state.board[to].color!==piece.color) out.push(to);
      }
    }
  }
  return [...new Set(out)];
}
export function getAllMoves(state,color=state.turn) {
  if(!state.alive[color] || state.gameOver) return [];
  const moves=[];
  for(const [from,p] of Object.entries(state.board)) if(p.color===color) {
    for(const to of getMovesFrom(state,from)) moves.push({from,to});
  }
  return moves;
}
export function isSquareAttackedBy(state,square,byColor) {
  if(!square || !state.alive[byColor]) return false;
  for(const [from,p] of Object.entries(state.board)) if(p.color===byColor && getMovesFrom(state,from,{attacks:true}).includes(square)) return true;
  return false;
}
export function getThreatenedKings(state,byColor) {
  return COLORS.filter(c=>c!==byColor && state.alive[c] && isSquareAttackedBy(state,findKing(state,c),byColor));
}
function nextLivingColor(state,from) {
  const start=TURN_ORDER.indexOf(from);
  for(let offset=1;offset<=4;offset++) {
    const candidate=TURN_ORDER[(start+offset)%4];
    if(state.alive[candidate]) return candidate;
  }
  return from;
}
function promotionRank(color,to) {
  const pos=squareToXY(to);
  if(color==="red") return pos.y===7;
  if(color==="blue") return pos.x===7;
  if(color==="yellow") return pos.y===0;
  return pos.x===0;
}
export function applyMove(state,from,to) {
  if(state.gameOver) throw new Error("Ván đã kết thúc.");
  const piece=state.board[from];
  if(!piece || piece.color!==state.turn || !state.alive[piece.color]) throw new Error("Không phải lượt của quân này.");
  if(!getMovesFrom(state,from).includes(to)) throw new Error("Nước đi không hợp lệ.");
  const next=clone(state),moving=next.board[from],victim=next.board[to]||null;
  let capture=null,capturePoints=0;
  if(victim) {
    const active=next.alive[victim.color];
    capturePoints=active?PIECE_VALUES[victim.type]:0;
    next.scores[moving.color]+=capturePoints;
    capture={color:victim.color,type:victim.type,active,points:capturePoints};
    next.captures[moving.color].push(capture);
    if(victim.type==="king" && active) next.alive[victim.color]=false;
    delete next.board[to];
  }
  delete next.board[from];
  next.board[to]=moving;
  let promoted=false;
  if(moving.type==="pawn" && promotionRank(moving.color,to)) {
    moving.type="boat";
    moving.id=pieceId(moving.color,"boat","promoted-"+(next.plies+1));
    promoted=true;
  }
  const threatenedKings=next.alive[moving.color]?getThreatenedKings(next,moving.color):[];
  const checkBonus=threatenedKings.length>=3?5:(threatenedKings.length===2?1:0);
  next.scores[moving.color]+=checkBonus;
  const previousTurn=state.turn;
  next.plies++;
  next.turn=nextLivingColor(next,moving.color);
  next.gameOver=COLORS.filter(c=>next.alive[c]).length<=1;
  next.lastMove={color:moving.color,from,to,type:moving.type,originalType:promoted?"pawn":moving.type,capture,capturePoints,promoted,checkBonus,threatenedKings,previousTurn,nextTurn:next.turn};
  return next;
}
export function applyPass(state) {
  if(state.gameOver) throw new Error("Ván đã kết thúc.");
  if(getAllMoves(state,state.turn).length) throw new Error("Vẫn còn nước đi hợp lệ, không thể bỏ lượt.");
  const next=clone(state),previousTurn=next.turn;
  next.plies++;
  next.turn=nextLivingColor(next,previousTurn);
  next.gameOver=COLORS.filter(c=>next.alive[c]).length<=1;
  next.lastMove={color:previousTurn,pass:true,previousTurn,nextTurn:next.turn};
  return next;
}
export function createMoveLabel(move,before,after) {
  if(move.pass) return COLOR_NAMES[move.color]+": Bỏ lượt";
  const p=before.board[move.from];
  const capture=move.capture?" × "+COLOR_NAMES[move.capture.color]+" "+PIECE_NAMES[move.capture.type]:"";
  return COLOR_NAMES[p.color]+" "+PIECE_NAMES[p.type]+" "+move.from+"→"+move.to+capture+(move.promoted?" = Thuyền":"")+(move.checkBonus?" +"+move.checkBonus+" điểm chiếu nhiều vua":"");
}
export function formatMoveShort(move,before) {
  if(!move) return "Start";
  if(move.pass) return "↷";
  const p=before.board[move.from],prefix={king:"V",bishop:"T",knight:"M",boat:"Th",pawn:"Tốt"}[p?.type]||"?";
  return prefix+" "+move.from+"-"+move.to+(move.capture?"×":"");
}
export function stateSummary(state) {
  return {turn:state.turn,alive:{...state.alive},scores:{...state.scores},plies:state.plies,gameOver:state.gameOver,pieceCount:Object.keys(state.board).length};
}
