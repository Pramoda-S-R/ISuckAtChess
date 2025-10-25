import React, { useEffect, useState } from "react";
import ChessBoard from "./ChessBoard";
import ChessLabelOverlay from "./ChessLabelOverlay";
import ChessPieceOverlay from "./ChessPieceOverlay";
import ChessMoveOverlay from "./ChessMoveOverlay";
import { defaultBoard, promotableToPieces, wsUri } from "@/constants";
import type { CanBePromotedToPiece, LegalMoves } from "@/types";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { ChessPiece } from "./ChessPieces";
import { Button } from "../ui/button";
import ChessEval from "./ChessEval";

// Functions you want to reuse outside the component
export function coordToNotation(row: number, col: number) {
  return String.fromCharCode(97 + col) + (8 - row);
}

export function getRelativePos(index: number, isBlack: boolean) {
  if (isBlack) return 8 * (Math.floor(index / 8) + 1) - (index % 8) - 1;
  return 64 - (8 * (Math.floor(index / 8) + 1) - (index % 8));
}

// Main component
export const ChessGame: React.FC = () => {
  const [board, setBoard] = useState(defaultBoard);
  const [playingBlack, setPlayingBlack] = useState(false);
  const [legalMoves, setLegalMoves] = useState<LegalMoves>({});
  const [mateIn, setMateIn] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [clickQueue, setClickQueue] = useState<string[]>([]);
  const [promotionAvailable, setPromotionAvailable] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [promotionBuffer, setPromotionBuffer] = useState<string | null>(null);
  const [socket, setSocket] = useState<WebSocket | null>(null);

  const handleClick = (coord: string) => {
    if (clickQueue.length === 0 && coord in legalMoves === false) return;
    if (clickQueue.length === 1 && coord.length === 2) {
      const nextPossibleMoves = legalMoves[clickQueue[0]].filter(
        (m) => m.to === coord
      );
      if (nextPossibleMoves.length === 0) {
        setClickQueue([]);
        return;
      }
      if (nextPossibleMoves.filter((m) => m.promotion).length > 0) {
        setPromotionAvailable(true);
        setPromotionBuffer(coord);
        return;
      }
    }

    setClickQueue((prev) => {
      if (prev.includes(coord)) return prev;
      const newQueue = [...prev, coord]; // add new click
      if (newQueue.length > 2) {
        newQueue.shift(); // remove oldest if length > 2
      }
      return newQueue;
    });
  };

  const resetGame = () => {
    if (!socket) return;
    socket.send(JSON.stringify({ type: "client.reset" }));
    setGameOver(false);
    setClickQueue([]);
    setPromotionAvailable(false);
    setPromotionBuffer(null);
  };

  function parseLegalMoves(legalMoves: string[]) {
    const moves: Record<string, { to: string; promotion: string | null }[]> =
      {};
    legalMoves.forEach((move) => {
      const from = move.slice(0, 2);
      const to = move.slice(2, 4);
      const promotion = move.length === 5 ? move[4] : null;
      if (!moves[from]) moves[from] = [];
      moves[from].push({ to, promotion });
    });
    return moves;
  }

  useEffect(() => {
    if (socket) return;
    const ws = new WebSocket(`${wsUri}/chess/ws`);
    // const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    // const ws = new WebSocket(`${protocol}://${window.location.host}/chess/ws`);

    ws.onopen = () => {
      console.log("✅ Connected to WebSocket");
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "board") {
        setBoard(message.board);
        setLegalMoves(parseLegalMoves(message.legal_moves));
      }

      if (message.type === "eval_bar") {
        setScore(message.score);
        setMateIn(message.mate_in);
        console.log(message.bestmove);
      }

      if (message.type === "move") {
        setBoard(message.board);
        setGameOver(message.game_over);
        setLegalMoves(parseLegalMoves(message.legal_moves));
      }

      if (message.type === "reset") {
        setBoard(message.board);
        setLegalMoves(parseLegalMoves(message.legal_moves));
      }
    };

    ws.onclose = () => {
      console.log("❌ WebSocket Disconnected");
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    if (!socket) return;
    if (clickQueue.length === 2) {
      socket.send(
        JSON.stringify({ type: "client.move", move: clickQueue.join("") })
      );
      setClickQueue([]);
    }
  }, [clickQueue]);

  useEffect(() => {
    if (!socket) return;

    // Set up the interval
    const intervalId = setInterval(() => {
      socket.send(JSON.stringify({ type: "client.evaluate" }));
    }, 2000); // 2000ms = 2 seconds

    // Cleanup on unmount
    return () => clearInterval(intervalId);
  }, [socket]);

  if (!socket || !board) return null;

  return (
    <div className="relative h-full flex">
      <ChessEval score={score} mate_in={mateIn} />
      <div>
        <ChessBoard />
        <ChessLabelOverlay className="absolute top-0" isBlack={playingBlack} />
        <ChessMoveOverlay
          className="absolute top-0"
          isBlack={playingBlack}
          legalMoves={legalMoves}
          selectedPiece={clickQueue[0] ?? undefined}
        />
        <ChessPieceOverlay
          className="absolute top-0"
          isBlack={playingBlack}
          board={board}
          addToClickQueue={handleClick}
        />
        <AlertDialog
          open={promotionAvailable}
          onOpenChange={setPromotionAvailable}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="w-full text-center">
                Promote
              </AlertDialogTitle>
              <AlertDialogDescription></AlertDialogDescription>
            </AlertDialogHeader>
            <div className="h-20 flex w-full items-center justify-center">
              {promotableToPieces.map((piece) => (
                <ChessPiece
                  key={piece}
                  piece={
                    playingBlack
                      ? piece
                      : (piece.toUpperCase() as CanBePromotedToPiece)
                  }
                  className="h-full"
                  onClick={() => {
                    setPromotionAvailable(false);
                    handleClick(promotionBuffer ? promotionBuffer + piece : "");
                    setPromotionBuffer(null);
                  }}
                />
              ))}
            </div>
          </AlertDialogContent>
        </AlertDialog>
        <AlertDialog open={gameOver} onOpenChange={setGameOver}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="w-full text-center">
                Game Over
              </AlertDialogTitle>
              <AlertDialogDescription></AlertDialogDescription>
            </AlertDialogHeader>
            <Button onClick={resetGame}>Reset</Button>
            <Button onClick={() => setGameOver(false)}>Cancel</Button>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};
