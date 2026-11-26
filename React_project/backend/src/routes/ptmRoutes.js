import express from 'express';
import { getPtmEntries, getPtmEntryByEmp } from '../controller/ptmController.js';

const router = express.Router();

router.get('/', getPtmEntries);
router.get('/:empNo', getPtmEntryByEmp);

export default router;
