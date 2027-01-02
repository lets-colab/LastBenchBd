import assert from "node:assert/strict";
import test from "node:test";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

test("renders development preview metadata", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  assert.match(await response.text(), developmentPreviewMeta);
});

test("renders ONENESS protected architecture and optional student service", async () => {
  const { default: worker } = await import(new URL("../dist/server/index.js", import.meta.url).href);
  const response = await worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {ASSETS:{fetch:async()=>new Response("Not found",{status:404})}}, {waitUntil(){},passThroughOnException(){}});
  assert.equal(response.status, 200);
  const html = await response.text();
  for (const phrase of ["Develop people.", "Build businesses.", "Connect intelligence.", "Imagine a restaurant", "personal second brain", "Skill Lab", "Business Lab", "OmneX", "co.rtex", "co.nnect", "DR.X", "PROXY", "JeX", "MeX", "VeX", "CroX", "DeveX", "EvoX", "ProspeX", "CapeX", "AuteX", "co.found", "co.mpass", "co.mmunity", "co.ntent", "co.mmerce", "co.ntract", "co.pay", "Education &amp; Mobility", "not a core pillar", "Time Machine", "Twin-led", "Workspace Studio", "still evaluating how these controls", "planned capabilities", "People choose what their AI Twin can share"]) {
    assert.ok(html.includes(phrase), "Missing " + phrase);
  }
  assert.doesNotMatch(html, /Student mobility \+ settlement|ONE PLATFORM\.|Journey OS|PEOPLE GET MOVED/);
  assert.ok(html.includes("/brand/logo-full.png"));
  assert.ok(html.includes("/downloads/last-bench-master-profile.pdf"));
});
