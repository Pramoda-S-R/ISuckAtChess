import { cn } from "@/lib/utils";
import type { Board } from "@/types";
import { ChessPiece } from "./ChessPieces";
import { coordToNotation, getRelativePos } from "./ChessGame";
interface ChessPieceOverlayProps {
  className?: string;
  isBlack?: boolean;
  board: Board;
  addToClickQueue: (coord: string) => void;
}
const ChessPieceOverlay = ({
  className,
  isBlack = false,
  board,
  addToClickQueue,
}: ChessPieceOverlayProps) => {
  // function selectSquare(row: number, col: number) {}
  function printCoord(row: number, col: number) {
    let coord = coordToNotation(row, col);
    if (isBlack) coord = coordToNotation(7 - row, -col + 7);
    addToClickQueue(coord);
  }

  return (
    <div className={cn("flex", className)}>
      <div className="grid grid-cols-8 grid-rows-8 w-[min(90vw,90vh)] h-[min(90vw,90vh)]">
        {Array.from({ length: 64 }, (_, index) => {
          const row = Math.floor(index / 8);
          const col = index % 8;
          const piece = board[getRelativePos(index, isBlack).toString()];
          return piece ? (
            <ChessPiece
              key={index}
              piece={piece}
              onClick={() => printCoord(row, col)}
            />
          ) : (
            <div key={index} onClick={() => printCoord(row, col)} />
          );
        })}
      </div>
    </div>
  );
};
export default ChessPieceOverlay;
