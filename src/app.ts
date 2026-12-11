import express from "express";
import cors from "cors";
import healthRoutes from "./modules/health/health-routes";
import authRoutes from "./modules/auth/auth-routes"
import applicationsRoutes from "./modules/application/app-routes"
import workflowRoutes from "./modules/workflow/workflow-routes";
import aiAssistanceRoutes from "./modules/ai-assistance/ai-route";

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "https://janaseva-client-six.vercel.app",
];

app.use(
  cors({
    origin: allowedOrigins,
  })
);

app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationsRoutes);
app.use("/api/workflow", workflowRoutes);
app.use("/api/ai-assistance", aiAssistanceRoutes);

export default app;