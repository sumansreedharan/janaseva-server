import express from "express";
import cors from "cors";
import healthRoutes from "./modules/health/health-routes";
import authRoutes from "./modules/auth/auth-routes"
import applicationsRoutes from "./modules/application/app-routes"
import workflowRoutes from "./modules/workflow/workflow-routes";

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
}));

app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationsRoutes);
app.use("/api/workflow", workflowRoutes);

export default app;