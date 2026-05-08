const express = require('express');
const multer = require('multer');
const userController = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// All these routes require a valid token
router.post('/register', verifyToken, upload.single('image'), userController.register);
router.post('/register-multiple', verifyToken, upload.single('image'), userController.registerMultiple);
router.post('/recognize', verifyToken, upload.single('image'), userController.recognize);
router.post('/recognize-all', verifyToken, upload.single('image'), userController.recognizeAll);
router.post('/detect-faces', verifyToken, upload.single('image'), userController.detectFaces);
router.get('/users', verifyToken, userController.getUsers);
router.get('/users/all', userController.getAllUsersWithEmbeddings); // Internal route used by Python server
router.delete('/users/clear', verifyToken, isAdmin, userController.clearAllUsers);
router.get('/health', userController.healthCheck);

// Admin only routes
router.get('/logs', verifyToken, isAdmin, userController.getLogs);

module.exports = router;
