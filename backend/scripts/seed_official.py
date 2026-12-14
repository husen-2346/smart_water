"""Create or update a BWSSB official account with a bcrypt-hashed password."""

import getpass
import sys
from pathlib import Path

# Allow running directly as: python scripts/seed_official.py from backend/
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config.database import Base, SessionLocal, engine
from app import models  # noqa: F401
from app.models.official_model import Official
from app.utils.security import hash_password


def main() -> None:
    Base.metadata.create_all(bind=engine)

    official_id = input("Official ID (e.g. BWSSB-EMP-2024): ").strip()
    if not official_id:
        print("Official ID cannot be empty.")
        sys.exit(1)

    password = getpass.getpass("Password: ")
    if not password:
        print("Password cannot be empty.")
        sys.exit(1)

    confirm = getpass.getpass("Confirm password: ")
    if password != confirm:
        print("Passwords do not match.")
        sys.exit(1)

    hashed = hash_password(password)

    db = SessionLocal()
    try:
        existing = db.query(Official).filter(Official.officialId == official_id).first()
        if existing:
            existing.hashed_password = hashed
            existing.is_active = True
            db.commit()
            print(f"Updated password for existing official '{official_id}'.")
        else:
            official = Official(
                officialId=official_id,
                hashed_password=hashed,
                role="official",
                is_active=True,
            )
            db.add(official)
            db.commit()
            print(f"Created official '{official_id}'.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
