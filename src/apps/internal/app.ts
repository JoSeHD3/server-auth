import cookieParser from "cookie-parser";
import express from "express";
import { meController } from "../../modules/auth/auth.controller.js";
import { invitationRouter } from "../../modules/invitation/invitation.routes.js";

const app = express();
const port = "3001";

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Admin");
});

app.use("/admin/invitation", invitationRouter);
app.get("/auth/me", meController);

app.listen(port, () => {
  console.log(`Internal server listening on port ${port}`);
});