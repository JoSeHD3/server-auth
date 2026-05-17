import cookieParser from "cookie-parser";
import express from "express";
import { errorHandler } from "../../middlewares/errorHandler.js";
import { meController } from "../../modules/auth/auth.controller.js";
import { invitationRouter } from "../../modules/invitation/invitation.routes.js";

const app = express();
const port = process.env.INTENAL_PORT || 3001;

app.use(express.json());
app.use(cookieParser());


app.use("/admin/invitation", invitationRouter);
app.get("/auth/me", meController);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Internal server listening on port ${port}`);
});