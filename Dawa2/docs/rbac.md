## RBAC Model and Permissions

### Roles
- `admin`
- `donor`
- `recipient`
- `volunteer`
- `inventory_employee`
- `distribution_employee`
- `pharmacist`

### Resources and Actions (MVP)
- `donations`:
  - donor: create, read:own, list:own
  - admin, inventory_employee, distribution_employee: read:any, update:any (status), list:any
- `donation_items`:
  - donor: create with donation, read:own
  - inventory_employee: verify, update:any
- `inventory_items`:
  - inventory_employee, admin: read:any, list:any
- `prescriptions`:
  - recipient: create, read:own, list:own
  - pharmacist, admin: read:any, verify
- `requests`:
  - recipient: create, read:own, list:own
  - admin, inventory_employee, distribution_employee: read:any, list:any, update:any (status)
- `matches`:
  - inventory_employee, pharmacist: verify, read:any, list:any
  - recipient: read:own (related)
- `jobs` (pickups/deliveries):
  - volunteer: read:assigned, update:assigned (status/proof)
  - admin, distribution_employee: create, assign, read:any, list:any
- `notifications`:
  - user: read:own
  - admin: read:any
- `audit_logs`:
  - admin: read:any

### Enforcement
- JWT contains `sub`, `roles`, `scopes?`
- Policy check middleware evaluates (role, resource, action, ownership)
- Ownership defined via FK relationships (e.g., donation.donor.user_id = token.sub)

### Permission Matrix (sample)
| Resource | Action | donor | recipient | volunteer | inv_emp | dist_emp | pharmacist | admin |
|----------|--------|-------|-----------|----------|---------|----------|------------|-------|
| donations | create | ✓ |  |  |  |  |  | ✓ |
| donations | read:any |  |  |  | ✓ | ✓ |  | ✓ |
| prescriptions | verify |  |  |  |  |  | ✓ | ✓ |
| matches | verify |  |  |  | ✓ |  | ✓ | ✓ |
| jobs | assign |  |  |  |  | ✓ |  | ✓ |


