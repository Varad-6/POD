# SOP-08: GPS Tracking & Legal Audit Trail — Retention, Privacy & Streaming

**Module:** Telematics, Location Services & Legal Evidence Architecture  
**Scope:** High-frequency GPS ingestion, Geofencing, Chain of Custody, Privacy & Statutory Archiving  
**SAP Clean Core:** Telematics data retained in side-by-side database; audit hashes linked to SAP business objects  
**Last Updated:** 2026-11-26

---

## 1. Architectural Purpose & Legal Basis

The PODZO platform captures real-time telematics from dispatch to customer acceptance to satisfy:
1. **Commercial SLAs:** Demurrage/delay charge computation based on verified timestamps and geofence events.
2. **Statutory Compliance:** Motor Vehicles Act (India), Carriage by Road Act, and Central Excise/GST proof of movement (E-Way Bill reconciliation).
3. **Legal Non-Repudiation:** Cryptographically hashed audit trails for disputed transit shortages or delays.

---

## 2. Telematics Ingestion Architecture

```mermaid
sequenceDiagram
    participant DriverMobile as Driver Phone (WhatsApp/Web)
    participant TelematicsAPI as POST /api/v1/telematics/ping
    participant IngestionEngine as Ingestion & Geofence Engine
    participant DB as Portal DB (gps_events)
    participant AuditLog as Append-Only Audit Trail

    DriverMobile->>TelematicsAPI: POST {delivery_id, lat, lng, speed, heading, timestamp, accuracy}
    TelematicsAPI->>IngestionEngine: Validate token & delivery status (IN_TRANSIT)
    IngestionEngine->>DB: INSERT into gps_events
    IngestionEngine->>IngestionEngine: Evaluate Geofence (Origin, En-route, Destination)
    alt Geofence Triggered (Within 500m of Destination)
        IngestionEngine->>DB: INSERT arrival_event (status: ARRIVED_CUSTOMER)
        IngestionEngine->>AuditLog: Seal geofence entry block with SHA-256
    end
```

### 2.1 Ingestion Specifications
- **Frequency:** Normal transit: 30 seconds; Stationary (>5 min): 120 seconds.
- **Protocol:** HTTPS POST JSON to `/api/v1/telematics/ping` with ephemeral trip token.
- **Payload Schema:**
  ```json
  {
    "delivery_id": "DEL-2026-00921",
    "trip_token": "jwt_ephemeral_token",
    "latitude": 19.076090,
    "longitude": 72.877426,
    "speed_kmh": 48.2,
    "heading": 142.5,
    "accuracy_meters": 6.8,
    "captured_at": "2026-11-26T12:30:45.000Z"
  }
  ```

---

## 3. Database Schema

### 3.1 Table: `gps_events`
```sql
CREATE TABLE gps_events (
    id BIGSERIAL PRIMARY KEY,
    delivery_id VARCHAR(50) NOT NULL REFERENCES deliveries(id),
    driver_id VARCHAR(50) NOT NULL,
    vehicle_registration VARCHAR(20) NOT NULL,
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL,
    speed_kmh NUMERIC(5, 2),
    heading_degrees NUMERIC(5, 2),
    accuracy_meters NUMERIC(6, 2),
    captured_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ingested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_geofence_breach BOOLEAN DEFAULT FALSE,
    raw_payload JSONB
);

CREATE INDEX idx_gps_delivery_time ON gps_events(delivery_id, captured_at ASC);
CREATE INDEX idx_gps_spatial ON gps_events(latitude, longitude);
```

### 3.2 Table: `legal_audit_trail` (Append-Only)
```sql
CREATE TABLE legal_audit_trail (
    block_id BIGSERIAL PRIMARY KEY,
    entity_type VARCHAR(30) NOT NULL, -- 'DELIVERY', 'INVOICE', 'POD', 'WEIGHBRIDGE'
    entity_id VARCHAR(50) NOT NULL,
    event_type VARCHAR(50) NOT NULL,  -- 'DISPATCHED', 'GEOFENCE_ARRIVED', 'POD_SIGNED'
    actor_id VARCHAR(50) NOT NULL,
    actor_role VARCHAR(30) NOT NULL,
    event_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    event_metadata JSONB NOT NULL,
    prev_block_hash VARCHAR(64) NOT NULL,
    block_hash VARCHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 4. Geofencing Algorithm

1. **Destination Boundary:** Circular radius $R = 500\text{ m}$ around destination customer GPS $(Lat_C, Lng_C)$ configured on customer master.
2. **Haversine Calculation:**
   $$d = 2r \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)}\right)$$
3. **Arrival Trigger:** When $d \le 500\text{ m}$ for 2 consecutive pings with accuracy $< 50\text{ m}$:
   - State transition: `deliveries.status = 'ARRIVED_AT_DESTINATION'`.
   - Arrival timestamp locked.
   - Calculates on-time status versus `planned_arrival_time`. If actual > planned: triggers `delay_events` with calculated minutes.

---

## 5. Privacy & Data Protection (DPDP Act / GDPR)

- **Trip-Only Tracking:** GPS tracking activates ONLY upon Supervisor dispatch confirmation (`status = 'IN_TRANSIT'`) and terminates automatically upon customer POD upload (`status = 'DELIVERED'`).
- **No Background Surveillance:** Driver location is never queried when not actively attached to an in-transit delivery.
- **Pseudonymization:** Telematics records store driver ID and vehicle ID; PII (phone number, license copy) stored in separate table accessible only by authorized compliance officers.

---

## 6. Retention Policy

| Tier | Data Type | Duration | Storage Engine | Action After Expiry |
|---|---|---|---|---|
| **Hot** | Raw GPS Pings (every 30s) | 90 Days | PostgreSQL Hot Storage | Compress & move to Cold |
| **Warm** | Key Waypoints & Arrival Events | 3 Years | PostgreSQL / Cloud SQL | Archive to S3/BTP Object Store |
| **Cold** | Legal Audit Trail & Hashes | 7 Years (Statutory) | BTP Object Store (WORM compliant) | Purge per legal approval |
