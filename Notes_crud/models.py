from extensions import db

class Note(db.Model):
    __tablename__="notes"

    id=db.Column(db.Integer,primary_key=True)
    title=db.Column(db.String(200),nullable=False)
    content=db.Column(db.Text,nullable=False)

    def __repr__(self):
        return f"<Note {self.id}:{self.title}>"

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "content": self.content
        }