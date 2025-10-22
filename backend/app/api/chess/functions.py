import os
import asyncio
import subprocess
from fastapi import HTTPException
from dotenv import load_dotenv

from app.core.lib.chess import board

load_dotenv()

stockfish_path = os.getenv("STOCKFISH_BINARIES")

def get_board():
    try:
        return board.to_dict()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def reset_board():
    try:
        board.reset()
        return board.to_dict()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def make_move(move: str):
    try:
        board.push_san(move)
        return board.to_dict(), board.is_game_over()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def get_legal_moves():
    try:
        return board.get_legal_moves()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def evaluate():
    cmd = [stockfish_path]

    try:
        with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as engine:
            engine.stdin.write("uci\n")
            engine.stdin.flush()
            while True:
                line = engine.stdout.readline().strip()
                if line == "uciok":
                    break

            engine.stdin.write(f"position fen {board.fen()}\n")
            engine.stdin.write("go movetime 1000\n")
            engine.stdin.flush()

            score = None
            mate_in = None
            bestmove = None

            while True:
                line = engine.stdout.readline().strip()
                if line.startswith("info"):
                    parts = line.split()
                    if "score" in parts:
                        idx = parts.index("score")
                        if parts[idx + 1] == "cp":
                            score = int(parts[idx + 2]) / 100
                            mate_in = None
                        elif parts[idx + 1] == "mate":
                            mate_moves = int(parts[idx + 2])
                            mate_in = mate_moves
                            score = 10000 - abs(mate_moves) if mate_moves > 0 else -10000 + abs(mate_moves)

                elif line.startswith("bestmove"):
                    parts = line.split()
                    bestmove = parts[1]
                    break

            engine.terminate()
            return {"score": score, "mate_in": mate_in, "bestmove": bestmove}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def evaluate_continuous(broadcast_func, stop_event: asyncio.Event):
    """
    Continuously evaluate the board from White's perspective, deepening over time until stop_event is set.
    """
    cmd = [stockfish_path]

    try:
        with subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as engine:
            engine.stdin.write("uci\n")
            engine.stdin.flush()
            while True:
                line = engine.stdout.readline().strip()
                if line == "uciok":
                    break

            depth = 1
            while not stop_event.is_set():
                engine.stdin.write(f"position fen {board.fen()}\n")
                engine.stdin.write(f"go depth {depth}\n")
                engine.stdin.flush()

                score = None
                mate_in = None
                bestmove = None

                while True:
                    if stop_event.is_set():
                        break
                    line = engine.stdout.readline().strip()
                    if line.startswith("info"):
                        parts = line.split()
                        if "score" in parts:
                            idx = parts.index("score")
                            if parts[idx + 1] == "cp":
                                score = int(parts[idx + 2]) / 100
                                mate_in = None
                            elif parts[idx + 1] == "mate":
                                mate_moves = int(parts[idx + 2])
                                mate_in = mate_moves
                                score = 10000 - abs(mate_moves) if mate_moves > 0 else -10000 + abs(mate_moves)

                            # **Flip score if it's Black's turn**
                            if board.turn == False:  # False means Black to move
                                if score is not None:
                                    score = -score
                                if mate_in is not None:
                                    mate_in = -mate_in

                    elif line.startswith("bestmove"):
                        parts = line.split()
                        bestmove = parts[1]
                        break

                # Send evaluation to all clients
                await broadcast_func({
                    "type": "eval_bar",
                    "score": score,
                    "mate_in": mate_in,
                    "bestmove": bestmove,
                })

                depth += 1  # Increase depth for next iteration
                await asyncio.sleep(0.1)  # tiny delay to allow cancellation

            engine.terminate()
    except Exception as e:
        print(f"Evaluation error: {e}")

