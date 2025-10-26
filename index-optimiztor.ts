
import express, { Request, Response } from "express";
import path from "path";
import { Worker } from 'worker_threads';
import os from 'os';
const app = express();
const port: number = 3000;
const THREAD_COUNT = os.cpus().length;

const workerPath = path.resolve(__dirname, "../worker.js");

const createWorker = (): Promise<number> => {
    return new Promise<number>((resolve, reject) => {
        const worker = new Worker(workerPath, {
            workerData: {
                thread_count: THREAD_COUNT
            }
        });
        worker.on("message", (data) => {
            resolve(data as number);
        })
        worker.on("error", (err) => {
            reject(`Error: ${err}`);
        })
    });
}
app.get("/non-blocking", (req: Request, res: Response) => {
    res.status(200).send("This page is non-blocking.");
});

app.get('/blocking', async (req: Request, res: Response) => {
    const workerPromises = [];
    for (let i = 0; i < THREAD_COUNT; i++) {
        workerPromises.push(createWorker());
    }
    const threadResult = await Promise.all(workerPromises);
    const total: number = threadResult.reduce((acc, val) => acc + val, 0);
    res.status(200).send(`Result is ${total}`);
})

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);

})
