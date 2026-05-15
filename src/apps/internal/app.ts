import express from "express";
import { invitationRouter } from "../../modules/invitation/invitation.routes.js";

const app = express();
const port = "3001";

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Admin");
});

app.use("/admin/invitation", invitationRouter);

app.listen(port, () => {
  console.log(`Internal server listening on port ${port}`);
});