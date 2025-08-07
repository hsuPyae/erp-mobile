import http.server
import ssl


PORT = 8200
# Set the directory you want to serve (you can change this to your desired folder)
directory_to_serve = "."

# Create a handler for serving the files
handler = http.server.SimpleHTTPRequestHandler

# Create an HTTPServer instance that will handle requests
httpd = http.server.HTTPServer(('0.0.0.0', PORT), handler)

# Create an SSL context and configure it with your certificate and key
context = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
context.load_cert_chain(certfile="erp.mobile.pem", keyfile="erp.mobile-key.pem")

# Wrap the server's socket with SSL
httpd.socket = context.wrap_socket(httpd.socket, server_side=True)

print(f"Serving HTTPS on https://localhost:{PORT}...")
httpd.serve_forever()
