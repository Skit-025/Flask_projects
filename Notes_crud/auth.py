import random
from datetime import datetime, timedelta,timezone
from flask_jwt_extended import create_access_token,jwt_required,get_jwt_identity
from flask import Blueprint, request, jsonify, render_template
from werkzeug.security import generate_password_hash
from werkzeug.security import check_password_hash

from extensions import db
from mail import send_email
from models import User

auth = Blueprint("auth", __name__)

OTP_EXPIRY_MINUTES = 1


@auth.route("/register", methods=["GET", "POST"])
@auth.route("/register.html", methods=["GET"])
def register():
    if request.method == "GET":
        return render_template("register.html")
    try:
        data = request.get_json(silent=True)

        if not data or "email" not in data or "password" not in data:
            return jsonify({"error": "Email and password are required"}), 400

        email = data["email"].strip().lower()
        password = data["password"].strip()

        if not email or not password:
            return jsonify({"error": "Email and password can't be empty"}), 400

        existing_user = User.query.filter_by(email=email).first()

# Existing user
        if existing_user:

            # Already verified
            if existing_user.is_verified:
                return jsonify({
                    "error": "Email already registered"
                }), 409

            # User exists but is NOT verified
            otp = f"{random.randint(100000, 999999)}"
            otp_expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=OTP_EXPIRY_MINUTES)

            existing_user.password_hash = generate_password_hash(password)
            existing_user.otp = otp
            existing_user.otp_expiry = otp_expiry

            success = send_email(
                recipient=email,
                subject="Notes Vault - Email Verification",
                body=f"""Welcome back!

Your new verification OTP is: {otp}

This OTP is valid for {OTP_EXPIRY_MINUTES} minute(s).

If you did not create this account, please ignore this email.
"""
            )

            if not success:
                db.session.rollback()
                return jsonify({
                    "error": "Failed to send verification email"
                }), 500

            db.session.commit()

            return jsonify({
                "message": "A new OTP has been sent to your email."
            }), 200


        hashed_password = generate_password_hash(password)

        otp = f"{random.randint(100000, 999999)}"
        otp_expiry = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=OTP_EXPIRY_MINUTES)

        new_user = User(
            email=email,
            password_hash=hashed_password,
            is_verified=False,
            otp=otp,
            otp_expiry=otp_expiry
        )

        db.session.add(new_user)

        success = send_email(
            recipient=email,
            subject="Notes Vault - Email Verification",
            body=f"""Welcome to Notes Vault!

Your verification OTP is: {otp}

This OTP is valid for {OTP_EXPIRY_MINUTES} minute(s).

If you did not create this account, please ignore this email.
"""
        )

        if not success:
            db.session.rollback()
            return jsonify({
                "error": "Failed to send verification email"
            }), 500

        db.session.commit()

        print(f"Generated OTP for {email}: {otp}")

        return jsonify({
            "message": "Registration successful. Please verify your email."
        }), 201

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({
            "error": "Internal Server Error"
        }), 500


@auth.route("/verify-otp", methods=["GET", "POST"])
@auth.route("/verify_otp.html", methods=["GET"])
@auth.route("/verify-otp.html", methods=["GET"])
def verify_otp():
    if request.method == "GET":
        return render_template("verify_otp.html")
    try:
        data = request.get_json(silent=True)

        if not data or "email" not in data or "otp" not in data:
            return jsonify({
                "error": "Email and OTP are required"
            }), 400

        email = data["email"].strip().lower()
        otp = data["otp"].strip()

        if not email or not otp:
            return jsonify({
                "error": "Email and OTP can't be empty"
            }), 400

        user = User.query.filter_by(email=email).first()

        if not user:
            return jsonify({
                "error": "User not found"
            }), 404

        if user.is_verified:
            return jsonify({
                "message": "Email is already verified."
            }), 200

        if user.otp is None or user.otp_expiry is None:
            return jsonify({
                "error": "No active OTP found."
            }), 400

        if user.otp != otp:
            return jsonify({
                "error": "Invalid OTP"
            }), 400

        if datetime.now(timezone.utc).replace(tzinfo=None) > user.otp_expiry:
            return jsonify({
                "error": "OTP has expired"
            }), 400

        user.is_verified = True
        user.otp = None
        user.otp_expiry = None

        db.session.commit()

        return jsonify({
            "message": "Email verified successfully"
        }), 200

    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({
            "error": "Internal Server Error"
        }), 500

@auth.route("/login", methods=["GET", "POST"])
@auth.route("/login.html", methods=["GET"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    try:
        data=request.get_json(silent=True)

        if not data or "email" not in data or "password" not in data:
            return jsonify({"error":"Email and password are required"}),400
        email=data["email"].strip().lower()
        password=data["password"].strip()

        if not email or not password:
            return jsonify({"error":"Email and password can't be empty"}),400
        user=User.query.filter_by(email=email).first()

        if not user:
            return jsonify({
                "error":"Invalid email or password"
            }),401

        if not user.is_verified:
            return jsonify({
                "error":"Please verify your email before logging in"
            }),403
        if not check_password_hash(user.password_hash,password):
            return jsonify({
                "error":"Invalid email or password"
            }),401
        access_token=create_access_token(identity=str(user.user_id))
        return jsonify({
            "message":"Login successful",
            "access_token":access_token,
            "user":{
                "id":user.user_id,
                "email":user.email
            }
            }),200
    except Exception as e:
        db.session.rollback()
        print(e)
        return jsonify({
            "error":"Internal Server Error"
        }),500
    