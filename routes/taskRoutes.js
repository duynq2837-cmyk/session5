const router = require("express").Router();
const controller = require("../controllers/taskController");

router.route("/").get(controller.list).post(controller.create);
router.route("/:id").get(controller.get).patch(controller.update).delete(controller.remove);

module.exports = router;
