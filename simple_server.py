#!/usr/bin/env python3
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=['http://localhost:3000'])

@app.route('/api/test', methods=['GET'])
def test():
    return jsonify({"message": "Server is working!", "error": False})

@app.route('/api/auth/login', methods=['POST'])
def login():
    return jsonify({
        "error": False,
        "message": "Login successful",
        "data": {
            "token": "test-token",
            "user": {"id": 1, "username": "admin"}
        }
    })

if __name__ == '__main__':
    print("Starting simple test server on port 5004...")
    app.run(debug=True, host='127.0.0.1', port=5005)