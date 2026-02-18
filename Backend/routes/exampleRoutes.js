import express from "express";
import {
  getItems,
  createItem,
  getItemById,
  updateItem,
  deleteItem,
} from "../controllers/exampleController.js";

const router = express.Router();

// Example routes - Replace with your actual routes
router.route("/").get(getItems).post(createItem);
router.route("/:id").get(getItemById).put(updateItem).delete(deleteItem);

export default router;
