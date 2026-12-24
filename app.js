import {
  COLORS, COLOR_NAMES, COLOR_HEX, PIECE_NAMES, PIECE_GLYPHS,
  createRootNode, getMovesFrom, getAllMoves, applyMove, applyPass,
  createMoveLabel, formatMoveShort
} from "./engine.js";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "chaturaji-tree-lab-v1";
const FILES = "abcdefgh";
let root = createRootNode();
let currentId = "root";
let selectedSquare = null;
let legalTargets = [];
let flipped = false;
let focusColor = "all";
let scale = 1, panX = 24, panY = 22, drag = null;
let toastTimer;

function walk(node, fn) { fn(node); (node.children || []).forEach(child => walk(child, fn)); }
function findNode(id) { let found = null; walk(root, node => { if (node.id === id) found = node; }); return found; }
function currentNode() { return findNode(currentId) || root; }
function getPath(node) {
  const path = []; let n = node;
  while (n) { path.unshift(n); n = n.parentId ? findNode(n.parentId) : null; }
  return path;
}
function uid() { return globalThis.crypto?.randomUUID?.() || "n-" + Date.now() + "-" + Math.random().toString(36).slice(2); }
function saveTree() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, savedAt: new Date().toISOString(), root }));
    $("saveStatus").textContent = "ĐÃ LƯU";
    $("saveStatus").classList.remove("unsaved");
  } catch (error) {
    $("saveStatus").textContent = "KHÔNG LƯU ĐƯỢC";
    $("saveStatus").classList.add("unsaved");
  }
}
function loadTree() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (data?.schemaVersion === 1 && data.root?.id === "root" && Array.isArray(data.root.children)) {
      root = data.root; return true;
    }
  } catch (error) { console.warn("Saved tree could not be loaded", error); }
  return false;
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function sameMove(a,b) { return a && b && a.from === b.from && a.to === b.to && Boolean(a.pass) === Boolean(b.pass); }

