const service = require("../services/productService");

exports.list = (req, res) => res.json(service.list(req.query));
exports.get = (req, res) => res.json(service.findById(req.params.id));
exports.create = (req, res) => res.status(201).json(service.create(req.body));
exports.update = (req, res) => res.json(service.update(req.params.id, req.body));
exports.remove = (req, res) => {
  service.remove(req.params.id);
  res.status(204).end();
};
