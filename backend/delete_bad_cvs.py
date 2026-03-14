from sqlmodel import SQLModel, create_engine, Session, select
from models.cv import CV

engine = create_engine('sqlite:///./data/ai_employee.db')
session = Session(engine)

print("=== DELETING CVs WITH HARDCODED DEFAULT SKILLS ===")
cvs = session.exec(select(CV)).all()
deleted = 0
for cv in cvs:
    # Delete CVs with hardcoded default skills
    if cv.skills == ['Python', 'JavaScript', 'SQL'] and cv.summary == 'CV parsed with default values':
        print(f"Deleting CV ID: {cv.id}, File: {cv.file_name}")
        session.delete(cv)
        deleted += 1
    # Also delete CVs with parsing errors
    elif cv.skills == ['Error parsing CV']:
        print(f"Deleting CV ID: {cv.id} (parsing error)")
        session.delete(cv)
        deleted += 1

session.commit()
print(f"\n✅ Deleted {deleted} CVs with bad data")
print("Please re-upload your CV for proper parsing")

session.close()
