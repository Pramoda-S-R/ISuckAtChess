import type { Board, CanBePromotedToPiece } from "@/types";

export const appUrl = import.meta.env.VITE_BACKEND_URL;
export const wsUri = import.meta.env.VITE_WS_URI;

export const chessPieces = {
  P: "/assets/pieces/wP.svg",
  R: "/assets/pieces/wR.svg",
  N: "/assets/pieces/wN.svg",
  B: "/assets/pieces/wB.svg",
  Q: "/assets/pieces/wQ.svg",
  K: "/assets/pieces/wK.svg",
  p: "/assets/pieces/bP.svg",
  r: "/assets/pieces/bR.svg",
  n: "/assets/pieces/bN.svg",
  b: "/assets/pieces/bB.svg",
  q: "/assets/pieces/bQ.svg",
  k: "/assets/pieces/bK.svg",
};

export const defaultBoard: Board = {
  "63": "r",
  "62": "n",
  "61": "b",
  "60": "k",
  "59": "q",
  "58": "b",
  "57": "n",
  "56": "r",
  "55": "p",
  "54": "p",
  "53": "p",
  "52": "p",
  "51": "p",
  "50": "p",
  "49": "p",
  "48": "p",
  "15": "P",
  "14": "P",
  "13": "P",
  "12": "P",
  "11": "P",
  "10": "P",
  "9": "P",
  "8": "P",
  "7": "R",
  "6": "N",
  "5": "B",
  "4": "K",
  "3": "Q",
  "2": "B",
  "1": "N",
  "0": "R",
};

export const promotableToPieces: CanBePromotedToPiece[] = ["q", "r", "b", "n"];
