require('dotenv').config();

const http = require('http');
const {Server} =require('socket.io')



const app = require('./app');
const connectDB = require('./config/db');
const socketHandler = require('./socket/socketHandler')

const PORT = process.env.PORT || 4000;


connectDB();

const server = http.createServer(app);

const io = new Server(server, {  // creating socket.io server 
    cors:{
        origin :'*',
        methods:['GET', 'POST']
    }
});

socketHandler(io);  // intialising socket.io

server.listen(PORT, ()=>{
    console.log(`Near Deal server is running on port ${PORT}`);
})