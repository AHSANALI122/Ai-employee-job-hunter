from sqlmodel import SQLModel, create_engine, Session, select
from models.cv import CV

engine = create_engine('sqlite:///./data/ai_employee.db')
session = Session(engine)

print("=== ALL CVs IN DATABASE ===")
cvs = session.exec(select(CV)).all()
for cv in cvs:
    print(f"\nCV ID: {cv.id}")
    print(f"File Name: {cv.file_name}")
    print(f"Skills: {cv.skills}")
    print(f"Experience Years: {cv.experience_years}")
    print(f"Education: {cv.education}")
    print(f"Summary: {cv.summary}")
    print(f"Parsed Data: {cv.parsed_data}")
    print("---")

session.close()
