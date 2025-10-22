import chess
from typing import Dict


class CustomBoard(chess.Board):
    def to_dict(self) -> Dict[int, str]:
        return {square: str(piece) for square, piece in self.piece_map().items()}

    def get_legal_moves(self):
        return [move.uci() for move in self.legal_moves]


board = CustomBoard()
