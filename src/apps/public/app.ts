import express from "express";
import { authRouter } from "../../modules/auth/auth.routes.js";

const app = express();
const port = "3000";

app.use(express.json());

app.use("/auth", authRouter);

app.get("/", (req, res) => {
  res.send("Public");
});

app.listen(port, () => {
  console.log(`Public server listening on port ${port}`);
});