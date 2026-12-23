from fastapi import APIRouter

from app.api.endpoints import (
    auth,
    users,
    listings,
    categories,
    wanted_requests,
    transactions,
    messages,
    notifications,
    reviews,
    reports,
    verification,
    admin,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(listings.router, prefix="/listings", tags=["listings"])
api_router.include_router(categories.router, prefix="/categories", tags=["categories"])
api_router.include_router(wanted_requests.router, prefix="/wanted-requests", tags=["wanted-requests"])
api_router.include_router(transactions.router, prefix="/transactions", tags=["transactions"])
api_router.include_router(messages.router, prefix="/messages", tags=["messages"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
api_router.include_router(reviews.router, prefix="/reviews", tags=["reviews"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(verification.router, prefix="/verification", tags=["verification"])
api_router.include_router(admin.router, prefix="/admin", tags=["admin"])