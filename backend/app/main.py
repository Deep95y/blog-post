from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
import database
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()

# Allow react dev server to access FasApi backend server

origins = [
    
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins = origins,
    allow_credentials=True,
    allow_methods=["*"],   
    allow_headers=["*"],
    
)

# this is currently responsible to create our table post in db through sqlalchemy

# models.Base.metadata.create_all(bind=database.engine)  


# get region
@app.get("/posts", response_model = list[schemas.PostResponse])
def get_posts(db: Session = Depends(database.get_db)):
    posts = db.query(models.Post).all()
    return posts

# create region
@app.post("/posts", response_model = schemas.PostResponse)
def create_posts(post: schemas.PostCreate, db: Session = Depends(database.get_db)):
    new_posts = models.Post(title = post.title, content = post.content)
    db.add(new_posts)
    db.commit()
    db.refresh(new_posts)
    return new_posts

# update
@app.put("/posts/{id}", response_model=schemas.PostResponse)
def update_posts(id: int, updated_post: schemas.PostCreate, db: Session = Depends(database.get_db)):
    post_query = db.query(models.Post).filter(models.Post.id == id)
    post = post_query.first()

    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Post with id {id} not found"
        )

    post_query.update(updated_post.dict(), synchronize_session=False)
    db.commit()
    
    return post_query.first()
 

#  delete

@app.delete("/posts/{id}")
def delete_post(id: int, db: Session = Depends(database.get_db)):
    post = db.query(models.Post).filter(models.Post.id == id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Post with id {id} not found")

    db.delete(post)
    db.commit()
    return None