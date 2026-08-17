from extensions import db

#User model to handle users
# my purpose: Make it multi_user system
class User(db.Model):
    __tablename__="users"
    user_id=db.Column(db.Integer,primary_key=True)
    username=db.Column(db.String(120),unique=True,nullable=False)
    password_hash=db.Column(db.String(200),nullable=False)
    is_verified=db.Column(db.Boolean,default=True,nullable=False)

    @property
    def email(self):
        return self.username

    @email.setter
    def email(self, val):
        self.username = val

    def __repr__(self):
        return f"<User {self.user_id}: {self.username}>"

    def to_dict(self):
        return {
            "id": self.user_id,
            "username": self.username,
            "is_verified": self.is_verified
        }

# My Note model the main relation that holds the notes
class Note(db.Model):
    __tablename__="notes"

    id=db.Column(db.Integer,primary_key=True)
    title=db.Column(db.String(200),nullable=False)
    content=db.Column(db.Text,nullable=False)

# Foreign key
    user_id=db.Column(db.Integer,db.ForeignKey("users.user_id"),nullable=False)

    user=db.relationship("User",backref=db.backref("notes",lazy=True))
    def __repr__(self):
        return f"<Note {self.id}:{self.title}>"

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "content": self.content,
            "user_id":self.user_id
        }