
import express, { Request, Response } from "express";
import path from "path";
import { Worker } from 'worker_threads';
const app = express();
const port: number = 3000;

const workerPath = path.resolve(__dirname, "../worker.js");
app.get("/non-blocking", (req: Request, res: Response) => {
    res.status(200).send("This page is non-blocking.");
});

app.get('/blocking', (req: Request, res: Response) => {
    const worker = new Worker(workerPath);
    worker.on("message", (data) => {
        res.status(200).send(`Result is ${data}`);
    })
    worker.on("error", (err) => {
        res.status(500).send(`Error: ${err}`);
    })
})

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);

})