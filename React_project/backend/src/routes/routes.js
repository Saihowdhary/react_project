import express from "express";
import {getEmployee,postEmployee,updateEmployee,deleteEmployee,loginEmployee} from "../controller/controller.js";

const router = express.Router();

router.get("/", getEmployee);
router.post("/",postEmployee);
router.post("/login",loginEmployee);
router.put("/:id",updateEmployee);
router.delete("/:id",deleteEmployee);

export default router; 
