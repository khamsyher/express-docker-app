const router = require("express").Router();
const { getAll, getOne, create, update, remove } = require("../controllers/productController");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/",     getAll);
router.get("/:id",  getOne);
router.post("/",    authenticate, authorize("admin"), create);
router.put("/:id",  authenticate, authorize("admin"), update);
router.delete("/:id", authenticate, authorize("admin"), remove);

module.exports = router;
