require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const studentsRoutes = require("./src/routes/students.routes");
const teachersRoutes = require("./src/routes/teachers.routes");
const modalitiesRoutes = require("./src/routes/modalities.routes");
const enrollmentsRoutes = require("./src/routes/enrollments.routes");
const emailRoutes = require("./src/routes/email.routes");
const plansRoutes = require("./src/routes/plans.routes");
const accountingRoutes = require("./src/routes/accounting.routes");
const { notFound, errorHandler } = require("./src/middlewares/error.middleware");
const { requireAdminPassword } = require("./src/middlewares/admin.middleware");

const app = express();
const port = process.env.PORT || 3333;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "online", project: "GymForceproject" });
});

app.get("/api/admin/check", requireAdminPassword, (_req, res) => {
  res.json({ authorized: true });
});

app.use("/api/students", studentsRoutes);
app.use("/api/teachers", teachersRoutes);
app.use("/api/modalities", modalitiesRoutes);
app.use("/api/enrollments", enrollmentsRoutes);
app.use("/api/plans", plansRoutes);
app.use("/api/accounting", accountingRoutes);
app.use("/api/email", emailRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`GymForceproject rodando em http://localhost:${port}`);
});
