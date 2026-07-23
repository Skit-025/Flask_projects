import os
from extensions import db
from models import Note
from flask import Flask,request,redirect,jsonify,render_template
from flask_compress import Compress

# WSGI
app=Flask(__name__)
Compress(app)

app.config.from_object("config.Config")

"""
Task to be performed 
1.create
2.Read
3.Update
4.Delete
"""

# Start sqlalchemy
db.init_app(app)

notes=[]
note_id=1
@app.route('/')
def welcome():
    return render_template('index.html')

@app.route('/notes',methods=['GET'])
def get_notes():
    notes=Note.query.all()
    result=[]
    for note in notes:
        result.append({
            "id":note.id,
            'title':note.title,
            'content':note.content
        })
    if len(result)==0:
        return jsonify({"Error":"not found notes"})
    return jsonify(result)

@app.route('/notes/<int:id>',methods=['GET'])
def get_note_by_id(id):
    note = db.session.get(Note, id)
    if not note:
        return jsonify({"Error": "note not found"}), 404
    return jsonify({
        "id": note.id,
        "title": note.title,
        "content": note.content
    }), 200



@app.route('/notes',methods=['POST'])
def create_note():
    data=request.json
    new_note=Note(
        title=data.get('title'),
        content=data.get('content')
    )
    db.session.add(new_note)
    db.session.commit()

    return jsonify(
        {
            'id':new_note.id,
            'title':new_note.title,
            'content':new_note.content
        }
    ),201

@app.route('/notes/<int:id>',methods=['PUT'])
def update_note(id):
    note=db.session.get(Note,id)

    if not note:
        return jsonify({"Error":"note not found!!"}),404
    
    data=request.json

    note.title=data.get('title')
    note.content=data.get('content')
    db.session.commit()

    return jsonify({
            'id':note.id,
            'title':note.title,
            'content':note.content
    }),200

# Delete
@app.route('/notes/<int:id>', methods=['DELETE'])
def delete_note(id):
    note =db.session.get(Note,id)
    if not note:
        return jsonify({'Error': 'Note not found'}), 404
    db.session.delete(note)
    db.session.commit()

    # # Reassign IDs sequentially
    # for idx, n in enumerate(notes, start=1):
    #     n['id'] = idx

    # # Reset counter
    # note_id = len(notes) + 1

    return jsonify({'Message': f'Note with id {id} deleted Successfully'}), 200


if __name__ =='__main__':
    with app.app_context():
        db.create_all()
        
    app.run(
        debug=True
    # host="0.0.0.0",
    # port=int(os.environ.get("PORT", 5000))
    )