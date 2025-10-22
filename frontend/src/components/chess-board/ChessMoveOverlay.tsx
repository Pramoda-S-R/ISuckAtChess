import { cn } from "@/lib/utils";
import type { LegalMoves } from "@/types";
import { coordToNotation } from "./ChessGame";

interface ChessMoveOverlayProps {
  className?: string;
  isBlack: boolean;
  legalMoves: LegalMoves;
  selectedPiece?: string;
}

const ChessMoveOverlay = ({
  className,
  isBlack = false,
  legalMoves,
  selectedPiece,
}: ChessMoveOverlayProps) => {
  if (!selectedPiece) return null;
  return (
    <div className={cn("flex", className)}>
      <div className="grid grid-cols-8 grid-rows-8 w-[min(90vw,90vh)] h-[min(90vw,90vh)]">
        {selectedPiece &&
          legalMoves[selectedPiece] &&
          Array.from({ length: 64 }, (_, index) => {
            const row = Math.floor(index / 8);
            const col = index % 8;
            const pos = (
              isBlack
                ? coordToNotation(7 - row, -col + 7)
                : coordToNotation(row, col)
            ).toString();
            return legalMoves[selectedPiece].some((move) => move.to === pos) ? (
              <div
                key={index}
                className="mx-auto self-center w-full h-full bg-green-700/80"
              />
            ) : (
              <div key={index} />
            );
          })}
      </div>
    </div>
  );
};

export default ChessMoveOverlay;
