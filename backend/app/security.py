from secrets import compare_digest

from fastapi import Header, HTTPException

from .config import settings


def require_service_token(authorization: str = Header(default="")) -> None:
    """Allows only the website server. Fails closed when no token is configured."""
    expected = settings.backend_service_token
    given = authorization.removeprefix("Bearer ")
    if not expected or not compare_digest(given.encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="Unauthorized")
