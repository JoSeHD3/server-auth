import express from "express";
import { errorHandler } from "../../middlewares/errorHandler.js";
import { authRouter } from "../../modules/auth/auth.routes.js";

const app = express();
const port = process.env.PUBLIC_PORT || 3000;

app.use(express.json());

app.use("/auth", authRouter);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Public server listening on port ${port}`);
});