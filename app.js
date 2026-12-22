const express = require("express");
const taskRouter = require("./routes/taskRoutes");
const productRouter = require("./routes/productRoutes");

const app = express();
app.use(express.json());
app.use("/tasks", taskRouter);
app.use("/products", productRouter);

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "JSON không hợp lệ" });
  }
  res.status(error.status || 500).json({ error: error.status ? error.message : "Lỗi máy chủ" });
});

if (require.main === module) {
  app.listen(3000, () => console.log("Server running at http://localhost:3000"));
}

module.exports = app;
