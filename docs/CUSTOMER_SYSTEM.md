# Coffee Shop Mode

Open Coffee Shop to meet the next guest. Read their request, accept or skip, then prepare the V60. The optional guide uses the same Session as Practice. Serve the finished cup or discard it and brew again. A remake retains the ticket. The guest responds after the transaction commits. Continue to another guest or go Home. There is no patience clock.

## Responsibilities

- [customer.ts](../src/game/customer.ts) defines six stable customer IDs, preference data, order generation, legal transitions, satisfaction, visual poses and aggregate updates.
- [dialogue.ts](../src/game/dialogue.ts) maps each locale and ID to a five-line conversation. The module is imported on shop entry.
- [brewing.ts](../src/game/brewing.ts) connects Alpine navigation to these rules. [Counter](../src/components/Counter.astro) presents arrival, order, service and reaction. The existing recipe card and brewing screen handle the middle of the order.
- [storage.ts](../src/game/storage.ts) serializes visits and service through IndexedDB. [Save details](SAVE_SCHEMA.md) cover migration, reset, deduplication and recovery.
- [The renderer](CUSTOMER_RIVE_SPEC.md) receives only the selected character and expression. A failed animation cannot block service.

One served customer represents one completed order. The journal reports both labels from the same counter. Satisfaction of at least 80 counts as satisfied. Average is lifetime sum divided by completed orders, shown to one decimal place. The journal retains the latest 20 customer receipts independently of the latest 20 brews. Skipping or abandoning increments only visits.

[Character design](CUSTOMER_DESIGN.md) · [Tickets](ORDER_SYSTEM.md) · [Evaluation](CUSTOMER_SATISFACTION.md)

## Stock and tickets

Only serving advances the collection. Tickets never require specific beans. An accepted ticket blocks another visit until service or confirmed abandonment. A parked ticket permits Practice. See [stock rules](INVENTORY_SYSTEM.md).
