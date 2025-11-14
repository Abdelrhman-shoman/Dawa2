## AI Service Interfaces (FastAPI)

### Endpoints (service-internal)
- `POST /ocr/extract`
  - Input: `{ fileUrl: string, language?: 'en' | 'ar', jobId?: string }`
  - Behavior: Downloads file from S3 (pre-signed URL), runs OCR, returns raw text and positional info
  - Output:
    ```json
    {
      "text": "Paracetamol 500mg ...",
      "blocks": [{ "text": "...", "bbox": [x, y, w, h] }],
      "provider": "tesseract|vision",
      "durationMs": 342,
      "modelVersion": "tesseract-5.3.1"
    }
    ```
  - Errors: returns provider errors with codes

- `POST /nlp/parse`
  - Input: `{ text: string, locale?: 'en' | 'ar' }`
  - Behavior: NER for medicine name, dosage, frequency, quantity; normalization
  - Output:
    ```json
    {
      "entities": [
        { "type": "MEDICINE", "value": "Paracetamol", "confidence": 0.96 },
        { "type": "DOSAGE", "value": "500mg", "confidence": 0.92 },
        { "type": "QUANTITY", "value": 20, "confidence": 0.88 }
      ],
      "normalized": [
        { "medicineName": "Paracetamol", "dosage": "500mg", "quantity": 20 }
      ],
      "modelVersion": "dims-ner-0.1.0"
    }
    ```

- `POST /matching/suggest`
  - Input:
    ```json
    {
      "requestItems": [
        { "medicineName": "Paracetamol", "dosage": "500mg", "quantity": 20 }
      ],
      "constraints": { "maxExpiryDays": 365, "zone": "Cairo" }
    }
    ```
  - Behavior: Queries Core API for inventory availability; scores candidates by expiry, equivalence, and stock; deduplicates by donation
  - Output:
    ```json
    {
      "candidates": [
        {
          "inventoryItemId": "uuid",
          "matchedQuantity": 20,
          "score": 0.91,
          "reasons": ["dosage match", "nearby zone", "expiry 2026-03-01"]
        }
      ]
    }
    ```

- `POST /verification/assist`
  - Input: `{ prescriptionId: "uuid", matchIds: ["uuid"] }`
  - Behavior: Provides explanation and flags for pharmacist
  - Output: `{ "alerts": [], "explanations": ["..."] }`

### Logging (MongoDB)
- Collection `ai_logs`:
  - `service`: "ocr" | "nlp" | "matching" | "verification"
  - `input`, `output`
  - `latencyMs`, `modelVersion`, `createdAt`
  - `correlationId`, `userId?`

### Model versioning
- Attach `modelVersion` to every response and persist with match records for auditability.


