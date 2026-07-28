import os
import resend

# Initialize Resend API key
resend.api_key = os.environ["RESEND_API_KEY"]

def send_email(recipient, subject, body):
    try:
        params = {
            "from": "onboarding@resend.dev",  # replace with your verified sender
            "to": [recipient],
            "subject": subject,
            "html": body   # or "text": body if plain text
        }

        email = resend.Emails.send(params)
        print("Resend response:", email)
        return True
    except Exception as e:
        print("Error sending email:", e)
        return False
