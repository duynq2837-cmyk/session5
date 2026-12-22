const tasks = [];
let nextId = 1;

const priorities = ["low", "medium", "high"];
const statuses = ["todo", "doing", "done"];
const allowedTransitions = {
  todo: ["todo", "doing"],
  doing: ["doing", "todo", "done"],
  done: ["done"]
};

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

function findById(id) {
  const task = tasks.find(item => item.id === Number(id));
  if (!task) fail(404, "Không tìm thấy công việc");
  return task;
}

function validateTitle(title) {
  if (typeof title !== "string" || !title.trim()) fail(400, "Title phải có nội dung");
  return title.trim();
}

function validatePriority(priority) {
  if (!priorities.includes(priority)) fail(400, "Priority không hợp lệ");
  return priority;
}

function list(filters = {}) {
  return tasks.filter(task =>
    (filters.status === undefined || task.status === filters.status) &&
    (filters.priority === undefined || task.priority === filters.priority)
  );
}

function create(body = {}) {
  const title = validateTitle(body.title);
  const priority = validatePriority(body.priority);
  const task = { id: nextId++, title, priority, status: "todo" };
  tasks.push(task);
  return task;
}

function update(id, body) {
  const task = findById(id);
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length === 0) {
    fail(400, "Body phải có ít nhất một field");
  }
  const keys = Object.keys(body);
  if (keys.some(key => !["title", "priority", "status"].includes(key))) {
    fail(400, "Field không hợp lệ");
  }

  // Validate every supplied value before changing the stored task.
  const changes = {};
  if (Object.hasOwn(body, "title")) changes.title = validateTitle(body.title);
  if (Object.hasOwn(body, "priority")) changes.priority = validatePriority(body.priority);
  if (Object.hasOwn(body, "status")) {
    if (!statuses.includes(body.status)) fail(400, "Status không hợp lệ");
    if (!allowedTransitions[task.status].includes(body.status)) fail(409, "Chuyển status không hợp lệ");
    changes.status = body.status;
  }

  Object.assign(task, changes);
  return task;
}

function remove(id) {
  const task = findById(id);
  if (task.status === "doing") fail(409, "Không thể xóa công việc đang doing");
  tasks.splice(tasks.indexOf(task), 1);
}

module.exports = { list, findById, create, update, remove };
