import { appUrl } from "@/constants";
import type { Board } from "@/types";

export async function getBoard() {
  try {
    const res = await fetch(`${appUrl}/chess/board`, {
      method: "GET",
    });

    if (res.ok) return (await res.json()) as Board;
    throw new Error(res.status + " " + res.statusText);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export async function resetBoard() {
  try {
    const res = await fetch(`${appUrl}/chess/board/reset`, {
      method: "POST",
    });

    if (res.ok) return (await res.json()) as Board;
    throw new Error(res.status + " " + res.statusText);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export async function getLegalMoves() {
  try {
    const res = await fetch(`${appUrl}/chess/moves`, {
      method: "GET",
    });

    if (res.ok) return (await res.json()) as string[];
    throw new Error(res.status + " " + res.statusText);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export async function makeMove(move: string) {
  try {
    const res = await fetch(`${appUrl}/chess/move/?move=${move}`, {
      method: "POST",
    });

    if (res.ok) return (await res.json()) as Board;
    throw new Error(res.status + " " + res.statusText);
  } catch (error) {
    console.error(error);
    throw error;
  }
}
