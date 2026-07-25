from flask_mail import Message
from extensions import mail

def send_email(recipient,subject,body):
    try:
        msg=Message(
            subject=subject,
            recipients=[recipient]
        )

        msg.body=body
        mail.send(msg)

        return True
    except Exception as e:
        print(e)
        return False