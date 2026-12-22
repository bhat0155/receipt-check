import { Router } from "express";
import { recallsController } from "../controllers/recalls.controllers";

export const recallRouter = Router();

recallRouter.get("/sample", recallsController.getSample)