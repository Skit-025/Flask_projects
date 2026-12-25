from flask_jwt_extended import create_access_token
from flask import Blueprint, request, jsonify, render_template, current_app
from sqlalchemy.exc import OperationalError
from werkzeug.security import generate_password_hash, check_password_hash

from extensions import db
from models import User

auth = Blueprint("auth", __name__)


@auth.route("/register", methods=["GET", "POST"])
@auth.route("/register.html", methods=["GET"])
def register():
    if request.method == "GET":
        return render_template("register.html")

    try:
        data = request.get_json(silent=True)

        username = (data.get("username") or data.get("email") or "").strip().lower() if data else ""
        password = data.get("password", "").strip() if data else ""

        if not username or not password:
            return jsonify({
                "error": "Username and password are required"
            }), 400

        if "@" not in username:
            return jsonify({
                "error": "Username must contain '@'"
            }), 400

        # Check if username is already registered
        existing_user = User.query.filter_by(username=username).first()

        if existing_user:
            return jsonify({
                "error": "Username already registered"
            }), 409

        # Hash password
        hashed_password = generate_password_hash(password)

        # Create user
        new_user = User(
            username=username,
            password_hash=hashed_password,
            is_verified=True
        )

        db.session.add(new_user)
        db.session.commit()

        # Generate JWT
        access_token = create_access_token(
            identity=str(new_user.user_id)
        )

        return jsonify({
            "message": "User registered successfully",
            "access_token": access_token,
            "user": {
                "id": new_user.user_id,
                "username": new_user.username
            }
        }), 201

    except OperationalError:
        db.session.rollback()
        current_app.logger.exception("Database error during registration")

        return jsonify({
            "error": "Database temporarily unavailable. Please try again."
        }), 503

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Unexpected error during registration")

        return jsonify({
            "error": "Internal Server Error"
        }), 500


@auth.route("/login", methods=["GET", "POST"])
@auth.route("/login.html", methods=["GET"])
def login():
    if request.method == "GET":
        return render_template("login.html")

    try:
        data = request.get_json(silent=True)

        username = (data.get("username") or data.get("email") or "").strip().lower() if data else ""
        password = data.get("password", "").strip() if data else ""

        if not username or not password:
            return jsonify({
                "error": "Username and password are required"
            }), 400

        if "@" not in username:
            return jsonify({
                "error": "Username must contain '@'"
            }), 400

        # Find user
        user = User.query.filter_by(username=username).first()

        if not user:
            return jsonify({
                "error": "Invalid username or password"
            }), 401

        # Verify password
        if not check_password_hash(user.password_hash, password):
            return jsonify({
                "error": "Invalid username or password"
            }), 401

        # Generate JWT
        access_token = create_access_token(
            identity=str(user.user_id)
        )

        return jsonify({
            "message": "Login successful",
            "access_token": access_token,
            "user": {
                "id": user.user_id,
                "username": user.username
            }
        }), 200

    except OperationalError:
        db.session.rollback()
        current_app.logger.exception("Database error during login")

        return jsonify({
            "error": "Database temporarily unavailable. Please try again."
        }), 503

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Unexpected error during login")

        return jsonify({
            "error": "Internal Server Error"
        }), 500