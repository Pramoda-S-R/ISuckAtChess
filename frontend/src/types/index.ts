export type Pieces =
  | "p"
  | "n"
  | "b"
  | "r"
  | "q"
  | "k"
  | "P"
  | "N"
  | "B"
  | "R"
  | "Q"
  | "K";

export type Board = Record<string, Pieces>;

export type LegalMoves = Record<
  string,
  { to: string; promotion: string | null }[]
>;

export type CanBePromotedToPiece =
  | "q"
  | "n"
  | "b"
  | "r"
  | "Q"
  | "N"
  | "B"
  | "R";
