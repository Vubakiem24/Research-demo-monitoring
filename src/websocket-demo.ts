import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { io as clientIo } from 'socket.io-client';

const app = express();
const httpServer = createServer(app);
// Khởi tạo Socket.io server
const io = new Server(httpServer,{
    cors: {origin: "*" } //cho phép mọi nguồn kết nối demo
});

const PORT= 3000;

//Server side
io.on('connection', (socket)=>{
    console.log(`Server: Có một client vừa kết nối! ID: ${socket.id}`);

    //xem sự kiện gửi lên từ client
    socket.on('ping_from_client',(data:any)=>{
        console.log(`Server: Nhận được ping từ client! Data: ${data}`);

        //gửi phản hồi lại riêng cho client đó
        socket.emit('pong_from_server', {message: 'Đại bàng gọi, chim sẻ nghe rõ trả lời'});
    });

    // giả lập server tự đẩy dữ liệu về client sau mỗi 5s
    const alertInterval= setInterval(()=>{
        socket.emit('system_alert',{
            level: "Warning",
            msg: 'CPU sử dụng quá 80%!!'
        });
    },5000);

    socket.on('disconnect',()=>{
        console.log(` Server: Client ${socket.id} đã ngắt kết nối.`);
        clearInterval(alertInterval); // dừng việc gửi dữ liệu khi client ngắt kết nối
    });
});

httpServer.listen(PORT,()=>{
    console.log(`Server đang chạy tại http://localhost:${PORT}`);

    //Khởi chạy client giả lập sau khi server đã lên
    startClientDemo();
});

//Client side giả lập

function startClientDemo(){
    const socketClient= clientIo(`http://localhost:${PORT}`);

    socketClient.on('connect',()=>{
        console.log('Client: Đã kết nối tới server!');

        // gửi tin nhắn tới server
        socketClient.emit('ping_from_client',{into: 'Hello Server, im dashboard'});
    });

    // lắng nghe phản hồi từ server
    socketClient.on('pong_from_server',(data:any)=>{
        console.log('client: Nhận được phản hồi từ server:', data);
    });

    socketClient.on('system_alert',(data:any)=>{
        console.log('client: nhận được báo động (realtime alert:', data);
    });

}