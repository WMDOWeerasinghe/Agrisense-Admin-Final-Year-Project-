from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import create_engine, Column, Integer, String, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Create Database Connection (Update with your Supabase Postgres URL)
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/dbname")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# --- Models ---

class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    # English
    crop_name_en = Column(String, index=True)
    description_en = Column(Text)
    planting_time_en = Column(String)
    spacing_en = Column(String)
    watering_en = Column(String)
    
    # Sinhala
    crop_name_si = Column(String)
    description_si = Column(Text)
    planting_time_si = Column(String)
    spacing_si = Column(String)
    watering_si = Column(String)
    
    # Tamil
    crop_name_ta = Column(String)
    description_ta = Column(Text)
    planting_time_ta = Column(String)
    spacing_ta = Column(String)
    watering_ta = Column(String)
    
    image_url = Column(String, nullable=True)

class CropGrowingStep(Base):
    __tablename__ = "crop_growing_steps"
    
    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, index=True)
    step_title_en = Column(String)
    step_description_en = Column(Text)
    step_title_si = Column(String)
    step_description_si = Column(Text)
    step_title_ta = Column(String)
    step_description_ta = Column(Text)

class CropDisease(Base):
    __tablename__ = "crop_diseases"
    
    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, index=True)
    severity = Column(String)
    disease_name_en = Column(String)
    symptoms_en = Column(Text)
    treatment_en = Column(Text)
    disease_name_si = Column(String)
    symptoms_si = Column(Text)
    treatment_si = Column(Text)
    disease_name_ta = Column(String)
    symptoms_ta = Column(Text)
    treatment_ta = Column(Text)

class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    # English
    office_name_en = Column(String)
    type_en = Column(String)
    # Sinhala
    office_name_si = Column(String)
    type_si = Column(String)
    # Tamil
    office_name_ta = Column(String)
    type_ta = Column(String)
    
    phone = Column(String)
    district = Column(String)

class News(Base):
    __tablename__ = "news"
    
    id = Column(Integer, primary_key=True, index=True)
    title_en = Column(String)
    title_si = Column(String)
    title_ta = Column(String)
    content_en = Column(Text)
    content_si = Column(Text)
    content_ta = Column(Text)
    category = Column(String)
    status = Column(String)
    image_url = Column(String, nullable=True)
    created_at = Column(String) # Handled by Supabase but useful to have in model if needed
    updated_at = Column(String)

class FarmingGuide(Base):
    __tablename__ = "farming_guides"
    
    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, index=True, nullable=True) # Optional association with a crop
    category = Column(String) # soil, water, fertilizer, pest, harvest
    title_en = Column(String)
    title_si = Column(String)
    title_ta = Column(String)
    subtitle_en = Column(String)
    subtitle_si = Column(String)
    subtitle_ta = Column(String)
    tips_en = Column(Text)
    tips_si = Column(Text)
    tips_ta = Column(Text)
    status = Column(String)
    image_url = Column(String, nullable=True)
    created_at = Column(String)
    updated_at = Column(String)

# Create tables
Base.metadata.create_all(bind=engine)

# --- FastAPI App ---
app = FastAPI(title="Agrisense Backend")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/api/crops")
def get_crops(db: Session = Depends(get_db)):
    return db.query(Crop).all()

@app.get("/api/contacts")
def get_contacts(db: Session = Depends(get_db)):
    return db.query(Contact).all()

@app.get("/api/diseases")
def get_diseases(db: Session = Depends(get_db)):
    return db.query(CropDisease).all()
