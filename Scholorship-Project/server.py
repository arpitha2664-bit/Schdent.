import http.server
import json
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

PORT = 5000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

ADMIN_EMAIL = "arpitha2664@gmail.com"
APP_PASSWORD = "jxcacovexhihihtw"
SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 465

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self):
        if self.path == "/api/send-contact":
            content_length = int(self.headers.get("Content-Length", 0))
            post_data = self.rfile.read(content_length)

            try:
                payload = json.loads(post_data.decode("utf-8"))
                name = payload.get("name", "Student / Guest").strip()
                student_email = payload.get("email", "").strip()
                phone = payload.get("phone", "Not provided").strip()
                category = payload.get("category", "General Inquiry").strip()
                message_text = payload.get("message", "").strip()
                auth_mode = payload.get("authMode", "Google Authenticated")

                if not student_email or not message_text:
                    self._send_json({"success": False, "error": "Email and message are required."}, status=400)
                    return

                # Compose Email
                msg = MIMEMultipart("alternative")
                msg["Subject"] = f"[Schdent Contact] {category} from {name}"
                msg["From"] = f"Schdent Portal <{ADMIN_EMAIL}>"
                msg["To"] = ADMIN_EMAIL
                msg["Reply-To"] = student_email

                # Plain Text version
                plain_body = f"""New inquiry received via Schdent Scholarship Portal:

Applicant Name: {name}
Verified Email: {student_email}
Phone Number:   {phone}
Auth Method:    {auth_mode}
Inquiry Type:   {category}

Message:
{message_text}
"""

                # Styled HTML version
                html_body = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fd; margin: 0; padding: 20px; }}
    .card {{ max-width: 600px; margin: auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #eef0f6; }}
    .header {{ background: linear-gradient(135deg, #5444ca 0%, #3a2ea3 100%); padding: 25px; color: white; }}
    .header h1 {{ margin: 0; font-size: 20px; font-weight: 700; }}
    .header p {{ margin: 5px 0 0; font-size: 13px; opacity: 0.9; }}
    .body {{ padding: 25px; color: #334155; font-size: 14px; line-height: 1.6; }}
    .field {{ margin-bottom: 16px; }}
    .label {{ font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; color: #64748b; margin-bottom: 4px; }}
    .val {{ font-size: 14px; font-weight: 600; color: #0f172a; }}
    .message-box {{ background: #f8faff; border-left: 4px solid #5444ca; padding: 14px 18px; border-radius: 8px; margin-top: 15px; font-style: normal; color: #1e293b; white-space: pre-wrap; }}
    .badge {{ display: inline-block; background: #f0edff; color: #5444ca; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; }}
    .footer {{ padding: 15px 25px; background: #f1f5f9; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>New Schdent Inquiry</h1>
      <p>Received directly from the contact portal</p>
    </div>
    <div class="body">
      <div class="field">
        <div class="label">Applicant Name</div>
        <div class="val">{name}</div>
      </div>
      <div class="field">
        <div class="label">Verified Google Email</div>
        <div class="val"><a href="mailto:{student_email}" style="color: #5444ca; text-decoration: none;">{student_email}</a></div>
      </div>
      <div class="field">
        <div class="label">Phone / WhatsApp</div>
        <div class="val">{phone}</div>
      </div>
      <div class="field">
        <div class="label">Inquiry Category</div>
        <div class="val"><span class="badge">{category}</span></div>
      </div>
      <div class="field">
        <div class="label">Authentication State</div>
        <div class="val">{auth_mode}</div>
      </div>
      <div class="field">
        <div class="label">Detailed Message</div>
        <div class="message-box">{message_text}</div>
      </div>
    </div>
    <div class="footer">
      This email was dispatched via Schdent Mail Service &bull; Reply directly to reach the student.
    </div>
  </div>
</body>
</html>
"""
                msg.attach(MIMEText(plain_body, "plain"))
                msg.attach(MIMEText(html_body, "html"))

                # Send via Gmail SMTP_SSL
                with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT) as server:
                    server.login(ADMIN_EMAIL, APP_PASSWORD)
                    server.sendmail(ADMIN_EMAIL, [ADMIN_EMAIL], msg.as_string())

                self._send_json({"success": True, "message": "Inquiry successfully delivered to admin."})

            except Exception as e:
                self._send_json({"success": False, "error": str(e)}, status=500)
        else:
            self.send_error(404, "Endpoint Not Found")

    def _send_json(self, data, status=200):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    server_address = ("", PORT)
    httpd = http.server.HTTPServer(server_address, CustomHandler)
    print(f"Schdent Server running on http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        httpd.server_close()
