# Entity Relationship Diagram

```
+----------------+      1 : N       +------------------+       N : 1       +----------------+
|     GUESTS     | <--------------> |     BOOKINGS     | <---------------> |     ROOMS      |
+----------------+                  +------------------+                   +----------------+
| id (PK)        |                  | id (PK)          |                   | id (PK)        |
| name           |                  | guest_id (FK)    |                   | name           |
| email          |                  | room_id (FK)     |                   | type           |
| vip_status     |                  | check_in         |                   | price_per_night|
+----------------+                  +------------------+                   +----------------+
                                              |
                                              | 1 : 1
                                              v
                                    +------------------+
                                    |     INVOICES     |
                                    +------------------+
                                    | id (PK)          |
                                    | booking_id (FK)  |
                                    | gst_amount       |
                                    | total_due        |
                                    +------------------+
```
