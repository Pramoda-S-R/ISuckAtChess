import chess
import chess.engine
from typing import Dict

stockfish_path = r"C:\Work\ISuckAtChess\stockfish\stockfish-windows-x86-64-avx2.exe"


class CustomBoard(chess.Board):
    def to_json(self) -> Dict[int, str]:
        return {square: str(piece) for square, piece in self.piece_map().items()}

    def get_legal_moves(self):
        return [move.uci() for move in self.legal_moves]


board = CustomBoard()

engine = chess.engine.SimpleEngine.popen_uci(stockfish_path)

info = engine.analyse(board, chess.engine.Limit(time=0.5))
engine.quit()

# Convert score to centipawns:
score = info["score"].pov(board.turn)

if score.is_mate():
    eval_cp = 100000 if score.mate() > 0 else -100000
else:
    eval_cp = score.score()


print(eval_cp)

def get_eval():
    try:
        if not stockfish_path:
            raise ValueError("Environment variable STOCKFISH_PATH is not set")

        engine = chess.engine.SimpleEngine.popen_uci(
            stockfish_path,
            creationflags=0,
        )

        info = engine.analyse(board, chess.engine.Limit(time=0.5))
        engine.quit()

        score = info["score"].pov(board.turn)
        if score.is_mate():
            return 100000 if score.mate() > 0 else -100000
        return score.score()

    except Exception as e:
        raise e
    
print(get_eval())