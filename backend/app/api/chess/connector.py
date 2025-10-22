import asyncio
import json
from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse

from app.api.chess.functions import (
    evaluate,
    evaluate_continuous,
    get_board,
    make_move,
    get_legal_moves,
    reset_board,
)

chess_route = APIRouter(tags=["Chess"], prefix="/chess")


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            await connection.send_json(message)


manager = ConnectionManager()


@chess_route.get("/board")
async def get_current_board():
    """
    Get the current board
    """
    return JSONResponse(status_code=200, content=get_board())


@chess_route.post("/board/reset")
async def reset_chess_board():
    """
    Reset the board
    """
    result = reset_board()
    await manager.broadcast(
        {"type": "reset", "board": result, "legal_moves": get_legal_moves()}
    )
    return JSONResponse(status_code=200, content=result)


@chess_route.get("/moves")
async def get_available_legal_moves():
    """
    Get the legal moves
    """
    return JSONResponse(status_code=200, content=get_legal_moves())


@chess_route.post("/move")
async def push_move(move: str = Query(..., description="Move to make")):
    """
    Make a move
    """
    board, game_over = make_move(move=move.strip().lower().replace(" ", ""))
    await manager.broadcast(
        {
            "type": "move",
            "board": board,
            "legal_moves": get_legal_moves(),
            "game_over": game_over,
        }
    )
    return JSONResponse(status_code=200, content=board)


@chess_route.get("/eval")
async def evaluate_board():
    """
    Evaluate the board
    """
    score = evaluate()
    return JSONResponse(status_code=200, content=score)


evaluation_task = None
stop_event = None

@chess_route.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    global evaluation_task, stop_event

    await manager.connect(websocket)
    try:
        # Send current board on connect
        await websocket.send_json(
            {"type": "board", "board": get_board(), "legal_moves": get_legal_moves()}
        )

        # Start evaluation task
        stop_event = asyncio.Event()
        evaluation_task = asyncio.create_task(evaluate_continuous(manager.broadcast, stop_event))

        while True:
            data = await websocket.receive_text()
            message = json.loads(data)

            if message["type"] == "client.move":
                try:
                    board, game_over = make_move(message["move"])
                    await manager.broadcast({
                        "type": "move",
                        "board": board,
                        "legal_moves": get_legal_moves(),
                        "game_over": game_over,
                    })

                    # Reset evaluation task whenever a new move is made
                    if evaluation_task:
                        stop_event.set()  # stop current evaluation
                        await evaluation_task
                    stop_event = asyncio.Event()
                    evaluation_task = asyncio.create_task(evaluate_continuous(manager.broadcast, stop_event))

                except Exception:
                    manager.disconnect(websocket)

            elif message["type"] == "client.reset":
                board = reset_board()
                await manager.broadcast({
                    "type": "reset",
                    "board": board,
                    "legal_moves": get_legal_moves(),
                })

                # Reset evaluation task
                if evaluation_task:
                    stop_event.set()
                    await evaluation_task
                stop_event = asyncio.Event()
                evaluation_task = asyncio.create_task(evaluate_continuous(manager.broadcast, stop_event))

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        if evaluation_task:
            stop_event.set()
            await evaluation_task

