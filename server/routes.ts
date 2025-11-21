import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import multer from "multer";
import TelegramBot from "node-telegram-bot-api";
import { z } from "zod";

// Initialize Telegram Bot
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN!, { polling: false });

// Read chat ID dynamically on each request instead of caching
function getTelegramChatId() {
  // For testing - hardcode the chat ID to see if env var loading is the issue
  const chatId = "1800946343";
  console.log(`[DEBUG] Using TELEGRAM_CHAT_ID: ${chatId}`);
  return chatId;
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2000 * 1024 * 1024, // 2GB limit (Telegram's file size limit)
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth route - get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get all files for the authenticated user
  app.get('/api/files', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const files = await storage.getUserFiles(userId);
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  // Upload file to Telegram and save metadata
  app.post('/api/files/upload', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file provided" });
      }

      const userId = req.user.claims.sub;
      const file = req.file;
      const TELEGRAM_CHAT_ID = getTelegramChatId();

      // Upload file to Telegram
      let telegramResponse;
      const fileBuffer = file.buffer;
      const fileName = file.originalname;

      // Upload to Telegram based on file type
      if (file.mimetype.startsWith('image/')) {
        telegramResponse = await bot.sendPhoto(TELEGRAM_CHAT_ID, fileBuffer, {
          caption: fileName,
        });
      } else if (file.mimetype.startsWith('video/')) {
        telegramResponse = await bot.sendVideo(TELEGRAM_CHAT_ID, fileBuffer, {
          caption: fileName,
        });
      } else {
        // Send as document for other file types
        telegramResponse = await bot.sendDocument(TELEGRAM_CHAT_ID, fileBuffer, {
          caption: fileName,
        });
      }

      // Extract Telegram file info
      let telegramFileId: string;
      let thumbnailUrl: string | undefined;

      if ('photo' in telegramResponse) {
        // Photo message
        const photos = telegramResponse.photo!;
        const largestPhoto = photos[photos.length - 1];
        telegramFileId = largestPhoto.file_id;
        
        // Get file path from Telegram to construct URL
        const fileInfo = await bot.getFile(telegramFileId);
        thumbnailUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${fileInfo.file_path}`;
      } else if ('video' in telegramResponse && telegramResponse.video) {
        telegramFileId = telegramResponse.video.file_id;
        
        // Get thumbnail if available
        if (telegramResponse.video.thumb) {
          const thumbFileId = telegramResponse.video.thumb.file_id;
          const thumbInfo = await bot.getFile(thumbFileId);
          thumbnailUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${thumbInfo.file_path}`;
        }
      } else if ('document' in telegramResponse && telegramResponse.document) {
        telegramFileId = telegramResponse.document.file_id;
        
        // Get thumbnail if available
        if (telegramResponse.document.thumb) {
          const thumbFileId = telegramResponse.document.thumb.file_id;
          const thumbInfo = await bot.getFile(thumbFileId);
          thumbnailUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${thumbInfo.file_path}`;
        }
      } else {
        throw new Error('Unexpected Telegram response format');
      }

      // Save file metadata to database
      const savedFile = await storage.createFile({
        userId,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        telegramFileId,
        telegramMessageId: telegramResponse.message_id.toString(),
        thumbnailUrl,
      });

      res.json(savedFile);
    } catch (error: any) {
      console.error("Error uploading file:", error);
      res.status(500).json({ 
        message: error.message || "Failed to upload file" 
      });
    }
  });

  // Download file from Telegram
  app.get('/api/files/:id/download', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const fileId = req.params.id;

      // Get file metadata
      const file = await storage.getFile(fileId);
      
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      // Check if user owns the file
      if (file.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Get file from Telegram
      const fileInfo = await bot.getFile(file.telegramFileId);
      const fileUrl = `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${fileInfo.file_path}`;

      // Fetch file from Telegram
      const response = await fetch(fileUrl);
      
      if (!response.ok) {
        throw new Error('Failed to download file from Telegram');
      }

      const buffer = await response.arrayBuffer();

      // Set appropriate headers
      res.setHeader('Content-Type', file.fileType);
      res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);
      res.setHeader('Content-Length', buffer.byteLength);

      // Send file
      res.send(Buffer.from(buffer));
    } catch (error: any) {
      console.error("Error downloading file:", error);
      res.status(500).json({ 
        message: error.message || "Failed to download file" 
      });
    }
  });

  // Delete file from Telegram and database
  app.delete('/api/files/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const fileId = req.params.id;
      const TELEGRAM_CHAT_ID = getTelegramChatId();

      // Get file metadata
      const file = await storage.getFile(fileId);
      
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }

      // Check if user owns the file
      if (file.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Delete message from Telegram
      if (file.telegramMessageId) {
        try {
          await bot.deleteMessage(TELEGRAM_CHAT_ID, parseInt(file.telegramMessageId));
        } catch (error) {
          console.error("Error deleting Telegram message:", error);
          // Continue even if Telegram deletion fails
        }
      }

      // Delete from database
      await storage.deleteFile(fileId);

      res.json({ message: "File deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting file:", error);
      res.status(500).json({ 
        message: error.message || "Failed to delete file" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
