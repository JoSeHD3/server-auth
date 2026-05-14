import express from "express";

const app = express();
const port = "3000";

app.get("/", (req, res) => {
  res.send("Public");
});

app.listen(port, () => {
  console.log(`Public server listening on port ${port}`);
});