function moveToNode(node) {
  if (!node) return;
  if (node.parentId) {
    const parent = findNode(node.parentId);
    if (parent) parent.preferredChildId = node.id;
  }
  currentId = node.id;
  selectedSquare = null; legalTargets = [];
  saveTree(); render();
}
function addMove(from,to) {
  const parent = currentNode(), before = parent.state;
  let after;
  try { after = applyMove(before,from,to); } catch (error) { toast(error.message); return; }
  const move = after.lastMove;
  const existing = parent.children.find(child => sameMove(child.move,move));
  if (existing) { moveToNode(existing); toast("Đã mở lại nhánh nước đi này."); return; }
  const child = {
    id: uid(), parentId: parent.id, move,
    notation: createMoveLabel(move,before,after),
    state: after, note: "", children: [], preferredChildId: null
  };
  parent.children.push(child);
  parent.preferredChildId = child.id;
  currentId = child.id; selectedSquare = null; legalTargets = [];
  saveTree(); render();
  toast(move.promoted ? "Tốt đã phong cấp thành Thuyền." : (move.capture ? "Đã ghi nhận nước bắt quân." : "Đã thêm nước đi."));
}
function addPass() {
  const parent = currentNode(); let after;
  try { after = applyPass(parent.state); } catch (error) { toast(error.message); return; }
  const move = after.lastMove;
  const existing = parent.children.find(child => sameMove(child.move,move));
  if (existing) { moveToNode(existing); return; }
  const child = {id:uid(),parentId:parent.id,move,notation:createMoveLabel(move,parent.state,after),state:after,note:"",children:[],preferredChildId:null};
  parent.children.push(child); parent.preferredChildId=child.id; currentId=child.id;
  saveTree(); render();
}
function onSquare(square) {
  const state = currentNode().state, piece = state.board[square];
  if (selectedSquare && legalTargets.includes(square)) { addMove(selectedSquare,square); return; }
  if (piece && piece.color === state.turn && state.alive[piece.color] && !state.gameOver) {
    selectedSquare = square; legalTargets = getMovesFrom(state,square);
  } else { selectedSquare = null; legalTargets = []; }
  renderBoard(); renderPieceInfo();
}
function renderBoard() {
  const state = currentNode().state;
  const files = flipped ? FILES.split("").reverse() : FILES.split("");
  const ranks = flipped ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
  $("topFiles").innerHTML = files.map(file => "<span>"+file+"</span>").join("");
  $("bottomFiles").innerHTML = files.map(file => "<span>"+file+"</span>").join("");
  $("leftRanks").innerHTML = ranks.map(rank => "<span>"+rank+"</span>").join("");
  $("rightRanks").innerHTML = ranks.map(rank => "<span>"+rank+"</span>").join("");
  $("turnColor").style.background = COLOR_HEX[state.turn];
  $("turnName").textContent = COLOR_NAMES[state.turn].toLocaleUpperCase("vi-VN");
  $("turnDetail").textContent = state.gameOver ? "Ván đã kết thúc" : ("Đến lượt " + COLOR_NAMES[state.turn]);
  $("plyCount").textContent = String(state.plies).padStart(2,"0");
  const cells = [];
  for (const rank of ranks) for (const file of files) {
    const square = file + rank, p = state.board[square];
    const classes = ["square", ((FILES.indexOf(file) + rank - 1) % 2 === 0) ? "light" : "dark"];
    if (square === selectedSquare) classes.push("selected");
    if (legalTargets.includes(square)) classes.push(p ? "legal-capture" : "legal-empty");
    if (state.lastMove && !state.lastMove.pass && state.lastMove.from === square) classes.push("last-from");
    if (state.lastMove && !state.lastMove.pass && state.lastMove.to === square) classes.push("last-to");
    const token = p ? '<span class="piece-token color-' + p.color + (state.alive[p.color] ? "" : " inactive") + '"><span class="glyph">' + PIECE_GLYPHS[p.type] + '</span><span class="piece-mini">' + PIECE_NAMES[p.type] + '</span></span>' : "";
    cells.push('<button type="button" class="' + classes.join(" ") + '" data-square="' + square + '" role="gridcell" aria-label="' + square + (p ? ", " + COLOR_NAMES[p.color] + " " + PIECE_NAMES[p.type] : "") + '">' + token + '<span class="square-coord">' + square + '</span></button>');
  }
  $("boardGrid").innerHTML = cells.join("");
  $("boardGrid").querySelectorAll("[data-square]").forEach(button => button.addEventListener("click", () => onSquare(button.dataset.square)));
  $("passBtn").disabled = state.gameOver || getAllMoves(state,state.turn).length > 0;
}
function renderPieceInfo() {
  const el = $("pieceInfo"), state = currentNode().state, p = selectedSquare ? state.board[selectedSquare] : null;
  if (!p) {
    el.innerHTML = '<div class="piece-info-icon">◎</div><div><strong>Chọn một quân cờ</strong><p>Chọn quân thuộc màu đang tới lượt để xem các ô có thể di chuyển.</p></div><span class="piece-info-count">— nước</span>';
    return;
  }
  el.innerHTML = '<div class="piece-info-icon color-' + p.color + '">' + PIECE_GLYPHS[p.type] + '</div><div><strong>' + COLOR_NAMES[p.color] + " " + PIECE_NAMES[p.type] + " · " + selectedSquare + '</strong><p>' + legalTargets.length + ' ô có thể đến. Chọn ô sáng trên bàn cờ để đi quân.</p></div><span class="piece-info-count">' + legalTargets.length + ' nước</span>';
}
function renderPlayers() {
  const s = currentNode().state;
  $("playersGrid").innerHTML = COLORS.map(color => {
    const count = s.captures[color].length;
    return '<div class="player-pill ' + color + (s.alive[color] ? "" : " inactive") + '">' +
      '<span class="player-dot"></span><span class="player-name">' + COLOR_NAMES[color] + '</span>' +
      '<strong>' + s.scores[color] + 'đ</strong><small>' + (s.alive[color] ? count + ' quân đã bắt' : 'Đã bị loại') + '</small></div>';
  }).join("");
}
function renderHistory() {
  const path = getPath(currentNode());
  $("lineLength").textContent = Math.max(0,path.length-1) + " PLY";
  $("moveHistory").innerHTML = path.length <= 1 ? '<div class="empty-state">Các nước đi bạn thực hiện sẽ xuất hiện tại đây.</div>' :
    path.slice(1).map((node,i) => '<button class="history-move ' + (node.id===currentId?"active":"") + '" data-node="' + node.id + '">' +
      '<small>' + (i+1) + '</small><span>' + node.notation + '</span></button>').join("");
  $("moveHistory").querySelectorAll("[data-node]").forEach(b => b.addEventListener("click",()=>moveToNode(findNode(b.dataset.node))));
}
function renderNotes() {
  const n=currentNode();
  $("noteContext").textContent=n.notation;
  $("nodeNote").value=n.note || "";
  $("noteCharCount").textContent=(n.note||"").length+" / 500";
}
function allNodes() { const a=[]; walk(root,n=>a.push(n)); return a; }
function renderTree() {
  const nodes=allNodes();
  const levels=new Map(),positions=new Map();
  nodes.forEach(n=>{const d=getPath(n).length-1;if(!levels.has(d))levels.set(d,[]);levels.get(d).push(n);});
  const width=220,height=78,gapY=30,gapX=42;
  for(const [depth,items] of levels.entries()) items.forEach((n,i)=>positions.set(n.id,{x:24+depth*(width+gapX),y:22+i*(height+gapY)}));
  const world=$("treeWorld"),nodeLayer=$("treeNodes"),svg=$("treeLines");
  nodeLayer.innerHTML=nodes.filter(n=>focusColor==="all"||n.move?.color===focusColor||n.id==="root").map(n=>{
    const pos=positions.get(n.id),active=n.id===currentId,color=n.move?.color||"root";
    const label=n.id==="root"?"START":(n.move?.pass?"↷":(n.move?.from+" → "+n.move?.to));
    return '<button type="button" class="tree-node '+color+(active?" selected":"")+'" data-node="'+n.id+'" style="top:'+pos.y+'px;left:'+pos.x+'px" title="'+n.notation.replace(/"/g,"&quot;")+'"><strong>'+label+'</strong><small>'+n.notation+'</small></button>';
  }).join("");
  const visible=new Set([...nodeLayer.querySelectorAll("[data-node]")].map(b=>b.dataset.node));
  const maxX=Math.max(550,...[...positions.values()].map(p=>p.x+width+20));
  const maxY=Math.max(160,...[...positions.values()].map(p=>p.y+height+20));
  world.style.width=maxX+"px"; world.style.height=maxY+"px";
  svg.setAttribute("width",maxX);svg.setAttribute("height",maxY);svg.setAttribute("viewBox","0 0 "+maxX+" "+maxY);
  const lines=[];
  walk(root,parent=>{
    for(const child of parent.children||[]) if(visible.has(parent.id)&&visible.has(child.id)) {
      const a=positions.get(parent.id),b=positions.get(child.id);
      lines.push('<path d="M '+(a.x+width)+' '+(a.y+height/2)+' C '+(a.x+width+24)+' '+(a.y+height/2)+', '+(b.x-24)+' '+(b.y+height/2)+', '+b.x+' '+(b.y+height/2)+'" />');
    }
  });
  svg.innerHTML=lines.join("");
  nodeLayer.querySelectorAll("[data-node]").forEach(button=>{
    button.addEventListener("click",()=>moveToNode(findNode(button.dataset.node)));
    button.addEventListener("contextmenu",event=>{
      event.preventDefault();const target=findNode(button.dataset.node);
      if(!target?.parentId){toast("Không thể xóa vị trí gốc.");return;}
      if(!confirm("Xóa nhánh này và toàn bộ các nước phía sau?"))return;
      const parent=findNode(target.parentId);parent.children=parent.children.filter(c=>c.id!==target.id);
      if(parent.preferredChildId===target.id)parent.preferredChildId=parent.children[0]?.id||null;
      currentId=parent.id;saveTree();render();toast("Đã xóa nhánh.");
    });
  });
  $("treeEmptyHint").style.display=nodes.length>1?"none":"block";
  $("treeNodeCount").textContent=nodes.length+" vị trí · "+(nodes.length-1)+" nước đi";
  world.style.transform="translate("+panX+"px,"+panY+"px) scale("+scale+")";
}
function render() {
  renderBoard();renderPieceInfo();renderPlayers();renderHistory();renderNotes();renderTree();
}
function goParent() { const n=currentNode();if(n.parentId)moveToNode(findNode(n.parentId)); }
function goChild() { const n=currentNode();const c=n.children.find(x=>x.id===n.preferredChildId)||n.children[0];if(c)moveToNode(c); }
function goStart(){moveToNode(root);}
function goEnd(){let n=currentNode();while(n.children.length)n=n.children.find(x=>x.id===n.preferredChildId)||n.children[0];moveToNode(n);}
function fitTree() {
  const world=$("treeWorld"),view=$("treeViewport");
  const w=parseFloat(world.style.width)||500,h=parseFloat(world.style.height)||160;
  scale=Math.max(.32,Math.min(1,(view.clientWidth-40)/w,(view.clientHeight-40)/h));
  panX=20;panY=20;world.style.transform="translate("+panX+"px,"+panY+"px) scale("+scale+")";
}
function exportTree() {
  const payload={schemaVersion:1,application:"Chaturaji Tree Lab",exportedAt:new Date().toISOString(),root};
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="chaturaji-tree-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url);
  toast("Đã xuất cây nước đi thành tệp JSON.");
}
function importTree(file) {
  const reader=new FileReader();
  reader.onload=()=>{
    try {
      const data=JSON.parse(reader.result),candidate=data.root;
      if(data.schemaVersion!==1||candidate?.id!=="root"||!Array.isArray(candidate.children)||!candidate.state?.board)throw new Error("Tệp không đúng định dạng Chaturaji Tree Lab.");
      root=candidate;currentId="root";selectedSquare=null;legalTargets=[];saveTree();render();fitTree();toast("Đã nhập cây nước đi.");
    } catch(error){toast(error.message);}
    $("importFile").value="";
  };
  reader.readAsText(file);
}
async function copyLine() {
  const text=getPath(currentNode()).slice(1).map((n,i)=>(i+1)+". "+n.notation+(n.note?"\n   Ghi chú: "+n.note:"")).join("\n");
  const value=text||"Chaturaji Tree Lab\nVị trí ban đầu";
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
    else throw new Error("Clipboard API unavailable");
    toast("Đã sao chép nhánh hiện tại.");
  } catch {
    const helper=document.createElement("textarea");
    helper.value=value;document.body.appendChild(helper);helper.select();
    const ok=document.execCommand("copy");helper.remove();
    toast(ok?"Đã sao chép nhánh hiện tại.":"Không thể sao chép trong trình duyệt này.");
  }
}

