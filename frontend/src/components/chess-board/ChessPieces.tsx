import { chessPieces } from "@/constants";
import type { Pieces } from "@/types";

type ChessPieceProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  piece: Pieces;
};

export function ChessPiece({ piece, ...props }: ChessPieceProps) {
  return <img src={chessPieces[piece]} alt={piece} {...props} />;
}
