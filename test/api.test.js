const { test } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../app");

test("task and product request sequences", async () => {
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  async function request(method, path, body) {
    const response = await fetch(base + path, {
      method,
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  }

  try {
    let result = await request("POST", "/tasks", { title: "Viết API", priority: "high" });
    assert.equal(result.status, 201);
    const id = result.data.id;
    result = await request("GET", `/tasks/${id}`);
    assert.equal(result.data.status, "todo");

    result = await request("PATCH", `/tasks/${id}`, { title: "Viết tài liệu", status: "done" });
    assert.equal(result.status, 409);
    result = await request("GET", `/tasks/${id}`);
    assert.equal(result.data.title, "Viết API");
    assert.equal(result.data.status, "todo");

    result = await request("PATCH", `/tasks/${id}`, { status: "doing" });
    assert.equal(result.status, 200);
    result = await request("DELETE", `/tasks/${id}`);
    assert.equal(result.status, 409);
    result = await request("GET", "/tasks?status=doing&priority=high");
    assert.deepEqual(result.data.map(task => task.id), [id]);
    result = await request("PATCH", `/tasks/${id}`, { status: "done" });
    assert.equal(result.status, 200);
    result = await request("DELETE", `/tasks/${id}`);
    assert.equal(result.status, 204);
    result = await request("GET", `/tasks/${id}`);
    assert.equal(result.status, 404);

    result = await request("GET", "/products?q=sổ&inStock=true");
    assert.equal(result.status, 200);
    assert.deepEqual(result.data.map(product => product.code), ["SP01"]);
    result = await request("POST", "/products", { code: "SP03", name: "Bút chì", price: 3000, stock: 4 });
    assert.equal(result.status, 201);
    assert.equal(result.data.id, 3);
    result = await request("PUT", "/products/1", { code: " sp01 ", name: "Sổ A5", price: 30000, stock: 0 });
    assert.equal(result.status, 200);
    assert.equal(result.data.id, 1);
    assert.equal(result.data.code, "SP01");
    assert.equal(result.data.stock, 0);
    result = await request("PUT", "/products/1", { code: "SP02", name: "Sổ A5", price: 30000, stock: 0 });
    assert.equal(result.status, 409);
    result = await request("GET", "/products/1");
    assert.equal(result.data.code, "SP01");
    result = await request("DELETE", "/products/3");
    assert.equal(result.status, 204);
    result = await request("GET", "/products/3");
    assert.equal(result.status, 404);
  } finally {
    server.close();
  }
});
