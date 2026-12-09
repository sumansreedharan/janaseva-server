import { Request, Response } from "express";
import { getHealthStatus } from "../health/health-service";

export const getHealth = (req: Request, res: Response) => {
  const result = getHealthStatus();

  res.status(200).json(result);
};