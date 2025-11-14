## Notifications Abstraction and Events

### Channels
- Email (provider: SES/SendGrid)
- SMS (provider: Twilio)
- In-app (web push via FCM)

### Abstraction
Interface:
```
notify(userId, templateKey, data, channels = ['IN_APP'])
```

Template resolution:
- `templateKey` → localized template (EN/AR)
- Merge `data` into template
- Dispatch via configured channels

### Core Events (MVP)
- `donation.created` → donor confirmation
- `pickup.scheduled` → donor + volunteer schedule
- `donation.verified` → donor verification update
- `prescription.uploaded` → recipient confirmation
- `ocr.completed` → internal (employee/pharmacist)
- `matching.suggested` → employee/pharmacist review
- `match.verified` → recipient update
- `delivery.scheduled` → recipient + volunteer
- `delivery.completed` → donor/recipient thanks + feedback

### Payload Examples
- `pickup.scheduled`:
```json
{
  "donationId": "uuid",
  "scheduledAt": "2025-11-10T10:00:00Z",
  "pickupAddress": "123 Main St"
}
```

### Failure Handling
- Retry with exponential backoff
- Dead-letter queue and alerting
- Persist notification record with status and error

### Security
- No sensitive prescription content in notifications
- Links are signed and short-lived


