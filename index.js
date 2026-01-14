const cluster = require('cluster');
const os = require('os');
const numCPUs = os.cpus().length;

if(cluster.isPrimary){
    console.log(`Primary ${process.pid} is running`);
    for(let i = 0 ; i < numCPUs ; i++){
        cluster.fork();
    }
    // if any worker dies then re-create it again
    cluster.on('exit' , (worker) => {
        console.log(`Worker ${worker.process.pid} died. Starting a new one ....`);
        cluster.fork();
    })
} else {

const express = require('express');
const rateLimit = require('express-rate-limit');
const {RedisStore} = require('rate-limit-redis');
const {createClient} = require('redis');
const app = express();


const redisClient = createClient();
redisClient.connect().catch(console.error);

const limiter = rateLimit({
    windowMs: 60 * 1000 ,
    max: 5 , 
    message: "Too many req , try again later",
    store: new RedisStore({
        sendCommand: (...args) => redisClient.sendCommand(args)
    })
})

// app.use(limiter);

const fakeDB = () => new Promise(res => setTimeout(() => {
    console.log("fetching from db ....");
    res({id:1,name:"Akshat"});
} , 1000));

app.get('/user' , async (req , res) => {
    const cacheKey = 'user:1';
    const cached = await redisClient.get(cacheKey);

    if(cached){
        console.log("returning from cache ..");
        res.set('Cache-Control' ,'public , max:age');
        return res.json(JSON.parse(cached));
    }
    const data = await fakeDB();
    await redisClient.setEx(cacheKey , 60 , JSON.stringify(data));
    res.set('Cached-Control' , 'public , max age');
    res.json(data);
});

app.listen(3000 , () =>  console.log("Server running on port 3000"));



}



