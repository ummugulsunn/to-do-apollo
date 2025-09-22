#!/bin/bash

echo "Testing backend API connectivity..."

# Test 1: Basic connectivity
echo "1. Testing basic connectivity..."
curl -s -o /dev/null -w "Status: %{http_code}\n" http://localhost:5004/api/projects

# Test 2: Login endpoint
echo "2. Testing login endpoint..."
curl -X POST http://localhost:5004/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin"}' \
  -w "\nStatus: %{http_code}\n"

echo "3. Testing CORS preflight..."
curl -X OPTIONS http://localhost:5004/api/auth/login \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -w "\nStatus: %{http_code}\n"