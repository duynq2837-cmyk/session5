const products = [
  { id: 1, code: "SP01", name: "Sổ tay", price: 25000, stock: 10 },
  { id: 2, code: "SP02", name: "Bút bi", price: 5000, stock: 0 }
];
let nextId = 3;

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function findById(id) {
  const product = products.find(item => item.id === Number(id));
  if (!product) fail(404, "Không tìm thấy sản phẩm");
  return product;
}

function list({ q, inStock } = {}) {
  return products.filter(product =>
    (q === undefined || product.name.toLocaleLowerCase("vi").includes(String(q).toLocaleLowerCase("vi"))) &&
    (inStock !== "true" || product.stock > 0)
  );
}

function validate(body, currentId) {
  if (!body || typeof body !== "object" || Array.isArray(body)) fail(400, "Body không hợp lệ");
  const { code, name, price, stock } = body;
  if (typeof code !== "string" || !code.trim()) fail(400, "Code phải có nội dung");
  if (typeof name !== "string" || !name.trim()) fail(400, "Name phải có nội dung");
  if (!Number.isInteger(price) || price <= 0) fail(400, "Price phải là số nguyên dương");
  if (!Number.isInteger(stock) || stock < 0) fail(400, "Stock phải là số nguyên không âm");

  const normalized = { code: code.trim().toUpperCase(), name: name.trim(), price, stock };
  if (products.some(product => product.code === normalized.code && product.id !== currentId)) {
    fail(409, "Code đã tồn tại");
  }
  return normalized;
}

function create(body) {
  const fields = validate(body);
  const product = { id: nextId++, ...fields };
  products.push(product);
  return product;
}

function update(id, body) {
  const product = findById(id);
  const fields = validate(body, product.id);
  Object.assign(product, fields);
  return product;
}

function remove(id) {
  const product = findById(id);
  products.splice(products.indexOf(product), 1);
}

module.exports = { list, findById, create, update, remove };
