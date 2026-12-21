# Quickstart

Open [Animark Studio](https://www.animark.org/studio), paste the code below and edit it; the canvas follows as you type. This is the built-in sequence example, also available as [examples/workflows/sequence.animark](../examples/workflows/sequence.animark).

<!-- example:sequence:start -->
```animark
sequence
title Distributed Order Creation & Payment Sequence
description Synchronous and asynchronous interactions across the API gateway, order service and inventory service
version 3.0.0

actor User : Consumer
actor Gateway : API Gateway
actor OrderSvc : Order Service { current: true }
actor InvSvc : Inventory Service { shape: database, critical: true }

note sc1 : Scenario - Consumer starts checkout { targets: [User, OrderSvc] }

User -> Gateway : POST /checkout { particles: true }
Gateway -> OrderSvc : Forward with UID
OrderSvc -> InvSvc : gRPC: ReserveStock
InvSvc --> OrderSvc : Stock Reserved { current: true }

OrderSvc --> Gateway : Return Pay Token { particles: true }
Gateway --> User : Show Checkout

walkthrough {
  step "1. Checkout Request" : focus(User, Gateway, OrderSvc) { description: "The gateway authenticates the buyer and forwards the order to the order service." }
  step "2. Stock Reservation" : focus(OrderSvc, InvSvc) { description: "The order service reserves stock over gRPC before taking payment." }
  step "3. Pay Token" : focus(OrderSvc, Gateway, User) { description: "The order service returns a payment token and the gateway shows the checkout page." }
}
```
<!-- example:sequence:end -->

## Next

- [Get started in 5 minutes](https://www.animark.org/docs/getting-started/first-diagram): templates, AI and hand-written diagrams.
- [Syntax basics](https://www.animark.org/docs/getting-started/syntax-basics): headers, nodes, connections and `{ key: value }` blocks.
- [Examples](../examples/README.md) and the [template gallery](https://www.animark.org/templates).
- [Integrations](../integrations/mcp/README.md) and [architecture checks](arch-lint-rules.md).

Something off? [Open an issue](https://github.com/animark-org/animark/issues/new/choose).
