import test from "node:test";
import assert from "node:assert/strict";
import {
  COLORS, createInitialState, getMovesFrom, getAllMoves,
  applyMove, applyPass, createRootNode, squareToXY, xyToSquare
} from "../engine.js";

function minimalState(board, turn="red") {
  return {
    board,
    turn,
    alive:{red:true,blue:true,yellow:true,green:true},
    scores:{red:0,blue:0,yellow:0,green:0},
    captures:{red:[],blue:[],yellow:[],green:[]},
    plies:0,lastMove:null,gameOver:false
  };
}

test("initial position contains 32 pieces and eight per colour", () => {
  const state=createInitialState();
  assert.equal(Object.keys(state.board).length,32);
  for(const color of COLORS) {
    assert.equal(Object.values(state.board).filter(p=>p.color===color).length,8);
    assert.equal(state.alive[color],true);
  }
  assert.equal(state.turn,"red");
});

test("coordinate conversion is reversible", () => {
  for(const file of "abcdefgh") for(let rank=1;rank<=8;rank++) {
    const sq=file+rank,xy=squareToXY(sq);
    assert.equal(xyToSquare(xy.x,xy.y),sq);
  }
  assert.equal(squareToXY("z9"),null);
});

test("red pawn advances one square and cannot move two squares", () => {
  const state=createInitialState();
  const moves=getMovesFrom(state,"a2");
  assert.deepEqual(moves,["a3"]);
  assert.equal(moves.includes("a4"),false);
});

test("all four pawn directions point toward the board centre", () => {
  const state=createInitialState();
  assert.ok(getMovesFrom(state,"a2").includes("a3"));
  assert.ok(getMovesFrom(state,"b8").includes("c8"));
  assert.ok(getMovesFrom(state,"h7").includes("h6"));
  assert.ok(getMovesFrom(state,"g1").includes("f1"));
});

test("knight jumps in an L shape", () => {
  const state=createInitialState();
  assert.ok(getMovesFrom(state,"b1").includes("c3"));
  assert.ok(getMovesFrom(state,"b1").includes("d2")===false);
});

test("move advances the turn in red-blue-yellow-green order", () => {
  const state=createInitialState();
  const after=applyMove(state,"a2","a3");
  assert.equal(after.turn,"blue");
  assert.equal(after.plies,1);
  assert.equal(after.board.a3.type,"pawn");
});

test("boat ray movement stops at the first occupied square", () => {
  const state=minimalState({
    a1:{id:"rboat",color:"red",type:"boat"},
    a3:{id:"bpawn",color:"blue",type:"pawn"}
  });
  const moves=getMovesFrom(state,"a1");
  assert.ok(moves.includes("a2"));
  assert.ok(moves.includes("a3"));
  assert.ok(!moves.includes("a4"));
});

test("capturing an active pawn awards one point", () => {
  const state=minimalState({
    a1:{id:"rboat",color:"red",type:"boat"},
    a3:{id:"bpawn",color:"blue",type:"pawn"}
  });
  const after=applyMove(state,"a1","a3");
  assert.equal(after.scores.red,1);
  assert.equal(after.board.a3.color,"red");
  assert.equal(after.captures.red.length,1);
});

test("capturing a king eliminates that army and skips its turn", () => {
  const state=minimalState({
    a1:{id:"rboat",color:"red",type:"boat"},
    a2:{id:"bking",color:"blue",type:"king"}
  });
  const after=applyMove(state,"a1","a2");
  assert.equal(after.alive.blue,false);
  assert.equal(after.turn,"yellow");
});

test("pawn promotes to a boat on its far edge", () => {
  const state=minimalState({a7:{id:"rpawn",color:"red",type:"pawn"}});
  const after=applyMove(state,"a7","a8");
  assert.equal(after.board.a8.type,"boat");
  assert.equal(after.lastMove.promoted,true);
});

test("a player with no pieces can pass; a player with legal moves cannot", () => {
  const state=minimalState({}, "blue");
  assert.equal(getAllMoves(state,"blue").length,0);
  const after=applyPass(state);
  assert.equal(after.turn,"yellow");
  assert.equal(after.lastMove.pass,true);
  assert.throws(()=>applyPass(createInitialState()),/Vẫn còn nước đi hợp lệ/);
});

test("root node starts with an initial Chaturaji state", () => {
  const root=createRootNode();
  assert.equal(root.id,"root");
  assert.equal(root.state.turn,"red");
  assert.equal(Object.keys(root.state.board).length,32);
});
