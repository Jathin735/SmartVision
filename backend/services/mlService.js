const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

class MLService {
  constructor() {
    this.client = axios.create({
      baseURL: ML_SERVICE_URL,
      timeout: 30000,
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  toBlob(buffer) {
    return new Blob([buffer], { type: 'image/jpeg' });
  }

  async registerFace(imageBuffer, name) {
    try {
      const formData = new FormData();
      formData.append('file', this.toBlob(imageBuffer), { filename: 'image.jpg', type: 'image/jpeg' });

      const response = await this.client.post(`/register?name=${encodeURIComponent(name)}`, formData);
      return response.data;
    } catch (error) {
      const status = error.response?.status;
      const detail = error.response?.data?.detail;
      const traceback = error.response?.data?.traceback;
      console.error('ML Service registerFace error:', { status, detail, traceback });
      const message = detail || error.message || 'ML service registration failed';
      throw new Error(message);
    }
  }

  async registerMultipleFaces(imageBuffer, name) {
    try {
      const formData = new FormData();
      formData.append('file', this.toBlob(imageBuffer), { filename: 'image.jpg', type: 'image/jpeg' });

      const response = await this.client.post(`/register-multiple?name=${encodeURIComponent(name)}`, formData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message || 'ML service multiple registration failed';
      console.error('ML Service registerMultipleFaces error:', message);
      throw new Error(message);
    }
  }

  async recognizeFace(imageBuffer) {
    try {
      const formData = new FormData();
      formData.append('file', this.toBlob(imageBuffer), { filename: 'image.jpg', type: 'image/jpeg' });

      const response = await this.client.post('/recognize', formData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message || 'ML service recognition failed';
      console.error('ML Service recognizeFace error:', message);
      throw new Error(message);
    }
  }

  async checkHealth() {
    try {
      const response = await this.client.get('/');
      return response.data;
    } catch (error) {
      console.error('ML Service health check error:', error.message);
      throw error;
    }
  }

  async clearDatabase() {
    try {
      const response = await this.client.delete('/clear');
      return response.data;
    } catch (error) {
      console.error('ML Service clearDatabase error:', error.message);
      throw error;
    }
  }

  async recognizeAllFaces(imageBuffer) {
    try {
      const formData = new FormData();
      formData.append('file', this.toBlob(imageBuffer), { filename: 'image.jpg', type: 'image/jpeg' });

      const response = await this.client.post('/recognize-all', formData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message || 'ML service recognize-all failed';
      console.error('ML Service recognizeAllFaces error:', message);
      throw new Error(message);
    }
  }

  async detectFaces(imageBuffer) {
    try {
      const formData = new FormData();
      formData.append('file', this.toBlob(imageBuffer), { filename: 'image.jpg', type: 'image/jpeg' });

      const response = await this.client.post('/detect-faces', formData);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.detail || error.message || 'ML service detect-faces failed';
      console.error('ML Service detectFaces error:', message);
      throw new Error(message);
    }
  }
}

module.exports = new MLService();