$("newGameBtn").addEventListener("click",()=>{
  if(!confirm("Tạo cây Chaturaji mới? Dữ liệu hiện tại sẽ bị thay thế trong bộ nhớ trình duyệt."))return;
  root=createRootNode();currentId="root";selectedSquare=null;legalTargets=[];saveTree();render();fitTree();toast("Đã tạo cây mới.");
});
$("importBtn").addEventListener("click",()=>$("importFile").click());
$("importFile").addEventListener("change",e=>{if(e.target.files?.[0])importTree(e.target.files[0]);});
$("exportBtn").addEventListener("click",exportTree);
$("flipBoardBtn").addEventListener("click",()=>{flipped=!flipped;renderBoard();});
$("clearSelectionBtn").addEventListener("click",()=>{selectedSquare=null;legalTargets=[];renderBoard();renderPieceInfo();});
$("toStartBtn").addEventListener("click",goStart);
$("prevBtn").addEventListener("click",goParent);
$("nextBtn").addEventListener("click",goChild);
$("toEndBtn").addEventListener("click",goEnd);
$("passBtn").addEventListener("click",addPass);
$("focusColor").addEventListener("change",e=>{focusColor=e.target.value;renderTree();});
$("zoomInBtn").addEventListener("click",()=>{scale=Math.min(2,scale*1.16);renderTree();});
$("zoomOutBtn").addEventListener("click",()=>{scale=Math.max(.25,scale/1.16);renderTree();});
$("fitTreeBtn").addEventListener("click",fitTree);
$("copyLineBtn").addEventListener("click",copyLine);
$("nodeNote").addEventListener("input",e=>{
  currentNode().note=e.target.value.slice(0,500);
  $("noteCharCount").textContent=currentNode().note.length+" / 500";
  $("saveStatus").textContent="ĐANG LƯU…";$("saveStatus").classList.add("unsaved");saveTree();
});
$("treeViewport").addEventListener("pointerdown",e=>{
  if(e.target.closest(".tree-node"))return;
  drag={x:e.clientX,y:e.clientY,panX,panY};
  $("treeViewport").classList.add("dragging");$("treeViewport").setPointerCapture(e.pointerId);
});
$("treeViewport").addEventListener("pointermove",e=>{
  if(!drag)return;panX=drag.panX+e.clientX-drag.x;panY=drag.panY+e.clientY-drag.y;renderTree();
});
function stopDrag() {drag=null;$("treeViewport").classList.remove("dragging");}
$("treeViewport").addEventListener("pointerup",stopDrag);
$("treeViewport").addEventListener("pointercancel",stopDrag);
$("treeViewport").addEventListener("wheel",e=>{
  e.preventDefault();scale=Math.max(.25,Math.min(2,scale*(e.deltaY<0?1.08:.92)));renderTree();
},{passive:false});
document.addEventListener("keydown",e=>{
  if(["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName))return;
  if(e.key==="ArrowLeft")goParent();if(e.key==="ArrowRight")goChild();
  if(e.key==="Escape"){$("clearSelectionBtn").click();}
});
const restored=loadTree();
render();
requestAnimationFrame(fitTree);
if(restored)toast("Đã khôi phục cây nước đi từ trình duyệt.");
