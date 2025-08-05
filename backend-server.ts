import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import UserService from './src/service/UserService';
import moment from 'moment';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:4321'], // Astro dev server
    methods: ['GET', 'POST'],
  },
});
const userService = new UserService();

// 中間件
app.use(cors());
app.use(express.json());

// Socket.IO 連接處理
io.on('connection', (socket) => {
  console.log('🔌 後端已建立 - Client connected:', socket.id);

  // 監聽所有事件以除錯
  socket.onAny((eventName, ...args) => {
    console.log('📡 收到事件:', eventName, args);
  });

  socket.on(
    'join',
    ({ userName, roomName }: { userName: string; roomName: string }) => {
      console.log(`👤 ${userName} joining room: ${roomName}`);
      socket.join(roomName);

      userService.userDataHandler(socket.id, userName, roomName);
      console.log(`✅ ${userName} 已加入房間: ${roomName}`);
      // 廣播給同房間其他人（不包含自己）
      socket.broadcast
        .to(roomName)
        .emit('userJoined', `${userName} 加入 ${roomName} 聊天室`);
    }
  );

  socket.on('chat', (msg) => {
    const userName = userService.getUser(socket.id)?.userName;
    const roomName = userService.getUser(socket.id)?.roomName;
    const timestamp = moment.utc();

    if (!userName || !roomName) {
      return;
    }
    io.to(roomName).emit('chat', { ...msg, timestamp });

    console.log('💬 收到訊息:', msg);
    console.log('已廣播 chat:', msg);
  });

  socket.on('disconnect', () => {
    const userName = userService.getUser(socket.id)?.userName;
    console.log(userService.getUser(socket.id));

    const roomName = userService.getUser(socket.id)?.roomName;

    console.log('❌ Client disconnected:', socket.id);
    console.log('🔍 離開用戶資訊:', { userName, roomName });

    if (userName && roomName) {
      console.log(`📢 廣播離開訊息給房間 ${roomName}: ${userName} 離開聊天室`);
      io.to(roomName).emit('userLeft', `${userName} 離開聊天室`);
    } else {
      console.log('⚠️ 用戶資訊不完整，廣播給所有用戶');
      io.emit('userLeft', `用戶 ${socket.id} 已離開`);
    }
  });

  socket.emit('userId', socket.id);
});

const PORT = 3001;

server.listen(PORT, () => {
  console.log(`🚀 後端已建立 - WebSocket Server running on port ${PORT}`);
  console.log(`📡 等待前端連接...`);
});
