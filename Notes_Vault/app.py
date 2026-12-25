from flask import Flask, request, jsonify, render_template
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_compress import Compress
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from extensions import db,jwt
from models import Note
from auth import auth
from aysnc_main import async_main
from datetime import datetime,timezone


async def connectDB():
    await async_main()

app = Flask(__name__)
Compress(app)
app.config.from_object("config.Config")
# print("Loaded DB URI:", app.config['SQLALCHEMY_DATABASE_URI'])
app.register_blueprint(auth)

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"],
    storage_uri="memory://"
)

db.init_app(app)
jwt.init_app(app)



with app.app_context():
    try:
        db.create_all()
        print("Database tables verified/created successfully.")
    except Exception as e:
        print(f"Database connection error: {e}")
    finally:
        db.engine.dispose()

@app.after_request
def add_cache_control_headers(response):
    if request.path.startswith('/static/'):
        response.headers['Cache-Control'] = 'public, max-age=31536000'
    return response

@app.route('/')
def welcome():
    return render_template('index.html')

@app.route('/health',methods=["GET"])
def health():
    return jsonify({
        'Status':'Ok',
        'health':'fine',
        'timestamp':datetime.now(timezone.utc).isoformat()
    }),200

@app.route('/dashboard')
@app.route('/dashboard.html')
def dashboard():
    return render_template('dashboard.html')

# 1. READ ALL NOTES
@app.route('/notes', methods=['GET'])
@jwt_required()
def get_notes():
    try:
        current_user_id=int(get_jwt_identity())
        page = request.args.get('page', 1, type=int)
        stmt=db.select(Note).filter_by(user_id=current_user_id)
        notes_pagination = db.paginate(
            stmt,
            page=page,
            per_page=50
            )
        return jsonify([note.to_dict() for note in notes_pagination.items]), 200
    except Exception as e:
        db.session.rollback()
        print(f"Failed to get notes: {e}")
        return jsonify({"error": "Failed to get notes"}), 500

# 2. READ SINGLE NOTE BY ID
@app.route('/notes/<int:id>', methods=['GET'])
@jwt_required()
def get_note_by_id(id):
    try:
        current_user_id=int(get_jwt_identity())
        note = Note.query.filter_by(
            id=id,
            user_id=current_user_id
        ).first()
        if not note:
            return jsonify({"error": "Note not found"}), 404
        return jsonify(note.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({"error": "Failed to get note"}), 500


# 3. CREATE NOTE
@app.route('/notes', methods=['POST'])
@jwt_required()
def create_note():
    current_user_id=int(get_jwt_identity())
    data = request.get_json(silent=True)
    if not data or not data.get('title') or not data.get('content'):
        return jsonify({"error": "Both 'title' and 'content' fields are required"}), 400

    new_note = Note(
        title=data['title'].strip(),
        content=data['content'].strip(),
        user_id=current_user_id
    )
    
    try:
        db.session.add(new_note)
        db.session.commit()
        return jsonify(new_note.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to create note"}), 500

# 4. UPDATE NOTE
@app.route('/notes/<int:id>', methods=['PUT'])
@jwt_required()
def update_note(id):
    try:
        current_user_id = int(get_jwt_identity())
        note = Note.query.filter_by(
            id=id,
            user_id=current_user_id
        ).first()

        if not note:
            return jsonify({"error": "Note not found"}), 404

        data = request.get_json(silent=True)
        if not data:
            return jsonify({"error": "Invalid or missing JSON payload"}), 400

        title = data.get('title')
        content = data.get('content')

        if title is not None:
            note.title = title.strip()
        if content is not None:
            note.content = content.strip()

        db.session.commit()
        return jsonify(note.to_dict()), 200

    except Exception as e:
        db.session.rollback()
        print(f"Update failed: {e}")
        return jsonify({"error": "Failed to update note"}), 500


# 5. DELETE NOTE
@app.route('/notes/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_note(id):
    try:
        current_user_id = int(get_jwt_identity())
        note = Note.query.filter_by(
            id=id,
            user_id=current_user_id
        ).first()

        if not note:
            return jsonify({'error': 'Note not found'}), 404

        db.session.delete(note)
        db.session.commit()
        return jsonify({'message': f'Note with id {id} deleted successfully'}), 200

    except Exception as e:
        db.session.rollback()
        print(f"Delete failed: {e}")
        return jsonify({"error": "Failed to delete note"}), 500


if __name__ == '__main__':
    import os
        
    is_debug = os.environ.get("FLASK_DEBUG", "False").lower() == "true"
    app.run(
        threaded=True,
        debug=is_debug,
        host="0.0.0.0",
        port=int(os.environ.get("PORT") or 5000)
    )
