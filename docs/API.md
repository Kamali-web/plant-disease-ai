# AgriVision AI API

Base URL: `http://localhost:8000`

## Authentication

### POST `/auth/register`
Body:
```json
{ "name": "Farmer", "email": "farmer@example.com", "password": "StrongPass123" }
```

### POST `/auth/login`
Body:
```json
{ "email": "farmer@example.com", "password": "StrongPass123" }
```

## Plant Analysis

### POST `/scan`
Multipart form field: `image`

Returns detected plant, disease, confidence, health status, symptoms, causes, prevention, and treatments.

### GET `/history`
Returns the latest scan history rows.

### GET `/disease/{id}`
Returns disease information by UUID.

### POST `/voice-query`
Body:
```json
{ "question": "How to treat this plant?", "scan_id": "optional-uuid", "language": "en" }
```

Returns:
```json
{ "answer": "Remove badly affected leaves..." }
```
