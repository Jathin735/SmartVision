const userService = require('../services/userService');
const mlService = require('../services/mlService');
const RecognitionLog = require('../models/RecognitionLog');

class UserController {
  async register(req, res) {
    try {
      const { name } = req.body;

      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Image file is required' });
      }

      if (!name || name.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Name is required' });
      }

      const imageBuffer = req.file.buffer;
      const mlResponse = await mlService.registerFace(imageBuffer, name.trim());

      console.log(`[DEBUG] ML Service /register response for ${name}: success=${mlResponse.success}, has_embedding=${!!mlResponse.embedding}`);

      if (!mlResponse.success) {
        return res.status(400).json({
          success: false,
          message: mlResponse.message || 'ML service failed to process image'
        });
      }

      if (!mlResponse.embedding) {
        return res.status(500).json({
          success: false,
          message: 'ML service did not return embedding'
        });
      }

      const user = await userService.createUser(name.trim(), mlResponse.embedding);
      console.log(`[DEBUG] Saved user ${user.name} to MongoDB successfully.`);

      res.json({
        success: true,
        message: `Successfully registered ${name.trim()}`,
        user: { name: user.name, createdAt: user.createdAt }
      });
    } catch (error) {
      console.error('Registration error:', error.response?.data || error.message);
      res.status(500).json({
        success: false,
        message: error.response?.data?.detail || error.message || 'Internal server error'
      });
    }
  }

  async recognize(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Image file is required' });
      }

      const imageBuffer = req.file.buffer;
      const mlResponse = await mlService.recognizeFace(imageBuffer);

      if (mlResponse.success && mlResponse.name) {
        const log = new RecognitionLog({
          faces: [{ name: mlResponse.name, confidence: mlResponse.confidence }]
        });
        await log.save().catch(err => console.error('Failed to save log', err));
      }

      res.json({
        success: true,
        name: mlResponse.name,
        confidence: mlResponse.confidence,
        detected: mlResponse.detected,
        message: mlResponse.message
      });
    } catch (error) {
      console.error('Recognition error:', error.response?.data || error.message);
      res.status(500).json({
        success: false,
        message: error.response?.data?.detail || error.message || 'Internal server error'
      });
    }
  }

  async getUsers(req, res) {
    try {
      const users = await userService.getAllUsers();
      res.json({
        success: true,
        count: users.length,
        users: users.map(u => ({ name: u.name, createdAt: u.createdAt }))
      });
    } catch (error) {
      console.error('Get users error:', error.response?.data || error.message);
      res.status(500).json({ success: false, message: error.response?.data?.detail || error.message });
    }
  }

  async getAllUsersWithEmbeddings(req, res) {
    try {
      const users = await userService.getAllUsersWithEmbeddings();
      res.json({
        success: true,
        count: users.length,
        users: users.map(u => ({
          name: u.name,
          embedding: u.embedding,
          createdAt: u.createdAt
        }))
      });
    } catch (error) {
      console.error('Get users error:', error.response?.data || error.message);
      res.status(500).json({ success: false, message: error.response?.data?.detail || error.message });
    }
  }

  async clearAllUsers(req, res) {
    try {
      await userService.clearAllUsers();
      res.json({ success: true, message: 'All users cleared from database' });
    } catch (error) {
      console.error('Clear users error:', error.response?.data || error.message);
      res.status(500).json({ success: false, message: error.response?.data?.detail || error.message });
    }
  }

  async healthCheck(req, res) {
    try {
      const mlHealth = await mlService.checkHealth();
      res.json({
        success: true,
        mlService: mlHealth
      });
    } catch (error) {
      res.status(503).json({
        success: false,
        message: 'ML service unavailable'
      });
    }
  }

  async registerMultiple(req, res) {
    try {
      const { name } = req.body;

      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Image file is required' });
      }

      if (!name || name.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Name is required' });
      }

      const imageBuffer = req.file.buffer;
      const mlResponse = await mlService.registerMultipleFaces(imageBuffer, name.trim());

      console.log(`[DEBUG] ML Service /register-multiple response for ${name}: success=${mlResponse.success}, count=${mlResponse.embedding_dim}`);

      if (!mlResponse.success) {
        return res.status(400).json({
          success: false,
          message: mlResponse.message || 'ML service failed to process image'
        });
      }

      if (mlResponse.embeddings && mlResponse.names) {
        for (let i = 0; i < mlResponse.embeddings.length; i++) {
          await userService.createUser(mlResponse.names[i], mlResponse.embeddings[i]);
          console.log(`[DEBUG] Saved user ${mlResponse.names[i]} to MongoDB successfully.`);
        }
      } else {
        console.log(`[WARN] ML Service didn't return embeddings for multiple faces.`);
      }

      res.json({
        success: true,
        message: mlResponse.message,
        count: mlResponse.embedding_dim
      });
    } catch (error) {
      console.error('Registration error:', error.response?.data || error.message);
      res.status(500).json({
        success: false,
        message: error.response?.data?.detail || error.message || 'Internal server error'
      });
    }
  }

  async recognizeAll(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Image file is required' });
      }

      const imageBuffer = req.file.buffer;
      const mlResponse = await mlService.recognizeAllFaces(imageBuffer);

      if (mlResponse.success && mlResponse.faces && mlResponse.faces.length > 0) {
        const log = new RecognitionLog({
          faces: mlResponse.faces.map(f => ({
            name: f.name || 'Unknown',
            confidence: f.confidence,
            box: f.box
          }))
        });
        await log.save().catch(err => console.error('Failed to save log', err));
      }

      res.json({
        success: true,
        faces: mlResponse.faces,
        count: mlResponse.count,
        message: mlResponse.message
      });
    } catch (error) {
      console.error('Recognition error:', error.response?.data || error.message);
      res.status(500).json({
        success: false,
        message: error.response?.data?.detail || error.message || 'Internal server error'
      });
    }
  }

  async detectFaces(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Image file is required' });
      }

      const imageBuffer = req.file.buffer;
      const mlResponse = await mlService.detectFaces(imageBuffer);

      res.json({
        success: true,
        faces: mlResponse.faces,
        count: mlResponse.count,
        message: mlResponse.message
      });
    } catch (error) {
      console.error('Detection error:', error.response?.data || error.message);
      res.status(500).json({
        success: false,
        message: error.response?.data?.detail || error.message || 'Internal server error'
      });
    }
  }

  async getLogs(req, res) {
    try {
      // Fetch latest 100 logs, sorted by newest first
      const logs = await RecognitionLog.find()
        .sort({ recognizedAt: -1 })
        .limit(100);

      res.json({
        success: true,
        count: logs.length,
        logs: logs
      });
    } catch (error) {
      console.error('Get logs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch recognition logs'
      });
    }
  }
}

module.exports = new UserController();
