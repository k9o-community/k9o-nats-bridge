import { createClient, KError } from "@k9o/core";

const k9o = createClient({
  orgSlug: "<org-slug>",
  projectSlug: "<project-slug>",
  apiKey: process.env.K9O_API_KEY,
});

try {
  const { data } = await k9o.streams.publish("<stream-slug>", { id: "order-1", total: 42 });
  console.log(data.accepted, data.subject, data.bytes);
} catch (e) {
  if (e instanceof KError) console.error(e.code, e.message);
  else throw e;
}
