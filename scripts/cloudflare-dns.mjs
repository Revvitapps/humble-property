// Points humble-property.revvit.io (the prototype URL) at Vercel via the Cloudflare API.
// Usage: CLOUDFLARE_API_TOKEN=... node scripts/cloudflare-dns.mjs [--apply]
// The token needs Zone -> DNS -> Edit on revvit.io. Never commit it.
// Without --apply it only prints the zone's current records and the plan.
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) {
  console.error("CLOUDFLARE_API_TOKEN is not set");
  process.exit(2);
}
const ZONE_NAME = "revvit.io";
const HOST = `humble-property.${ZONE_NAME}`;
const apply = process.argv.includes("--apply");
const api = async (path, init = {}) => {
  const res = await fetch("https://api.cloudflare.com/client/v4" + path, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const body = await res.json();
  if (!body.success) throw new Error(`${path}: ${JSON.stringify(body.errors)}`);
  return body.result;
};

const zones = await api(`/zones?name=${ZONE_NAME}`);
if (!zones.length) throw new Error(`Zone ${ZONE_NAME} not found for this token`);
const zone = zones[0];
console.log(`Zone ${zone.name} (${zone.id}) status=${zone.status} account=${zone.account?.name}`);

const records = await api(`/zones/${zone.id}/dns_records?per_page=200&name=${HOST}`);
console.log("\nCurrent records:");
for (const r of records) console.log(`  ${r.type.padEnd(6)} ${r.name.padEnd(28)} ${r.content}  proxied=${r.proxied} ttl=${r.ttl}`);

// Only the prototype subdomain is touched. DNS only (grey cloud): proxying breaks Vercel's certificate.
const wanted = [
  { type: "CNAME", name: HOST, content: "cname.vercel-dns.com", proxied: false, ttl: 1, comment: "Vercel (humble-property prototype)" },
];

console.log("\nPlan:");
const plan = [];
for (const w of wanted) {
  const same = records.filter((r) => r.name === w.name && ["A", "AAAA", "CNAME"].includes(r.type));
  const keep = same.find((r) => r.type === w.type && r.content === w.content && r.proxied === w.proxied);
  for (const r of same) {
    if (r !== keep) plan.push({ op: "delete", r });
  }
  if (!keep) plan.push({ op: "create", w });
}
if (!plan.length) console.log("  nothing to change");
for (const p of plan) {
  if (p.op === "delete") console.log(`  delete ${p.r.type} ${p.r.name} -> ${p.r.content} (proxied=${p.r.proxied})`);
  else console.log(`  create ${p.w.type} ${p.w.name} -> ${p.w.content} (DNS only)`);
}

if (!apply) {
  console.log("\nDry run. Re-run with --apply to make these changes.");
  process.exit(0);
}
for (const p of plan) {
  if (p.op === "delete") {
    await api(`/zones/${zone.id}/dns_records/${p.r.id}`, { method: "DELETE" });
    console.log(`deleted ${p.r.type} ${p.r.name}`);
  } else {
    await api(`/zones/${zone.id}/dns_records`, { method: "POST", body: JSON.stringify(p.w) });
    console.log(`created ${p.w.type} ${p.w.name} -> ${p.w.content}`);
  }
}
console.log("Done.");
