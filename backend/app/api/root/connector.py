from fastapi import APIRouter
from fastapi.responses import JSONResponse


root_route = APIRouter(tags=["Root"])


@root_route.get("/ping")
async def fn_test():
    """
    Pings to test if fastapi is running
    """
    return JSONResponse(status_code=200, content="pong")
