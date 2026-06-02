import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { getPendingOrders } from "./queries/order_queries";
import { sendSlackMessage } from "./slack";

// Orders pending longer than this many days are considered stale and trigger
// a follow-up alert.
const PENDING_ORDER_ALERT_DAYS = 3;
const ORDER_ALERTS_CHANNEL = "#order-alerts";

async function alertOnStalePendingOrders(
  db: Awaited<ReturnType<typeof open>>
): Promise<void> {
  const pendingOrders = await getPendingOrders(db);
  const staleOrders = pendingOrders.filter(
    (order) => order.days_since_created > PENDING_ORDER_ALERT_DAYS
  );

  if (staleOrders.length === 0) {
    console.log("No orders pending longer than 3 days. Nothing to alert.");
    return;
  }

  const lines = staleOrders.map((order) => {
    const days = Math.floor(order.days_since_created);
    const phone = order.phone ?? "no phone on file";
    return `• Order #${order.order_id} — ${order.customer_name} (${phone}) — pending ${days} days`;
  });

  const text = [
    `:warning: *${staleOrders.length} order(s) pending more than ${PENDING_ORDER_ALERT_DAYS} days* — please follow up:`,
    ...lines,
  ].join("\n");

  await sendSlackMessage(ORDER_ALERTS_CHANNEL, text);
  console.log(
    `Sent alert for ${staleOrders.length} stale pending order(s) to ${ORDER_ALERTS_CHANNEL}.`
  );
}

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db, true);

  await alertOnStalePendingOrders(db);
}

main();
