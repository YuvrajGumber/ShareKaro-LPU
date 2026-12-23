"""Seed script for ShareKaro demo data."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.database import Base
from app.models.user import User
from app.models.category import Category
from app.core.security import get_password_hash


def seed(db: Session):
    # Create admin user
    admin = db.query(User).filter(User.email == "admin@sharekaro.local").first()
    if not admin:
        admin = User(
            email="admin@sharekaro.local",
            password_hash=get_password_hash("admin123"),
            full_name="Platform Administrator",
            role="admin",
            is_active=True,
            is_verified=True,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)
        print(f"Created admin user: {admin.email}")

    # Create demo students
    demo_students = [
        {
            "email": "student1@lpu.edu.in",
            "password": "password123",
            "full_name": "Rahul Sharma",
            "student_id": "LPU21001",
            "department": "Computer Science",
            "course": "B.Tech CSE",
            "hostel_block": "Block A",
            "is_verified": True,
        },
        {
            "email": "student2@lpu.edu.in",
            "password": "password123",
            "full_name": "Priya Singh",
            "student_id": "LPU21002",
            "department": "Electronics",
            "course": "B.Tech ECE",
            "hostel_block": "Block B",
            "is_verified": True,
        },
        {
            "email": "student3@lpu.edu.in",
            "password": "password123",
            "full_name": "Amit Patel",
            "student_id": "LPU21003",
            "department": "Mechanical",
            "course": "B.Tech ME",
            "hostel_block": "Block C",
            "is_verified": False,
        },
    ]

    for s in demo_students:
        existing = db.query(User).filter(User.email == s["email"]).first()
        if not existing:
            user = User(
                email=s["email"],
                password_hash=get_password_hash(s["password"]),
                full_name=s["full_name"],
                student_id=s["student_id"],
                department=s["department"],
                course=s["course"],
                hostel_block=s["hostel_block"],
                role="student",
                is_active=True,
                is_verified=s["is_verified"],
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"Created student: {user.email} (verified={user.is_verified})")

    # Create predefined categories
    categories = [
        {"name": "Books & Notes", "slug": "books-notes", "description": "Textbooks, study materials, and notes", "is_custom": False},
        {"name": "Electronics", "slug": "electronics", "description": "Phones, laptops, chargers, and gadgets", "is_custom": False},
        {"name": "Tools & Equipment", "slug": "tools-equipment", "description": "Tools, lab equipment, and DIY gear", "is_custom": False},
        {"name": "Sports Equipment", "slug": "sports-equipment", "description": "Cricket, football, badminton, and sports gear", "is_custom": False},
        {"name": "Photography", "slug": "photography", "description": "Cameras, lenses, tripods, and photography gear", "is_custom": False},
        {"name": "Travel Items", "slug": "travel-items", "description": "Luggage, backpacks, and travel accessories", "is_custom": False},
    ]

    for c in categories:
        existing = db.query(Category).filter(Category.slug == c["slug"]).first()
        if not existing:
            cat = Category(**c)
            db.add(cat)
            db.commit()
            print(f"Created category: {cat.name}")

    print("Seeding complete!")


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()
