import express from "express";
import { getProducts, buyProduct, returnProduct } from "../controller/productController.js";

const router = express.Router();

router.get("/", getProducts);
router.post("/:id/buy", buyProduct);
router.post("/:id/return", returnProduct);

export default router;
