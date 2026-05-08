const mongoose = require('mongoose');

const recognitionLogSchema = new mongoose.Schema({
  faces: [{
    name: { type: String, default: 'Unknown' },
    confidence: { type: Number, required: true },
    box: { type: [Number] }
  }],
  recognizedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('RecognitionLog', recognitionLogSchema);
